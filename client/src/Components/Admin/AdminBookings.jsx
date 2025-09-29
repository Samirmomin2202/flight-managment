// src/Components/Admin/AdminBookings.jsx

import React from "react";
import AdminSidebar from "./AdminSidebar";

const AdminBookings = () => {
  // Example static bookings data — replace with your API/fetch logic later
  const bookings = [
    { id: 1, user: "Prince kanzariya", flight: "AI202", date: "2025-09-10", status: "Confirmed" },
    { id: 2, user: "Momin Samir", flight: "AI305", date: "2025-09-12", status: "Cancelled" },
    { id: 3, user: "Almash", flight: "AI202", date: "2025-09-15", status: "Pending" },
  ];

  return (
    <div className="min-h-screen flex">
      <AdminSidebar />
      <div className="flex-1 ml-64 bg-gray-100 p-6 md:p-10 min-h-screen">
        <h1 className="text-3xl font-bold text-blue-900 mb-6">Booking Management</h1>

        <div className="overflow-x-auto bg-white rounded-lg shadow p-4">
          <table className="w-full table-auto text-left border-collapse">
            <thead className="bg-blue-100 text-blue-900">
              <tr>
                <th className="px-4 py-2">Booking ID</th>
                <th className="px-4 py-2">User</th>
                <th className="px-4 py-2">Flight No</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{booking.id}</td>
                  <td className="px-4 py-2">{booking.user}</td>
                  <td className="px-4 py-2">{booking.flight}</td>
                  <td className="px-4 py-2">{booking.date}</td>
                  <td className="px-4 py-2">{booking.status}</td>
                  <td className="px-4 py-2 text-center space-x-2">
                    <button className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-sm">
                      Edit
                    </button>
                    <button className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminBookings;
