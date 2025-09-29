import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlane,
  faPlaneArrival,
  faPlaneDeparture,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate } from "react-router-dom";
import useFlightStore from "./zustand store/ZStore"; 
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import Cookies from "js-cookie";

// Create axios instances
const passengerAPI = axios.create({
  baseURL: "http://localhost:5000/api/passengers"
});

const bookingAPI = axios.create({
  baseURL: "http://localhost:5000/api/bookings"
});

const Booked = () => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState(true);
  const [passengerDetails, setPassengerDetails] = useState([]);
  const [loadingPassengers, setLoadingPassengers] = useState(false);
  const [allBookings, setAllBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const { bookedFlight, passengers, passengersInfo, clearBooking, setPassengersInfo } = useFlightStore();

  // 🔹 CHECK AUTHENTICATION
  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please login to view your bookings");
      navigate("/login");
      return;
    }
  }, [navigate]);

  // Debug: Log current state
  useEffect(() => {
    console.log("=== Booked Component Debug ===");
    console.log("bookedFlight from store:", bookedFlight);
    console.log("passengersInfo from store:", passengersInfo);
    console.log("allBookings:", allBookings);
    console.log("passengerDetails state:", passengerDetails);
    console.log("localStorage booked-flight:", localStorage.getItem("booked-flight"));
    console.log("localStorage passengers-info:", localStorage.getItem("passengers-info"));
    console.log("===============================");
  }, [bookedFlight, passengersInfo, allBookings, passengerDetails]);

  // Fetch all bookings if no current booking
  useEffect(() => {
    const fetchAllBookings = async () => {
      if (!bookedFlight) {
        setLoadingBookings(true);
        try {
          const response = await bookingAPI.get("/");
          if (response.data.success && response.data.bookings) {
            console.log("Fetched bookings from database:", response.data.bookings);
            setAllBookings(response.data.bookings);
          }
        } catch (error) {
          console.error("Error fetching bookings:", error);
          toast.error("Failed to load bookings");
        } finally {
          setLoadingBookings(false);
        }
      }
    };

    fetchAllBookings();
  }, [bookedFlight]);

  // Fetch passenger details from database if not in store
  useEffect(() => {
    const fetchPassengerDetails = async () => {
      if (bookedFlight && bookedFlight._id && (!passengersInfo || passengersInfo.length === 0)) {
        setLoadingPassengers(true);
        try {
          const response = await passengerAPI.get(`/booking/${bookedFlight._id}`);
          if (response.data.success && response.data.passengers) {
            setPassengerDetails(response.data.passengers);
            setPassengersInfo(response.data.passengers);
          }
        } catch (error) {
          console.error("Error fetching passenger details:", error);
          toast.error("Failed to load passenger details");
        } finally {
          setLoadingPassengers(false);
        }
      } else if (passengersInfo && passengersInfo.length > 0) {
        setPassengerDetails(passengersInfo);
      }
    };

    fetchPassengerDetails();
  }, [bookedFlight, passengersInfo]);

  const handleCancel = async () => {
    const confirmCancel = window.confirm("Are you sure you want to cancel your ticket?");
    if (confirmCancel) {
      try {
        // If there's a booked flight, delete it from database
        if (bookedFlight && bookedFlight._id) {
          console.log("Deleting booked flight from database:", bookedFlight._id);
          const response = await bookingAPI.delete(`/${bookedFlight._id}`);
          
          if (response.data.success) {
            console.log("Successfully deleted booked flight from database");
          }
        }
        
        clearBooking();
        toast.success("Your ticket has been canceled.");
      } catch (error) {
        console.error("Error cancelling ticket:", error);
        
        // Check if it's a network error
        if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
          clearBooking();
          toast.error("Server unavailable. Ticket removed locally.");
        } else if (error.response?.status === 404) {
          clearBooking();
          toast.success("Ticket was already cancelled.");
        } else {
          clearBooking();
          toast.error("Failed to cancel from server, but removed locally");
        }
      }
    }
  };

  const handleCancelBooking = async (bookingId) => {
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
          console.log("Successfully deleted booking from database");
          
          // Clear from current booked flight if it matches
          if (bookedFlight && bookedFlight._id === bookingId) {
            clearBooking();
          }
          
          // Remove from allBookings array
          setAllBookings(prev => prev.filter(booking => booking._id !== bookingId));
          
          toast.success("Booking has been canceled.");
        } else {
          throw new Error(response.data.message || "Failed to cancel booking");
        }
      } catch (error) {
        console.error("Error cancelling booking:", error);
        
        // Check if it's a network error
        if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
          toast.error("Server unavailable. Removing booking locally only.");
          
          // Still remove locally
          if (bookedFlight && bookedFlight._id === bookingId) {
            clearBooking();
          }
          setAllBookings(prev => prev.filter(booking => booking._id !== bookingId));
        } else if (error.response?.status === 404) {
          toast.error("Booking not found. It may have been already cancelled.");
          
          // Remove locally since it doesn't exist
          if (bookedFlight && bookedFlight._id === bookingId) {
            clearBooking();
          }
          setAllBookings(prev => prev.filter(booking => booking._id !== bookingId));
        } else {
          toast.error("Failed to cancel booking: " + (error.response?.data?.message || error.message));
        }
      }
    }
  };

  // Function to render a single booking card
  const renderBookingCard = (booking, index = 0) => {
    const dep = booking.departure ? new Date(booking.departure) : null;
    const arr = booking.arrival ? new Date(booking.arrival) : null;

    return (
      <div key={booking._id || index} className="w-[90%] bg-white flex flex-col rounded-sm mb-4">
        {/* Top Info */}
        <div className="w-full flex flex-col border-b p-3">
          <div className="w-full flex flex-row justify-between">
            <div className="flex flex-row items-center gap-6 font-semibold text-lg tracking-wider">
              <h2>{booking.from}</h2>
              <FontAwesomeIcon icon={faPlane} className="text-blue-950 text-sm" />
              <h2>{booking.to}</h2>
            </div>

            {/* Desktop Buttons */}
            <div className="hidden sm:flex flex-row text-sm gap-3">
              <Link to={`/booking/${booking._id}`} className="border py-1 px-2 rounded">
                VIEW
              </Link>
              <button className="py-1 px-2 rounded border" onClick={() => handleCancelBooking(booking._id)}>
                CANCEL
              </button>
            </div>
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-medium">
              {dep ? dep.toLocaleDateString() : "N/A"}
            </p>
            <p className="text-xs text-gray-600">
              Flight: {booking.flightNo || "N/A"}
            </p>
          </div>
        </div>

        {/* Flight Details */}
        <div className="w-full flex flex-col my-4 px-2">
          <div className="w-full flex flex-col items-start max-sm:gap-y-2 sm:flex-row sm:justify-between">
            {/* Airports */}
            <div className="w-full sm:w-fit flex flex-row max-sm:justify-between sm:gap-10">
              <div className="flex flex-col items-center">
                <div className="rounded-full bg-blue-950 w-7 h-7 flex justify-center items-center">
                  <FontAwesomeIcon className="text-white text-sm" icon={faPlaneDeparture} />
                </div>
                <small className="text-[10px]">
                  {dep ? dep.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "N/A"}
                </small>
                <p>{booking.from}</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="rounded-full bg-blue-950 w-7 h-7 flex justify-center items-center">
                  <FontAwesomeIcon className="text-white text-sm" icon={faPlaneArrival} />
                </div>
                <small className="text-[10px]">
                  {arr ? arr.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "N/A"}
                </small>
                <p>{booking.to}</p>
              </div>
            </div>

            {/* Fare Info */}
            <div className="w-full flex sm:flex-col sm:items-center">
              <div className="max-sm:mr-3 flex flex-col justify-center h-8 w-8 rounded-full bg-red-600">
                <p className="text-[9px] text-slate-200 italic text-center">Fare</p>
              </div>
              <p>₹{booking.price || 0} | {booking.passengers || 1} Passengers</p>
            </div>
          </div>
        </div>

        {/* Mobile Buttons */}
        <div className="sm:hidden w-full mt-2 flex flex-row-reverse justify-around text-xs sm:text-sm gap-3 pb-2">
          <Link to={`/booking/${booking._id}`} className="border border-slate-400 py-1 px-4 rounded">
            VIEW
          </Link>
          <button className="py-1 px-4 border-slate-400 rounded border" onClick={() => handleCancelBooking(booking._id)}>
            CANCEL
          </button>
        </div>
      </div>
    );
  };

  if (!bookedFlight && allBookings.length === 0 && !loadingBookings) {
    return (
      <div>
        <div className="w-full flex justify-center mt-10 text-lg font-semibold">
          No bookings found.
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    );
  }

  if (loadingBookings) {
    return (
      <div>
        <div className="w-full flex justify-center mt-10 text-lg font-semibold">
          Loading bookings...
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    );
  }

  return (
    <div>
    
      <div className="w-full">
        {/* Success Banner */}
        {prompt && (
          <div className="w-full flex relative py-3 border-b bg-green-100 flex-row justify-center">
            <button
              onClick={() => setPrompt(false)}
              className="absolute top-0 right-0 pr-3 text-lg font-bold"
            >
              ×
            </button>
            <p>You have successfully booked your ticket</p>
          </div>
        )}

        <div className="w-full flex flex-col items-center mt-20">
          <div className="w-[90%] flex flex-col px-2 bg-slate-50 min-h-80 items-center rounded-sm">
            <h3 className="w-full font-semibold border-b text-start mb-10 text-lg">
              {bookedFlight ? 'Current Booking' : `All Bookings (${allBookings.length})`}
            </h3>

            {/* Display current booked flight if exists */}
            {bookedFlight && renderBookingCard(bookedFlight)}
            
            {/* Display all bookings if no current booking, excluding current booked flight */}
            {!bookedFlight && allBookings.length > 0 && (
              <div className="w-full">
                {allBookings.map((booking, index) => renderBookingCard(booking, index))}
              </div>
            )}
            
            {/* Display other bookings if there's a current booking */}
            {bookedFlight && allBookings.length > 0 && (
              <div className="w-full mt-6">
                <h4 className="text-lg font-semibold mb-4 text-gray-700">Other Bookings</h4>
                {allBookings
                  .filter(booking => booking._id !== bookedFlight._id)
                  .map((booking, index) => renderBookingCard(booking, index))}
              </div>
            )}

            {/* Passenger Details Section for current booking */}
            {bookedFlight && (passengerDetails.length > 0 || loadingPassengers) && (
              <div className="w-[90%] bg-white border-t px-2 py-4 rounded-sm">
                <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faUser} className="text-blue-600" />
                  Passenger Details
                </h4>
                {loadingPassengers ? (
                  <p className="text-xs text-gray-500">Loading passenger details...</p>
                ) : (
                  <div className="space-y-2">
                    {passengerDetails.map((passenger, index) => (
                      <div key={index} className="bg-gray-50 p-2 rounded text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">
                              {passenger.firstName} {passenger.lastName}
                            </p>
                            <p className="text-gray-600">{passenger.email}</p>
                            <p className="text-gray-600">{passenger.phone}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-600">{passenger.passengerType}</p>
                            <p className="text-gray-600">{passenger.gender}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default Booked;
