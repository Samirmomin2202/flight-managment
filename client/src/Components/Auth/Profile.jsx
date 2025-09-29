import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useFlightStore from "../zustand store/ZStore";

const Profile = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate(); // For redirection
  const { getIsLoggedIn } = useFlightStore();

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      navigate("/login"); // Redirect to login if no token
      return;
    }

    axios
      .get("https://flight-search-api.onrender.com/user/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser(res.data.data);
      })
      .catch((err) => {
        console.error("Failed to fetch profile", err);
        Cookies.remove("token"); // If token invalid, remove it
        navigate("/login");      // Redirect to login
      });
  }, []);

  const handleLogout = () => {
    Cookies.remove("token");     // Clear token
    getIsLoggedIn(false);        // Update Zustand store
    setUser(null);               // Optional: clear user state
    navigate("/login");          // Redirect to login page
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white shadow-md rounded-md p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-blue-900">Your Profile</h2>
        <div className="space-y-3 text-sm text-gray-700">
          <p><strong>Username:</strong> {user.username}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user._id}</p>
          <p><strong>Role:</strong> {user.role || "user"}</p>
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="mt-6 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;
