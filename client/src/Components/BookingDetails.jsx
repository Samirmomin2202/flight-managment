import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlane,
  faPlaneArrival,
  faPlaneDeparture,
  faUser,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import Cookies from "js-cookie";

// Create axios instances
const bookingAPI = axios.create({
  baseURL: "http://localhost:5000/api/bookings"
});

const passengerAPI = axios.create({
  baseURL: "http://localhost:5000/api/passengers"
});

const BookingDetails = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🔹 CHECK AUTHENTICATION
  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please login to view booking details");
      navigate("/login");
      return;
    }
  }, [navigate]);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!bookingId) {
        setError("No booking ID provided");
        setLoading(false);
        return;
      }

      try {
        // Fetch booking details
        const bookingResponse = await bookingAPI.get(`/${bookingId}`);
        if (bookingResponse.data.success) {
          setBooking(bookingResponse.data.booking);

          // Fetch passenger details for this booking
          const passengerResponse = await passengerAPI.get(`/booking/${bookingId}`);
          if (passengerResponse.data.success) {
            setPassengers(passengerResponse.data.passengers);
          }
        } else {
          setError("Booking not found");
        }
      } catch (err) {
        console.error("Error fetching booking details:", err);
        setError("Failed to load booking details");
        toast.error("Failed to load booking details");
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [bookingId]);

  const handleCancelBooking = async () => {
    if (!bookingId) {
      toast.error("Invalid booking ID");
      return;
    }
    
    const confirmCancel = window.confirm("Are you sure you want to cancel this booking?");
    if (confirmCancel) {
      try {
        // 🔹 DELETE booking from database via API
        console.log("Deleting booking from database:", bookingId);
        const response = await bookingAPI.delete(`/${bookingId}`);
        
        if (response.data.success) {
          console.log("Booking successfully deleted from database");
          toast.success("Booking cancelled successfully!");
          navigate("/bookings");
        } else {
          throw new Error(response.data.message || "Failed to delete booking");
        }
      } catch (error) {
        console.error("Error cancelling booking:", error);
        
        // Check if it's a network error (server not running)
        if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
          toast.error("Cannot connect to server. Please check if the server is running.");
        } else if (error.response?.status === 404) {
          toast.error("Booking not found. It may have been already cancelled.");
          navigate("/bookings");
        } else {
          toast.error("Failed to cancel booking: " + (error.response?.data?.message || error.message));
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg font-semibold">Loading booking details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col">
        <div className="text-lg font-semibold text-red-600 mb-4">Error: {error}</div>
        <Link 
          to="/booked" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded"
        >
          Back to Bookings
        </Link>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col">
        <div className="text-lg font-semibold mb-4">Booking not found</div>
        <Link 
          to="/booked" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded"
        >
          Back to Bookings
        </Link>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    );
  }

  const dep = booking.departure ? new Date(booking.departure) : null;
  const arr = booking.arrival ? new Date(booking.arrival) : null;

  return (
    <div>
      <div className="min-h-screen bg-gradient-to-r from-blue-50 to-blue-100 py-10">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header with back button */}
          <div className="flex items-center mb-6">
            <button
              onClick={() => navigate("/booked")}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              Back to Bookings
            </button>
          </div>

          <h1 className="text-3xl font-bold mb-8 text-center text-blue-800">
            Booking Details
          </h1>

          {/* Flight Information Card */}
          <div className="bg-white shadow-lg rounded-2xl border border-gray-200 p-6 mb-6">
            <h2 className="text-xl font-semibold mb-6 text-blue-700 text-center">
              Flight Information
            </h2>
            
            {/* Flight Route */}
            <div className="flex items-center justify-center mb-6">
              <div className="flex items-center gap-6 font-semibold text-2xl text-gray-800">
                <span>{booking.from}</span>
                <FontAwesomeIcon icon={faPlane} className="text-blue-600" />
                <span>{booking.to}</span>
              </div>
            </div>

            {/* Flight Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Departure */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="rounded-full bg-blue-600 w-12 h-12 flex justify-center items-center">
                  <FontAwesomeIcon className="text-white text-lg" icon={faPlaneDeparture} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Departure</h3>
                  <p className="text-gray-600">{booking.from}</p>
                  <p className="text-sm text-gray-500">
                    {dep ? dep.toLocaleDateString() : "N/A"} at{" "}
                    {dep ? dep.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "N/A"}
                  </p>
                </div>
              </div>

              {/* Arrival */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="rounded-full bg-green-600 w-12 h-12 flex justify-center items-center">
                  <FontAwesomeIcon className="text-white text-lg" icon={faPlaneArrival} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Arrival</h3>
                  <p className="text-gray-600">{booking.to}</p>
                  <p className="text-sm text-gray-500">
                    {arr ? arr.toLocaleDateString() : "N/A"} at{" "}
                    {arr ? arr.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Flight Info */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-gray-800">Flight Number</h4>
                <p className="text-blue-600">{booking.flightNo || "N/A"}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-gray-800">Price</h4>
                <p className="text-green-600 font-bold">₹{booking.price || 0}</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-gray-800">Passengers</h4>
                <p className="text-purple-600">{booking.passengers || 1}</p>
              </div>
            </div>
          </div>

          {/* Passenger Details Card */}
          {passengers.length > 0 && (
            <div className="bg-white shadow-lg rounded-2xl border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-semibold mb-6 text-blue-700 flex items-center gap-2">
                <FontAwesomeIcon icon={faUser} className="text-blue-600" />
                Passenger Details ({passengers.length})
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {passengers.map((passenger, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-lg text-gray-800 mb-2">
                      {passenger.firstName} {passenger.lastName}
                    </h3>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p><strong>Email:</strong> {passenger.email}</p>
                      <p><strong>Phone:</strong> {passenger.phone}</p>
                      <p><strong>Gender:</strong> {passenger.gender}</p>
                      <p><strong>Type:</strong> {passenger.passengerType}</p>
                      <p><strong>Date of Birth:</strong> {
                        passenger.dob ? new Date(passenger.dob).toLocaleDateString() : "N/A"
                      }</p>
                      <p><strong>Address:</strong> {passenger.city}, {passenger.state}, {passenger.country}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <Link
              to="/booked"
              className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Back to All Bookings
            </Link>
            <button
              onClick={handleCancelBooking}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Cancel Booking
            </button>
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default BookingDetails;