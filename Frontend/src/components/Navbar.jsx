import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="flex justify-between items-center p-4 bg-green-600 text-white">
      <Link to="/" className="text-xl font-bold">
        FarmConnect
      </Link>
      <div className="space-x-4">
        {!user ? (
          <>
            <Link to="/login" className="hover:underline">
              Login
            </Link>
            <Link to="/register" className="hover:underline">
              Register
            </Link>
          </>
        ) : (
          <>
            {user.user_type === "farmer" && (
              <Link to="/farmer" className="hover:underline">
                Dashboard
              </Link>
            )}
            {user.user_type === "admin" && (
              <>
                <Link to="/food_verifier" className="hover:underline">
                  Food Verifier
                </Link>
                <Link to="/logistic" className="hover:underline">
                  Logistic
                </Link>
              </>
            )}
            <Link to="/profile" className="hover:underline">
              Profile
            </Link>
            {user.user_type === "customer" && (
              <>
                <Link to="/farmer_details" className="hover:underline">
                  Farmer Details
                </Link>
                <Link to="/cart" className="hover:underline">
                  Cart
                </Link>
              </>
            )}
            <button onClick={handleLogout} className="hover:underline">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
