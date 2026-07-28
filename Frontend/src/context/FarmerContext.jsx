import React, { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";

const FarmerContext = createContext();

export const FarmerProvider = ({ children }) => {
  const { user } = useAuth();
  const [unverifiedProducts, setUnverifiedProducts] = useState([]);
  const [rejectedProducts, setRejectedProducts] = useState([]);
  const [verifiedProducts, setVerifiedProducts] = useState([]);
  const [soldProducts, setSoldProducts] = useState([]);
  const [expiredProducts, setExpiredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [orderRequests, setOrderRequests] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [toast, setToast] = useState({ message: "", type: "" });

  const closeToast = () => setToast({ message: "", type: "" });

  const fetchCategories = useCallback(async () => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/product/categories`
      );
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setToast({
        message: "Failed to fetch categories",
        type: "error",
      });
    }
  }, [user]);

  const fetchUnverifiedProducts = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/farmer/unverified_products`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setUnverifiedProducts(response.data.unverified_products || []);
    } catch (error) {
      console.error("Error fetching unverified products:", error);
      setToast({
        message: "Failed to fetch unverified products",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchRejectedProducts = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/farmer/rejected_products`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setRejectedProducts(response.data.rejected_products || []);
    } catch (error) {
      console.error("Error fetching rejected products:", error);
      setToast({
        message: "Failed to fetch rejected products",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchVerifiedProducts = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/farmer/verified_products`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setVerifiedProducts(response.data.verified_products || []);
    } catch (error) {
      console.error("Error fetching verified products:", error);
      setToast({
        message: "Failed to fetch verified products",
        type: "error",
      });
    }
  }, [user]);

  const fetchExpiredProducts = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/farmer/expired_products`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setExpiredProducts(response.data.expired_products || []);
    } catch (error) {
      console.error("Error fetching expired products:", error);
      setToast({
        message: "Failed to fetch expired products",
        type: "error",
      });
    }
  }, [user]);

  const fetchSoldProducts = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/farmer/sold_products`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setSoldProducts(response.data.sold_products || []);
    } catch (error) {
      console.error("Error fetching sold out products:", error);
      setToast({
        message: "Failed to fetch sold out products",
        type: "error",
      });
    }
  }, [user]);

  const fetchOrderRequests = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const response = await axios.get(
        `http://127.0.0.1:8030/farmer/order_requests`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setOrderRequests(response.data.order_requests || []);
      await fetchShipments();
    } catch (error) {
      console.error("Error fetching order requests:", error);
      setToast({
        message: "Failed to fetch order requests",
        type: "error",
      });
    }
  }, [user]);

  const fetchShipments = useCallback(async () => {
    if (user?.user_type !== "farmer") return;
    try {
      const res = await axios.get(`http://127.0.0.1:8030/farmer/shipments`, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      setShipments(res.data.shipments || []);
    } catch (error) {
      console.error("Error fetching shipments:", error);
      setToast({
        message: "Failed to fetch shipments",
        type: "error",
      });
    }
  }, [user]);

  const handleSendForVerification = async (productId) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/farmer/send_for_verification/${productId}`,
        {},
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchUnverifiedProducts();
      setToast({
        message: "Product sent for verification successfully",
        type: "success",
      });
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to send product for verification";
      console.error(message);
      setToast({
        message,
        type: "error",
      });
    }
  };

  const handleSendRejectedForVerification = async (productId) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/farmer/send_rejected_product_reverification/${productId}`,
        {},
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchRejectedProducts();
      setToast({
        message: "Rejected product sent for verification successfully",
        type: "success",
      });
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to send rejected product for verification";
      console.error(message);
      setToast({
        message,
        type: "error",
      });
    }
  };

  const handleSendExpiredForVerification = async (productId) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/farmer/send_expired_product_reverification/${productId}`,
        {},
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchExpiredProducts();
      setToast({
        message: "Expired product sent for verification successfully",
        type: "success",
      });
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to send expired product for verification";
      console.error(message);
      setToast({
        message,
        type: "error",
      });
    }
  };

  const handleReAddSoldProduct = async (productData) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/farmer/send_sold_out_product_reverification/${productData.product_id}`,
        {
          quantity: productData.quantity,
          flag: productData.flag,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      fetchSoldProducts();
      fetchUnverifiedProducts();
      setToast({
        message: "Product re-added and sent for verification successfully",
        type: "success",
      });
    } catch (error) {
      const message =
        error.response?.data?.detail || "Failed to re-add product";
      console.error(message);
      setToast({
        message,
        type: "error",
      });
    }
  };

  const handleAddProduct = async (productData) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/farmer/products/add`,
        productData,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchUnverifiedProducts();
      fetchVerifiedProducts();
      fetchRejectedProducts();
      setToast({
        message: "Product added successfully",
        type: "success",
      });
    } catch (error) {
      console.error("Error adding product:", error);
      setToast({
        message: "Failed to add product",
        type: "error",
      });
    }
  };

  const handleEditProduct = async (productData) => {
    try {
      await axios.put(
        `http://127.0.0.1:8030/farmer/products/${productData.product_id}/edit`,
        productData,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchUnverifiedProducts();
      fetchVerifiedProducts();
      fetchRejectedProducts();
      setToast({
        message: "Product edited successfully",
        type: "success",
      });
    } catch (error) {
      console.error(error?.response?.data?.detail || "Error editing product");
      setToast({
        message: error?.response?.data?.detail || "Failed to edit product",
        type: "error",
      });
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await axios.delete(
        `http://127.0.0.1:8030/farmer/products/${productId}/delete`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchUnverifiedProducts();
      fetchVerifiedProducts();
      fetchRejectedProducts();
      setToast({
        message: "Product deleted successfully",
        type: "success",
      });
    } catch (error) {
      console.error("Error deleting product:", error);
      setToast({
        message: "Failed to delete product",
        type: "error",
      });
    }
  };

  const handleAcceptOrder = async (shipmentId) => {
    try {
      await axios.post(
        `http://127.0.0.1:8030/farmer/order_requests/${shipmentId}/accept`,
        {},
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      fetchOrderRequests();
      setToast({
        message: "Order accepted successfully",
        type: "success",
      });
    } catch (error) {
      const message =
        error.response?.data?.detail || "Failed to accept order request";
      console.error(message);
      setToast({
        message,
        type: "error",
      });
    }
  };

  return (
    <FarmerContext.Provider
      value={{
        loading,
        toast,
        closeToast,
        unverifiedProducts,
        verifiedProducts,
        rejectedProducts,
        soldProducts,
        expiredProducts,
        categories,
        orderRequests,
        shipments,
        fetchCategories,
        fetchUnverifiedProducts,
        fetchRejectedProducts,
        fetchVerifiedProducts,
        fetchSoldProducts,
        fetchExpiredProducts,
        handleSendForVerification,
        handleSendExpiredForVerification,
        handleSendRejectedForVerification,
        handleReAddSoldProduct,
        handleAddProduct,
        handleEditProduct,
        handleDeleteProduct,
        fetchOrderRequests,
        handleAcceptOrder,
        fetchShipments,
      }}
    >
      {children}
    </FarmerContext.Provider>
  );
};

export const useFarmerContext = () => useContext(FarmerContext);
export default FarmerContext;
