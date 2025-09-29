import React, { useState } from "react";
import axios from "axios";

const AddFlight = ({ refresh }) => {
  const [flight, setFlight] = useState({
    flightNo: "",
    from: "",
    to: "",
    departure: "",
    arrival: "",
    price: 0,
    status: "scheduled",
    aircraftName: "",
    availableSeats: 0,
    type: "economy"
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFlight({ ...flight, [name]: value });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!flight.flightNo.trim()) newErrors.flightNo = "Flight number is required";
    if (!flight.from.trim()) newErrors.from = "Origin is required";
    if (!flight.to.trim()) newErrors.to = "Destination is required";
    if (!flight.departure) newErrors.departure = "Departure time is required";
    if (!flight.arrival) newErrors.arrival = "Arrival time is required";
    if (!flight.price || flight.price <= 0) newErrors.price = "Valid price is required";
    if (!flight.aircraftName.trim()) newErrors.aircraftName = "Aircraft name is required";
    if (!flight.availableSeats || flight.availableSeats < 0) newErrors.availableSeats = "Valid seat count is required";
    
    // Validate departure is before arrival
    if (flight.departure && flight.arrival && new Date(flight.departure) >= new Date(flight.arrival)) {
      newErrors.arrival = "Arrival time must be after departure time";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await axios.post("http://localhost:5000/api/flights", {
        flightNo: flight.flightNo,
        from: flight.from,
        to: flight.to,
        departure: flight.departure,
        arrival: flight.arrival,
        price: parseFloat(flight.price),
        status: flight.status,
        aircraftName: flight.aircraftName,
        availableSeats: parseInt(flight.availableSeats),
        type: flight.type
      });
      
      if (response.data.success) {
        // Reset form
        setFlight({
          flightNo: "",
          from: "",
          to: "",
          departure: "",
          arrival: "",
          price: 0,
          status: "scheduled",
          aircraftName: "",
          availableSeats: 0,
          type: "economy"
        });
        setErrors({});
        
        // Refresh flights list
        if (refresh) refresh();
        
        alert("Flight added successfully!");
      }
    } catch (error) {
      console.error("Error adding flight:", error);
      const errorMessage = error.response?.data?.message || "Failed to add flight";
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-6 text-gray-800">Add New Flight</h3>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Flight Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Flight Number *
          </label>
          <input
            name="flightNo"
            placeholder="e.g., AI101"
            value={flight.flightNo}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.flightNo ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.flightNo && <p className="text-red-500 text-sm mt-1">{errors.flightNo}</p>}
        </div>

        {/* Origin */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Origin *
          </label>
          <input
            name="from"
            placeholder="e.g., New York"
            value={flight.from}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.from ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.from && <p className="text-red-500 text-sm mt-1">{errors.from}</p>}
        </div>

        {/* Destination */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Destination *
          </label>
          <input
            name="to"
            placeholder="e.g., Los Angeles"
            value={flight.to}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.to ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.to && <p className="text-red-500 text-sm mt-1">{errors.to}</p>}
        </div>

        {/* Aircraft Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Aircraft Name *
          </label>
          <input
            name="aircraftName"
            placeholder="e.g., Boeing 737-800"
            value={flight.aircraftName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.aircraftName ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.aircraftName && <p className="text-red-500 text-sm mt-1">{errors.aircraftName}</p>}
        </div>

        {/* Departure Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Departure Time *
          </label>
          <input
            name="departure"
            type="datetime-local"
            value={flight.departure}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.departure ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.departure && <p className="text-red-500 text-sm mt-1">{errors.departure}</p>}
        </div>

        {/* Arrival Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Arrival Time *
          </label>
          <input
            name="arrival"
            type="datetime-local"
            value={flight.arrival}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.arrival ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.arrival && <p className="text-red-500 text-sm mt-1">{errors.arrival}</p>}
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price ($) *
          </label>
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="e.g., 299.99"
            value={flight.price}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.price ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
        </div>

        {/* Available Seats */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Available Seats *
          </label>
          <input
            name="availableSeats"
            type="number"
            min="0"
            placeholder="e.g., 150"
            value={flight.availableSeats}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.availableSeats ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.availableSeats && <p className="text-red-500 text-sm mt-1">{errors.availableSeats}</p>}
        </div>

        {/* Flight Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Flight Status
          </label>
          <select
            name="status"
            value={flight.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="scheduled">Scheduled</option>
            <option value="delayed">Delayed</option>
            <option value="cancelled">Cancelled</option>
            <option value="boarding">Boarding</option>
            <option value="departed">Departed</option>
            <option value="arrived">Arrived</option>
          </select>
        </div>

        {/* Flight Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Flight Type *
          </label>
          <select
            name="type"
            value={flight.type}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="economy">Economy</option>
            <option value="business">Business</option>
            <option value="firstclass">First Class</option>
          </select>
        </div>

        {/* Submit Button */}
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full bg-blue-600 text-white py-3 px-6 rounded-md font-medium transition-colors ${
              isSubmitting 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
            }`}
          >
            {isSubmitting ? 'Adding Flight...' : 'Add Flight'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddFlight;
