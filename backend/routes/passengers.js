//// routes/passengers.js
import express from "express";
import Passenger from "../models/Passenger.js";

const router = express.Router();

// ✅ Create passenger record
router.post("/", async (req, res) => {
  try {
    console.log("Received passenger data:", req.body);
    
    // Validate required fields
    const { bookingId, firstName, lastName } = req.body;
    if (!bookingId) {
      return res.status(400).json({ 
        success: false, 
        message: "Booking ID is required" 
      });
    }
    
    if (!firstName || !lastName) {
      return res.status(400).json({ 
        success: false, 
        message: "First name and last name are required" 
      });
    }
    
    const passenger = await Passenger.create(req.body);
    console.log("Created passenger:", passenger);
    res.json({ success: true, passenger });
  } catch (err) {
    console.error("POST /api/passengers error:", err);
    
    // Check for validation errors
    if (err.name === 'ValidationError') {
      const validationErrors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ 
        success: false, 
        message: `Validation Error: ${validationErrors.join(', ')}` 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: err.message || "Internal server error" 
    });
  }
});

// ✅ Get all passengers for a booking
router.get("/booking/:bookingId", async (req, res) => {
  try {
    const passengers = await Passenger.find({ bookingId: req.params.bookingId });
    res.json({ success: true, passengers });
  } catch (err) {
    console.error("GET /api/passengers/booking/:bookingId error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;