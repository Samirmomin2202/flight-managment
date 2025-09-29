import { create } from "zustand";
import Cookies from "js-cookie";

const useFlightStore = create((set) => ({
  flightData: JSON.parse(localStorage.getItem("flight-data")) || null,
  passengers: localStorage.getItem("passengers") || 1,
  passengersInfo: JSON.parse(localStorage.getItem("passengers-info")) || [],
  showResult: JSON.parse(localStorage.getItem("flight-data")) || null,
  filteredResult: null,
  bookedFlight: JSON.parse(localStorage.getItem("booked-flight")) || null,
  allBookings: JSON.parse(localStorage.getItem("all-bookings")) || [],
  isLoggedIn: !!Cookies.get("token"), // Check if token exists
  
  

  getIsLoggedIn: (login) => set(() => ({ isLoggedIn: login })),

  getBookedFlight: (booked) => {
    localStorage.setItem("booked-flight", JSON.stringify(booked));
    set(() => ({ bookedFlight: booked }));
  },

  clearBooking: () => {
    localStorage.removeItem("booked-flight");
    set(() => ({ bookedFlight: null }));
  },

  getAllBookings: (bookings) =>
    set((state) =>
      state.allBookings
        ? { allBookings: [...state.allBookings, bookings] }
        : { allBookings: [bookings] }
    ),

  removeAllBookings: () => set(() => ({ allBookings: [] })),

  getPassengersInfo: (info) => {
    set((state) => {
      const updatedPassengersInfo = [...state.passengersInfo, info];
      localStorage.setItem("passengers-info", JSON.stringify(updatedPassengersInfo));
      return { passengersInfo: updatedPassengersInfo };
    });
  },

  setPassengersInfo: (info) => {
    localStorage.setItem("passengers-info", JSON.stringify(info));
    set(() => ({ passengersInfo: info }));
  },

  removePassengersInfo: () => {
    localStorage.removeItem("passengers-info");
    set(() => ({ passengersInfo: [] }));
  },

  getPassengers: (number) => {
    localStorage.setItem("passengers", number);
    set(() => ({ passengers: number }));
  },

  addFlight: (search) => {
    localStorage.setItem("flight-data", JSON.stringify(search));
    set(() => ({ flightData: search }));
  },

  removeFlight: () => {
    localStorage.removeItem("flight-data");
    set(() => ({ flightData: null }));
  },

  getResult: (result) => set(() => ({ showResult: result })),

  getFiltered: (filtered) => set(() => ({ filteredResult: filtered })),

  removeFiltered: () => set(() => ({ filteredResult: null })),

  // **Remove booking by booking ID (MongoDB _id)**
  removeBooking: (bookingId) =>
    set((state) => {
      const updatedBookings = state.allBookings.filter(
        (booking) => booking._id !== bookingId
      );
      localStorage.setItem("all-bookings", JSON.stringify(updatedBookings));
      console.log("Removed booking from store:", bookingId);
      console.log("Updated bookings:", updatedBookings);
      return { allBookings: updatedBookings };
    }),
}));

export default useFlightStore;
