import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    try {
      // Fetch user data
      const res = await axios.get("http://127.0.0.1:8030/user/get_user", {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
  
      if (!res.data || !res.data.user) {
        throw new Error("User data not found");
      }
  
      const userData = {
        user_type: res.data.user_type,
        ...res.data.user,
      };

      // Fetch location data
      const locationRes = await axios.get("http://127.0.0.1:8030/product/locations");
  
      if (!locationRes.data || !locationRes.data.locations) {
        throw new Error("Location data not found");
      }
  
      const locations = locationRes.data.locations || [];

      // Map address to location name
      const userLocation = locations.find(
        (location) => Number(location.location_id) === Number(userData.address) // Assuming address is the location ID
      );

      if (userLocation) {
        userData.address = userLocation.name;
      } else {
        userData.address = "Unknown"; // Handle case where location is not found
      }
  
      // Set user data
      setUser(userData);
  
    } catch (err) {
      // If the error is caused by a 401 (unauthorized), handle separately
      if (err.response?.status === 401) {
        setUser(null);
      } else {
        setError(err.response?.data?.detail || err.message || "Failed to fetch user");
      }
    } finally {
      setLoading(false);
    }
  };
  
  const login = async (data) => {
    await axios.post("http://127.0.0.1:8030/auth/user_login", data, {
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    });
    await fetchProfile();
  };

  const register = async (data) => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/user_register",
      data,
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res.data; // Return email and user_type for verification
  };

  const verifyCode = async (email, user_type, code) => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/verify_code",
      {
        email,
        user_type,
        code,
      },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res;
  };

  const resendCode = async (email, user_type, table = "pending_users") => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/resend_code",
      {
        email,
        user_type,
        table,
      },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res;
  };

  const forgotPassword = async (email, user_type) => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/forgot_password",
      {
        email,
        user_type,
      },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res;
  };

  const verifyResetCode = async (email, user_type, code) => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/verify_reset_code",
      {
        email,
        user_type,
        code,
      },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res;
  };

  const resetPassword = async (email, user_type, new_password) => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/reset_password",
      {
        email,
        user_type,
        new_password,
      },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res;
  };

  const changePassword = async (
    email,
    user_type,
    old_password,
    new_password
  ) => {
    const res = await axios.post(
      "http://127.0.0.1:8030/auth/change_password",
      { email, user_type, old_password, new_password },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    return res;
  };

  const logout = async () => {
    await axios.post(
      "http://127.0.0.1:8030/auth/user_logout",
      {},
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      }
    );
    setUser(null);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        fetchProfile,
        verifyCode,
        resendCode,
        forgotPassword,
        verifyResetCode,
        resetPassword,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
