// src/App.jsx
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { useEffect } from "react";
import { useSelector } from "react-redux";

import Home from "./Components/Home";
import Navbar from "./Navbar";
import Flights from "./Components/Flights";
import Bookings from "./Components/Bookings";
import Contact from "./Components/Contact";

import Login from "./Components/Auth/Login";
import Signup from "./Components/Auth/Signup";
//import FlightInfo from "./Components/FlightInfo";
import Booked from "./Components/Booked";
import BookingDetails from "./Components/BookingDetails";
import Footer from "./Components/Footer";
import AdminLogin from "./Components/Admin/AdminLogin";
import Profile from "./Components/Auth/Profile";
import AdminDashboard from "./Components/Admin/AdminDashboard";
import AdminFlights from "./Components/Admin/AdminFlights";
import AdminBookings from "./Components/Admin/AdminBookings";
import AdminUsers from "./Components/Admin/AdminUsers";
import { useAdminStore } from "./stores/adminStore";
import FlightDetails from "./Components/FlightDetails";



import { accesstoken } from "./Components/redux/tokenSlice";
import { user } from "./Components/redux/userSlice";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAdminStore((state) => state.isAuthenticated());
  return isAuthenticated ? children : <Navigate to="/admin/login" />;
};

const AppContent = () => {
  const location = useLocation();
  const token = useSelector(accesstoken);
  const users = useSelector(user);

  const hideLayoutRoutes = [
    "/login",
    "/signup",
    "/admin/login",
    "/admin/dashboard",
    "/admin/flights",
    "/admin/bookings",
    "/admin/users",
  ];
  const shouldHideLayout = hideLayoutRoutes.includes(location.pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen w-full flex flex-col">
      {!shouldHideLayout && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/flights" element={<Flights />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/flight-info/:id" element={<FlightDetails />} />
        <Route path="/booking/:bookingId" element={<BookingDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        {/*<Route path="/flight-info/:id" element={<FlightInfo />} />*/}
        <Route path="/booked" element={<Booked />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/profile" element={<Profile />} />
      

        {/* Admin Protected Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/flights"
          element={
            <ProtectedRoute>
              <AdminFlights />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute>
              <AdminBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
      </Routes>

      {!shouldHideLayout && <Footer />}
    </div>
  );
};

const App = () => (
  <BrowserRouter>
    <AppContent />
  </BrowserRouter>
);

export default App;
