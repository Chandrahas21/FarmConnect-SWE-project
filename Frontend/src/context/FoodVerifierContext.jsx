import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const FoodVerifierContext = createContext();

export const FoodVerifierProvider = ({ children }) => {
  const [pendingProducts, setPendingProducts] = useState([]);
  const [rejectedProducts, setRejectedProducts] = useState([]);
  const [expiredProducts, setExpiredProducts] = useState([]);

  const [toast, setToast] = useState({ message: "", type: "" });

  const closeToast = () => setToast({ message: "", type: "" });

  const fetchPendingProducts = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8030/verification/pending",
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setPendingProducts(res.data || []);
    } catch (error) {
      console.error(
        error.response?.data?.detail || "Failed to fetch pending products"
      );
    }
  };

  const handleVerification = async (product_id, status, shelf_life = null, comment = null) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/verification/${product_id}/verify`,
        {
          status,
          shelf_life,
          comment
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setToast({
        message: "Verification submitted",
        type: "success",
      });
      fetchPendingProducts(); // Refresh list
    } catch (err) {
      setToast({
        message: err.response?.data?.detail || "Failed to verify product",
        type: "error",
      });
      console.error(err.response?.data?.detail || "Failed to verify product");
    }
  };

  const fetchRejectedProducts = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8030/verification/rejected",
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setRejectedProducts(res.data || []);
    } catch (error) {
      console.error(
        error.response?.data?.detail || "Failed to fetch rejected products"
      );
    }
  };

  const handleRejectedVerification = async (product_id, status, shelf_life = null , comment = null) => {
    try {
      const res = await axios.post(
        `http://127.0.0.1:8030/verification/${product_id}/rejected_reverify`,
        {
          status,
          shelf_life,
          comment
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setToast({
        message: "Verification submitted",
        type: "success",
      });
      fetchRejectedProducts(); // Refresh list
    } catch (err) {
      setToast({
        message: err.response?.data?.detail || "Failed to verify product",
        type: "error",
      });
      console.error(err.response?.data?.detail || "Failed to verify product");
    }
  };

  const fetchExpiredProducts = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8030/verification/expired",
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setExpiredProducts(res.data || []);
    } catch (error) {
      console.error(
        error.response?.data?.detail || "Failed to fetch expired products"
      );
    }
  };

  const handleExpiredVerification = async (product_id, status, shelf_life=null, comment = null) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/verification/${product_id}/expired_reverify`,
        {
          status,
          shelf_life,
          comment
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setToast({
        message: "Verification submitted",
        type: "success",
      });
      fetchExpiredProducts(); // Refresh list
    } catch (err) {
      setToast({
        message: err.response?.data?.detail || "Failed to verify product",
        type: "error",
      });
      console.error(err.response?.data?.detail || "Failed to verify product");
    }
  };

  return (
    <FoodVerifierContext.Provider
      value={{
        pendingProducts,
        rejectedProducts,
        expiredProducts,
        toast,
        closeToast,
        handleVerification,
        handleRejectedVerification,
        handleExpiredVerification,
        fetchPendingProducts,
        fetchRejectedProducts,
        fetchExpiredProducts,
      }}
    >
      {children}
    </FoodVerifierContext.Provider>
  );
};

export const useFoodVerifierContext = () => useContext(FoodVerifierContext);
