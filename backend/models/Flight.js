import mongoose from "mongoose";

const flightSchema = new mongoose.Schema({
  flightNo: { type: String, required: true, unique: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  departure: { type: Date, required: true },
  arrival: { type: Date, required: true },
  price: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['scheduled', 'delayed', 'cancelled', 'boarding', 'departed', 'arrived'], 
    default: 'scheduled' 
  },
  aircraftName: { type: String, required: true },
  availableSeats: { type: Number, required: true, min: 0 },
  type: { 
    type: String, 
    enum: ['business', 'economy', 'firstclass'], 
    required: true,
    default: 'economy'
  },
}, { timestamps: true });

export default mongoose.model("Flight", flightSchema);
