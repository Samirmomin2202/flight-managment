import Flight from "../models/Flight.js";

// GET all flights
export const getFlights = async (req, res) => {
  try {
    const flights = await Flight.find();
    res.json({ success: true, flights });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADD a flight
export const addFlight = async (req, res) => {
  try {
    const { 
      flightNo, 
      from, 
      to, 
      departure, 
      arrival, 
      price, 
      status, 
      aircraftName, 
      availableSeats, 
      type 
    } = req.body;

    // Check for duplicate flightNo
    const exists = await Flight.findOne({ flightNo });
    if (exists) return res.status(400).json({ success: false, message: "Flight number already exists!" });

    const flight = new Flight({ 
      flightNo, 
      from, 
      to, 
      departure, 
      arrival, 
      price, 
      status: status || 'scheduled', 
      aircraftName, 
      availableSeats, 
      type: type || 'economy' 
    });
    await flight.save();

    res.json({ success: true, message: "Flight added successfully", flight });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE a flight
export const updateFlight = async (req, res) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: "Flight updated successfully", flight });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE a flight
export const deleteFlight = async (req, res) => {
  try {
    await Flight.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Flight deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
