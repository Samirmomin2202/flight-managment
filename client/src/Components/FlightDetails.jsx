import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import useFlightStore from "./zustand store/ZStore";

// Create axios instances for different APIs
const bookingAPI = axios.create({
  baseURL: "http://localhost:5000/api/bookings"
});

const passengerAPI = axios.create({
  baseURL: "http://localhost:5000/api/passengers"
});

const FlightDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getBookedFlight, getPassengersInfo, removePassengersInfo, isLoggedIn } = useFlightStore();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Passenger form state
  const [passengerInfo, setPassengerInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "",
    state: "",
    city: "",
    pincode: "",
    dob: "",
    gender: "",
    passengerType: ""
  });

  const [formError, setFormError] = useState({});

  // 🔹 Load booking info
  useEffect(() => {
    let canceled = false;
    if (!id) {
      setError("No booking id provided");
      setLoading(false);
      return;
    }
    const fetchBooking = async () => {
      try {
        const res = await bookingAPI.get(`/${id}`);
        if (res?.data?.success && res.data.booking) {
          if (!canceled) setBooking(res.data.booking);
        } else {
          setError(res.data.message || "Booking not found");
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        if (!canceled) setLoading(false);
      }
    };
    fetchBooking();
    return () => {
      canceled = true;
    };
  }, [id]);

  if (loading)
    return <div className="p-6 text-gray-700">Loading flight details…</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;
  if (!booking) return <div className="p-6 text-gray-700">Booking not found</div>;

  const dep = booking.departure ? new Date(booking.departure) : null;
  const arr = booking.arrival ? new Date(booking.arrival) : null;

  // 🔹 Handle passenger form
  const handleChange = (e) => {
    const { name, value } = e.target;
    setPassengerInfo((prev) => ({ ...prev, [name]: value }));
    setFormError((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const errors = {};
    if (!passengerInfo.firstName) errors.firstName = "First name is required";
    if (!passengerInfo.lastName) errors.lastName = "Last name is required";
    if (!passengerInfo.email) errors.email = "Email is required";
    if (!passengerInfo.phone) errors.phone = "Phone is required";
    if (!passengerInfo.country) errors.country = "Country is required";
    if (!passengerInfo.state) errors.state = "State is required";
    if (!passengerInfo.city) errors.city = "City is required";
    if (!passengerInfo.pincode) errors.pincode = "Pincode is required";
    if (!passengerInfo.dob) errors.dob = "Date of birth is required";
    if (!passengerInfo.gender) errors.gender = "Gender is required";
    if (!passengerInfo.passengerType)
      errors.passengerType = "Select Adult or Child";
    return errors;
  };

  // 🔹 FIXED: Save passenger to backend and store
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 🔹 CHECK AUTHENTICATION FIRST
    const token = Cookies.get("token");
    if (!token || !isLoggedIn) {
      alert("Please login to book a flight ticket. You will be redirected to login page.");
      navigate("/login");
      return;
    }
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormError(errors);
      return;
    }

    // Validate booking exists
    if (!booking || !booking._id) {
      alert("Booking information is missing. Please go back and select a flight.");
      return;
    }

    try {
      console.log("Saving passenger for booking:", booking._id);
      console.log("Passenger data:", passengerInfo);
      
      // First, ensure booking exists in database or create it
      let bookingId = booking._id;
      
      if (!bookingId || !bookingId.match(/^[0-9a-fA-F]{24}$/)) {
        // Create booking first if it doesn't have a valid MongoDB ObjectId
        console.log("Creating new booking in database...");
        const bookingRes = await bookingAPI.post("/", {
          flightNo: booking.flightNo,
          from: booking.from,
          to: booking.to,
          departure: booking.departure,
          arrival: booking.arrival,
          price: booking.price,
          passengers: booking.passengers || 1,
        });
        
        if (bookingRes.data.success && bookingRes.data.booking) {
          bookingId = bookingRes.data.booking._id;
          console.log("Created booking with ID:", bookingId);
        } else {
          throw new Error("Failed to create booking record");
        }
      }
      
      // Post passenger info to backend
      const res = await passengerAPI.post("/", {
        bookingId: bookingId,
        ...passengerInfo,
      });

      console.log("Response from server:", res.data);

      if (res.data.success) {
        // Clear previous passenger info and save new passenger to Zustand store
        removePassengersInfo(); // Clear old data first
        getPassengersInfo(res.data.passenger); // Add new passenger
        
        // Save booking to store with the correct ID
        const updatedBooking = { ...booking, _id: bookingId };
        getBookedFlight(updatedBooking);
        
        alert("Passenger details saved successfully!");
        navigate(`/booked`);
      } else {
        alert(`Failed to save passenger details: ${res.data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Error saving passenger:", err);
      if (err.response) {
        alert(`Server Error: ${err.response.data.message || err.response.statusText}`);
      } else if (err.request) {
        alert("Network Error: Could not reach the server. Is the backend running?");
      } else {
        alert(`Error: ${err.message}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-blue-100 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold mb-10 text-center text-blue-800">
          ✈ Flight Booking
        </h2>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left — Flight info */}
          <div className="bg-white shadow-lg rounded-2xl border border-gray-200 p-6">
            <h3 className="text-xl font-semibold mb-6 text-blue-700 text-center">
              Flight Details
            </h3>
            <table className="min-w-full border-collapse table-auto text-sm">
              <tbody>
                {[
                  ["Flight No", booking.flightNo],
                  ["From", booking.from],
                  ["To", booking.to],
                  ["Departure", dep ? dep.toLocaleString() : "N/A"],
                  ["Arrival", arr ? arr.toLocaleString() : "N/A"],
                  ["Price", `₹${booking.price}`],
                  ["Passengers", booking.passengers]
                ].map(([label, value]) => (
                  <tr key={label} className="border-b">
                    <td className="px-4 py-3 font-semibold text-gray-700">
                      {label}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right — Passenger form */}
          <div className="bg-white shadow-lg rounded-2xl border border-gray-200 p-6">
            <h3 className="text-xl font-semibold mb-6 text-blue-700 text-center">
              Passenger Details
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* First & Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="First Name"
                  name="firstName"
                  value={passengerInfo.firstName}
                  onChange={handleChange}
                  error={formError.firstName}
                />
                <InputField
                  label="Last Name"
                  name="lastName"
                  value={passengerInfo.lastName}
                  onChange={handleChange}
                  error={formError.lastName}
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Email"
                  type="email"
                  name="email"
                  value={passengerInfo.email}
                  onChange={handleChange}
                  error={formError.email}
                />
                <InputField
                  label="Mobile Number"
                  name="phone"
                  value={passengerInfo.phone}
                  onChange={handleChange}
                  error={formError.phone}
                />
              </div>

              {/* Country & State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Country"
                  name="country"
                  value={passengerInfo.country}
                  onChange={handleChange}
                  error={formError.country}
                />
                <InputField
                  label="State"
                  name="state"
                  value={passengerInfo.state}
                  onChange={handleChange}
                  error={formError.state}
                />
              </div>

              {/* City & Pincode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="City"
                  name="city"
                  value={passengerInfo.city}
                  onChange={handleChange}
                  error={formError.city}
                />
                <InputField
                  label="Pincode"
                  name="pincode"
                  value={passengerInfo.pincode}
                  onChange={handleChange}
                  error={formError.pincode}
                />
              </div>

              {/* DOB & Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Date of Birth"
                  type="date"
                  name="dob"
                  value={passengerInfo.dob}
                  onChange={handleChange}
                  error={formError.dob}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={passengerInfo.gender}
                    onChange={handleChange}
                    className={`mt-1 block w-full rounded-md border p-2 focus:ring-blue-400 focus:border-blue-400 ${
                      formError.gender ? "border-red-500" : "border-gray-300"
                    }`}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {formError.gender && (
                    <p className="text-xs text-red-600">{formError.gender}</p>
                  )}
                </div>
              </div>

              {/* Adult / Child */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Passenger Type
                </label>
                <select
                  name="passengerType"
                  value={passengerInfo.passengerType}
                  onChange={handleChange}
                  className={`mt-1 block w-full rounded-md border p-2 focus:ring-blue-400 focus:border-blue-400 ${
                    formError.passengerType
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Adult or Child</option>
                  <option value="Adult">Adult</option>
                  <option value="Child">Child</option>
                </select>
                {formError.passengerType && (
                  <p className="text-xs text-red-600">
                    {formError.passengerType}
                  </p>
                )}
              </div>

              <div className="flex justify-center gap-4">
                <Link
                  to="/"
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded shadow transition text-center"
                >
                  ← Back to Home
                </Link>
                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded shadow transition"
                >
                  Book Flight →
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable InputField component
const InputField = ({ label, name, value, onChange, error, type = "text" }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className={`mt-1 block w-full rounded-md border p-2 focus:ring-blue-400 focus:border-blue-400 ${
        error ? "border-red-500" : "border-gray-300"
      }`}
    />
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
);

export default FlightDetails;