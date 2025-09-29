import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useFlightStore from "./zustand store/ZStore";

const Flights = () => {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [search, setSearch] = useState({
    from: "",
    to: "",
    date: "",
    passengers: 1,
  });
  const [sortBy, setSortBy] = useState(""); // new state for sorting
  const [sortOrder, setSortOrder] = useState("asc"); // asc or desc
  const API_URL = "http://localhost:5000/api/flights";
  const navigate = useNavigate();
  const { setSelectedFlight } = useFlightStore();

  // Filter out past flights
  const filterUpcomingFlights = (flightsArray) => {
    const now = new Date();
    return flightsArray.filter(f => new Date(f.departure) >= now);
  };

  // Fetch all flights
  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const res = await axios.get(API_URL);
        if (res.data.success) {
          const upcomingFlights = filterUpcomingFlights(res.data.flights);
          setFlights(upcomingFlights);
          setFilteredFlights(upcomingFlights);
        }
      } catch (err) {
        console.error("Error fetching flights:", err);
      }
    };
    fetchFlights();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setSearch(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    const { from, to, date } = search;

    let filtered = filterUpcomingFlights(flights);

    if (from) filtered = filtered.filter(f => f.from.toLowerCase().includes(from.toLowerCase()));
    if (to) filtered = filtered.filter(f => f.to.toLowerCase().includes(to.toLowerCase()));
    if (date) {
      filtered = filtered.filter(f => {
        const flightDate = new Date(f.departure).toISOString().slice(0, 10);
        return flightDate === date;
      });
    }

    setFilteredFlights(filtered);
  };

  // Handle sorting
  const handleSort = (field) => {
    let sortedFlights = [...filteredFlights];
    sortedFlights.sort((a, b) => {
      let valA = a[field];
      let valB = b[field];

      // If sorting by price, convert to number
      if (field === "price") {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    setFilteredFlights(sortedFlights);
    setSortOrder(sortOrder === "asc" ? "desc" : "asc"); // toggle order
  };
  
const handleBook = async (flight) => {
  try {
    // Send all flight data + passengers
    const res = await axios.post(
      "http://localhost:5000/api/bookings",
      {
        flightNo: flight.flightNo,
        from: flight.from,
        to: flight.to,
        departure: flight.departure,
        arrival: flight.arrival,
        price: flight.price,
        passengers: search.passengers
      }
    );

    if (res.data.success) {
      // Navigate with booking _id
      navigate(`/flight-info/${res.data.booking._id}`);
    } else {
      alert("Booking failed: " + res.data.message);
    }
  } catch (err) {
    console.error("Booking failed:", err.response?.data || err.message);
    alert("Booking failed. See console.");
  }
};

return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Available Flights</h2>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6 flex flex-wrap gap-2 items-end">
        <div>
          <label>From:</label>
          <input
            type="text"
            name="from"
            value={search.from}
            onChange={handleChange}
            placeholder="Source"
            className="border p-2 rounded"
          />
        </div>
        <div>
          <label>To:</label>
          <input
            type="text"
            name="to"
            value={search.to}
            onChange={handleChange}
            placeholder="Destination"
            className="border p-2 rounded"
          />
        </div>
        <div>
          <label>Date:</label>
          <input
            type="date"
            name="date"
            value={search.date}
            onChange={handleChange}
            className="border p-2 rounded"
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div>
          <label>Passengers:</label>
          <input
            type="number"
            name="passengers"
            min="1"
            value={search.passengers}
            onChange={handleChange}
            className="border p-2 rounded"
          />
        </div>
        <button
          type="submit"
          className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900 transition"
        >
          Search
        </button>
      </form>

      {/* Sort Buttons */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 transition"
          onClick={() => handleSort("from")}
        >
          Sort by From
        </button>
        <button
          className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 transition"
          onClick={() => handleSort("to")}
        >
          Sort by To
        </button>
        <button
          className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 transition"
          onClick={() => handleSort("price")}
        >
          Sort by Price
        </button>
        <button
          className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 transition"
          onClick={() => handleSort("departure")}
        >
          Sort by Departure
        </button>
        <button
          className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 transition"
          onClick={() => handleSort("availableSeats")}
        >
          Sort by Seats
        </button>
      </div>

      {/* Flights Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Flight No</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Route</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Aircraft</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Departure</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Arrival</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Price</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Available Seats</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Class</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredFlights.length > 0 ? (
              filteredFlights.map(f => {
                // Status badge color
                const getStatusColor = (status) => {
                  const colors = {
                    scheduled: "bg-blue-100 text-blue-800",
                    delayed: "bg-yellow-100 text-yellow-800",
                    cancelled: "bg-red-100 text-red-800",
                    boarding: "bg-green-100 text-green-800",
                    departed: "bg-purple-100 text-purple-800",
                    arrived: "bg-gray-100 text-gray-800"
                  };
                  return colors[status] || colors.scheduled;
                };

                // Flight type badge color
                const getTypeColor = (type) => {
                  const colors = {
                    economy: "bg-blue-100 text-blue-700",
                    business: "bg-orange-100 text-orange-700",
                    firstclass: "bg-purple-100 text-purple-700"
                  };
                  return colors[type] || colors.economy;
                };

                const isBookable = f.status !== 'cancelled' && f.status !== 'departed' && f.status !== 'arrived';
                
                return (
                  <tr key={f._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{f.flightNo}</td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="font-medium">{f.from} → {f.to}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="text-sm">{f.aircraftName || "N/A"}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="text-sm">
                        {new Date(f.departure).toLocaleDateString()}<br/>
                        <span className="text-xs text-gray-500">
                          {new Date(f.departure).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="text-sm">
                        {new Date(f.arrival).toLocaleDateString()}<br/>
                        <span className="text-xs text-gray-500">
                          {new Date(f.arrival).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-green-600">₹{f.price}</td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="text-center">
                        <span className={`font-medium ${f.availableSeats > 10 ? 'text-green-600' : f.availableSeats > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {f.availableSeats || 0}
                        </span>
                        <div className="text-xs text-gray-500">seats</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(f.status || 'scheduled')}`}>
                        {(f.status || 'scheduled').charAt(0).toUpperCase() + (f.status || 'scheduled').slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(f.type || 'economy')}`}>
                        {f.type === 'firstclass' ? 'First Class' : (f.type || 'economy').charAt(0).toUpperCase() + (f.type || 'economy').slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleBook(f)}
                        disabled={!isBookable || (f.availableSeats || 0) === 0}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                          !isBookable || (f.availableSeats || 0) === 0
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                        title={
                          !isBookable ? 'Flight not available for booking' :
                          (f.availableSeats || 0) === 0 ? 'No seats available' :
                          'Book this flight'
                        }
                      >
                        {!isBookable ? 'Unavailable' : (f.availableSeats || 0) === 0 ? 'Full' : 'Book Now'}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="10" className="text-center py-8 text-gray-500">
                  No flights found. Try adjusting your search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Flights;
