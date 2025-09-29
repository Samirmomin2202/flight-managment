// routes/bookings.js
import express from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Passenger from "../models/Passenger.js";

const router = express.Router();

// ✅ Get all bookings
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }); // Latest first
    return res.json({ success: true, bookings });
  } catch (err) {
    console.error("GET /api/bookings error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Create booking
router.post("/", async (req, res) => {
  try {
    console.log("Creating booking with data:", req.body);
    const booking = await Booking.create(req.body);
    console.log("Created booking:", booking);
    return res.json({ success: true, booking });
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Get booking by Mongo _id
router.get("/:id", async (req, res) => {
  try {
    // find by _id not flightNo
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    return res.json({ success: true, booking });
  } catch (err) {
    console.error("GET /api/bookings/:id error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Delete booking by Mongo _id
router.delete("/:id", async (req, res) => {
  try {
    const bookingId = req.params.id;
    console.log("Deleting booking with id:", bookingId);
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      console.log("Invalid ObjectId format:", bookingId);
      return res.status(400).json({ success: false, message: "Invalid booking ID format" });
    }
    
    // First, find the booking to make sure it exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      console.log("Booking not found in database:", bookingId);
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    
    console.log("Found booking to delete:", booking);
    
    // Delete all associated passengers first
    console.log("Deleting associated passengers for booking:", bookingId);
    const passengersDeleted = await Passenger.deleteMany({ bookingId: bookingId });
    console.log(`Deleted ${passengersDeleted.deletedCount} passengers`);
    
    // Then delete the booking
    await Booking.findByIdAndDelete(bookingId);
    console.log("Successfully deleted booking:", booking._id);
    
    return res.json({ 
      success: true, 
      message: "Booking and associated passengers cancelled successfully", 
      booking,
      passengersDeleted: passengersDeleted.deletedCount
    });
  } catch (err) {
    console.error("DELETE /api/bookings/:id error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
