// Test script to add sample booking data
import mongoose from "mongoose";
import Booking from "./models/Booking.js";
import Passenger from "./models/Passenger.js";

const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/flight-management";

async function seedTestData() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // Create sample bookings
    const sampleBookings = [
      {
        flightNo: "AI 101",
        from: "Delhi",
        to: "Mumbai",
        departure: new Date("2025-09-28T10:30:00"),
        arrival: new Date("2025-09-28T12:45:00"),
        price: 5500,
        passengers: 1,
      },
      {
        flightNo: "SG 203",
        from: "Mumbai",
        to: "Bangalore",
        departure: new Date("2025-09-29T14:15:00"),
        arrival: new Date("2025-09-29T15:30:00"),
        price: 4200,
        passengers: 2,
      },
      {
        flightNo: "UK 456",
        from: "Chennai",
        to: "Kolkata",
        departure: new Date("2025-09-30T08:20:00"),
        arrival: new Date("2025-09-30T10:40:00"),
        price: 6800,
        passengers: 1,
      }
    ];

    console.log("Creating sample bookings...");
    const createdBookings = await Booking.insertMany(sampleBookings);
    console.log(`✅ Created ${createdBookings.length} sample bookings`);

    // Create sample passengers for the first booking
    const samplePassengers = [
      {
        bookingId: createdBookings[0]._id,
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        phone: "+91-9876543210",
        country: "India",
        state: "Delhi",
        city: "New Delhi",
        pincode: "110001",
        dob: new Date("1990-05-15"),
        gender: "Male",
        passengerType: "Adult"
      },
      {
        bookingId: createdBookings[1]._id,
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
        phone: "+91-9876543211",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        pincode: "400001",
        dob: new Date("1988-03-22"),
        gender: "Female",
        passengerType: "Adult"
      },
      {
        bookingId: createdBookings[1]._id,
        firstName: "Bob",
        lastName: "Smith",
        email: "bob.smith@example.com",
        phone: "+91-9876543212",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        pincode: "400001",
        dob: new Date("2015-07-10"),
        gender: "Male",
        passengerType: "Child"
      }
    ];

    console.log("Creating sample passengers...");
    const createdPassengers = await Passenger.insertMany(samplePassengers);
    console.log(`✅ Created ${createdPassengers.length} sample passengers`);

    console.log("✅ Seed data creation completed successfully!");
    
  } catch (error) {
    console.error("❌ Error creating seed data:", error);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");
  }
}

// Run the seed function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedTestData();
}