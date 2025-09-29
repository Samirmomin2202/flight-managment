// models/Booking.js
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  flightNo: String,
  from: String,
  to: String,
  departure: Date,
  arrival: Date,
  price: Number,
  passengers: Number,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Booking", bookingSchema);
