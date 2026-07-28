import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const LogisticContext = createContext();

export const LogisticProvider = ({ children }) => {
  const [shipments, setShipments] = useState([]);
  const [deliveryAgents, setDeliveryAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const closeToast = () => setToast({ message: "", type: "" });

  const fetchActiveShipments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://127.0.0.1:8030/logistics/active_shipments`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setShipments(res.data);
    } catch (err) {
      console.error(
        err.response?.data?.detail || "Failed to fetch active shipments"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveryAgents = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8030/logistics/delivery_agents`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setDeliveryAgents(res.data);
    } catch (err) {
      console.error(
        err.response?.data?.detail || "Failed to fetch delivery agents"
      );
    }
  };

  const assignAgent = async (shipmentId, agentId) => {
    try {
      await axios.put(
        `http://127.0.0.1:8030/logistics/assign_agent`,
        { purchase_id: shipmentId, agent_id: agentId },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      await fetchActiveShipments();
      setToast({
        message: "Delivery agent assigned successfully",
        type: "success",
      });
    } catch (err) {
      console.error(err.response?.data?.detail || "Failed to assign agent");
      setToast({
        message: err.response?.data?.detail || "Failed to assign agent",
        type: "error",
      });
    }
  };

  const updateShipmentStatus = async (shipmentId, status, location) => {
    try {
      await axios.put(
        `http://127.0.0.1:8030/logistics/update_shipment`,
        {
          purchase_id: shipmentId,
          delivery_status: status,
          current_location: location,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      await fetchActiveShipments();
      setToast({
        message: "Shipment status updated successfully",
        type: "success",
      });
    } catch (err) {
      console.error(err.response?.data?.detail || "Failed to update shipment");
      setToast({
        message: err.response?.data?.detail || "Failed to update shipment",
        type: "error",
      });
    }
  };

  return (
    <LogisticContext.Provider
      value={{
        shipments,
        loading,
        deliveryAgents,
        toast,
        closeToast,
        fetchActiveShipments,
        fetchDeliveryAgents,
        assignAgent,
        updateShipmentStatus,
      }}
    >
      {children}
    </LogisticContext.Provider>
  );
};

export const useLogisticContext = () => useContext(LogisticContext);
