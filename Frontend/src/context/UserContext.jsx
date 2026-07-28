import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";

const UserContext = createContext();

export const useUserContext = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const { user, fetchProfile } = useAuth();

  const [shipments, setShipments] = useState([]);
  const [productReviews, setProductReviews] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "" });

  // useEffect(() => {
  //   if (user?.user_type === "customer") {
  //     fetchShipments();
  //     fetchRequirements();
  //     fetchCategories();
  //   }
  // }, [user]);

  const handleProfileUpdate = async (updatedUser) => {
    try {
      await axios.post("http://127.0.0.1:8030/user/edit_profile", updatedUser, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      await fetchProfile();
      setToast({ message: "Profile updated successfully", type: "success" });
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "Failed to update profile";
      setError(errorMessage);
      setToast({ message: errorMessage, type: "error" });
      console.error(err);
    }
  };

  const fetchShipments = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/user/get_shipments", {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      setShipments(res.data.shipments || []);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch shipments");
      setLoading(false);
    }
  };

  const fetchProductReviews = async (product_id) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8030/product/get_product_feedback/${product_id}`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setProductReviews(res.data.feedbacks || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch reviews");
      return [];
    }
  };

  const fetchRequirements = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8030/user/get_requirements",
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setRequirements(res.data.requirements || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch requirements");
      setToast({ message: "Failed to fetch requirements", type: "error" });
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/user/get_categories", {
        headers: {
          "Content-Type": "application/json",
        },
      });
      setCategories(res.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch categories");
      setToast({ message: "Failed to fetch categories", type: "error" });
    }
  };

  const addRequirement = async (requirementData) => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:8030/user/add_requirement",
        requirementData,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setRequirements([...requirements, res.data.requirement]);
      setToast({ message: "Requirement added successfully", type: "success" });
      return res.data.requirement;
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "Failed to add requirement";
      setError(errorMessage);
      setToast({ message: errorMessage, type: "error" });
      throw err;
    }
  };

  const editRequirement = async (requirementId, productName) => {
    try {
      const res = await axios.put(
        `http://127.0.0.1:8030/user/edit_requirement/${requirementId}`,
        { product_name: productName },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setRequirements(
        requirements.map((req) =>
          req.requirement_id === requirementId
            ? { ...req, product_name: productName }
            : req
        )
      );
      setToast({
        message: "Requirement updated successfully",
        type: "success",
      });
      return res.data.requirement;
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "Failed to update requirement";
      setError(errorMessage);
      setToast({ message: errorMessage, type: "error" });
      throw err;
    }
  };

  const deleteRequirement = async (requirementId) => {
    try {
      await axios.delete(
        `http://127.0.0.1:8030/user/delete_requirement/${requirementId}`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setRequirements(
        requirements.filter((req) => req.requirement_id !== requirementId)
      );
      setToast({
        message: "Requirement deleted successfully",
        type: "success",
      });
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "Failed to delete requirement";
      setError(errorMessage);
      setToast({ message: errorMessage, type: "error" });
      throw err;
    }
  };

  return (
    <UserContext.Provider
      value={{
        shipments,
        productReviews,
        requirements,
        categories,
        loading,
        error,
        toast,
        setToast,
        fetchShipments,
        fetchProductReviews,
        fetchRequirements,
        fetchCategories,
        addRequirement,
        editRequirement,
        deleteRequirement,
        handleProfileUpdate,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
