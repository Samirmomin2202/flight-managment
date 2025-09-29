import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminFlights = () => {
  const [flights, setFlights] = useState([]);
  const [form, setForm] = useState({
    flightNo: "",
    from: "",
    to: "",
    departure: "",
    arrival: "",
    price: "",
    status: "scheduled",
    aircraftName: "",
    availableSeats: "",
    type: "economy"
  });
  const [editId, setEditId] = useState(null);

  const API_URL = "http://localhost:5000/api/flights"; // Backend URL

  // Fetch all flights from backend
  const fetchFlights = async () => {
    try {
      const res = await axios.get(API_URL);
      if (res.data.success) setFlights(res.data.flights);
    } catch (err) {
      console.error("Error fetching flights:", err);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Add or Update flight
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.flightNo || !form.from || !form.to || !form.departure || !form.arrival || !form.price || !form.aircraftName || !form.availableSeats) {
      alert("Please fill all required fields");
      return;
    }

    const depDate = new Date(form.departure);
    const arrDate = new Date(form.arrival);

    if (arrDate <= depDate) {
      alert("Arrival must be after departure!");
      return;
    }

    const payload = {
      flightNo: form.flightNo.trim(),
      from: form.from.trim(),
      to: form.to.trim(),
      departure: depDate.toISOString(),
      arrival: arrDate.toISOString(),
      price: Number(form.price),
      status: form.status,
      aircraftName: form.aircraftName.trim(),
      availableSeats: Number(form.availableSeats),
      type: form.type
    };

    try {
      let res;
      if (editId) {
        res = await axios.put(`${API_URL}/${editId}`, payload);
      } else {
        res = await axios.post(API_URL, payload);
      }

      if (res.data.success) {
        alert(res.data.message);
        setForm({ 
          flightNo: "", 
          from: "", 
          to: "", 
          departure: "", 
          arrival: "", 
          price: "",
          status: "scheduled",
          aircraftName: "",
          availableSeats: "",
          type: "economy"
        });
        setEditId(null);
        fetchFlights();
      }
    } catch (err) {
      console.error(err.response?.data || err);
      alert(err.response?.data?.message || "Operation failed!");
    }
  };

  // Delete flight
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this flight?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchFlights();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // Edit flight (populate form)
  const handleEdit = (flight) => {
    setForm({
      flightNo: flight.flightNo,
      from: flight.from,
      to: flight.to,
      departure: new Date(flight.departure).toISOString().slice(0, 16),
      arrival: new Date(flight.arrival).toISOString().slice(0, 16),
      price: flight.price,
      status: flight.status || "scheduled",
      aircraftName: flight.aircraftName || "",
      availableSeats: flight.availableSeats || "",
      type: flight.type || "economy"
    });
    setEditId(flight._id);
  };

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

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Flight Management</h2>

      {/* Add/Edit Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-lg font-semibold mb-4">{editId ? "Edit Flight" : "Add New Flight"}</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Basic Flight Info */}
          <input
            name="flightNo"
            type="text"
            value={form.flightNo}
            onChange={handleChange}
            placeholder="Flight Number (e.g., AI101)"
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="from"
            type="text"
            value={form.from}
            onChange={handleChange}
            placeholder="From (Origin)"
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="to"
            type="text"
            value={form.to}
            onChange={handleChange}
            placeholder="To (Destination)"
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="aircraftName"
            type="text"
            value={form.aircraftName}
            onChange={handleChange}
            placeholder="Aircraft Name (e.g., Boeing 737)"
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="departure"
            type="datetime-local"
            value={form.departure}
            onChange={handleChange}
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="arrival"
            type="datetime-local"
            value={form.arrival}
            onChange={handleChange}
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="Price ($)"
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <input
            name="availableSeats"
            type="number"
            min="0"
            value={form.availableSeats}
            onChange={handleChange}
            placeholder="Available Seats"
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="scheduled">Scheduled</option>
            <option value="delayed">Delayed</option>
            <option value="cancelled">Cancelled</option>
            <option value="boarding">Boarding</option>
            <option value="departed">Departed</option>
            <option value="arrived">Arrived</option>
          </select>
          
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="economy">Economy</option>
            <option value="business">Business</option>
            <option value="firstclass">First Class</option>
          </select>

          <button 
            type="submit" 
            className="md:col-span-3 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-md font-medium transition-colors"
          >
            {editId ? "Update Flight" : "Add Flight"}
          </button>
          
          {editId && (
            <button 
              type="button" 
              onClick={() => {
                setEditId(null);
                setForm({
                  flightNo: "", from: "", to: "", departure: "", arrival: "", price: "",
                  status: "scheduled", aircraftName: "", availableSeats: "", type: "economy"
                });
              }}
              className="md:col-span-3 bg-gray-500 hover:bg-gray-600 text-white p-3 rounded-md font-medium transition-colors"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Flights Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Flight No</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Route</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Aircraft</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Departure</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Arrival</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Price</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Seats</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Type</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {flights.length > 0 ? (
                flights.map(f => (
                  <tr key={f._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{f.flightNo}</td>
                    <td className="px-4 py-3 text-gray-700">{f.from} → {f.to}</td>
                    <td className="px-4 py-3 text-gray-700">{f.aircraftName || "N/A"}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {new Date(f.departure).toLocaleDateString()}<br/>
                      <span className="text-sm text-gray-500">
                        {new Date(f.departure).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {new Date(f.arrival).toLocaleDateString()}<br/>
                      <span className="text-sm text-gray-500">
                        {new Date(f.arrival).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">₹{f.price}</td>
                    <td className="px-4 py-3 text-gray-700">{f.availableSeats || "N/A"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(f.status || 'scheduled')}`}>
                        {f.status || 'scheduled'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(f.type || 'economy')}`}>
                        {f.type || 'economy'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button 
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm transition-colors" 
                          onClick={() => handleEdit(f)}
                        >
                          Edit
                        </button>
                        <button 
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors" 
                          onClick={() => handleDelete(f._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="text-center py-8 text-gray-500">
                    No flights found. Add your first flight above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminFlights;
