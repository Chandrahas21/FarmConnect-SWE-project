import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLogisticContext } from "../context/LogisticContext";
import { Truck, UserCheck, Package, Tag } from "lucide-react";
import Toast from "../components/Toast";
import UpdateShipment from "../components/UpdateShipment";

const LogisticAdmin = () => {
  const {
    shipments,
    deliveryAgents,
    loading,
    toast,
    closeToast,
    assignAgent,
    fetchActiveShipments,
    fetchDeliveryAgents,
    updateShipmentStatus,
  } = useLogisticContext();

  const { user } = useAuth();

  const navigate = useNavigate();

  const [selectedAgent, setSelectedAgent] = useState({});
  const [selectedShipment, setSelectedShipment] = useState(null);

  useEffect(() => {
    if (user) {
      if (user.user_type !== "admin") {
        navigate("/");
      } else {
        fetchActiveShipments();
        fetchDeliveryAgents();
      }
    }
  }, [user, navigate]);

  const handleAssign = (shipmentId) => {
    if (selectedAgent[shipmentId]) {
      assignAgent(shipmentId, selectedAgent[shipmentId]);
    }
  };

  const handleUpdateShipment = (shipmentId, status, location) => {
    updateShipmentStatus(shipmentId, status, location);
    setSelectedShipment(null);
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
      <h1 className="text-4xl font-extrabold text-center text-green-700 mb-12 tracking-tight">
        Logistics Admin Panel
      </h1>

      {loading ? (
        <p className="text-center text-gray-500 text-lg animate-pulse">
          Loading shipments...
        </p>
      ) : shipments.length === 0 ? (
        <p className="text-center text-gray-500 text-lg italic">
          No active shipments
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shipments.map((s) => (
            <div
              key={s.purchase_id}
              className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
            >
              <div className="flex flex-col gap-8">
                {/* Shipment Details (Left) */}
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                    <Truck className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
                    {s.product_name}
                  </h3>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-green-600" />
                    Shipment ID: {s.purchase_id}
                  </p>
                  <div className="text-sm text-gray-700 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Farmer Name:</span>{" "}
                    {s.farmer_name}
                  </div>
                  <div className="text-sm text-gray-700 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Customer Name:</span>{" "}
                    {s.customer_name}
                  </div>
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <Package className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Quantity:</span> {s.quantity}
                  </div>
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="font-medium">Status:</span>{" "}
                    <span
                      className={`px-3 py-2 rounded-lg text-white text-xs font-medium transition-colors ${
                        s.delivery_status === "delivered"
                          ? "bg-green-600"
                          : s.delivery_status === "in_transit"
                          ? "bg-yellow-500"
                          : "bg-blue-500"
                      }`}
                    >
                      {s.delivery_status}
                    </span>
                  </div>
                </div>

                {/* Actions (Right) */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assigned Delivery Agent
                    </label>
                    {s.delivery_agent_id ? (
                      <div className="bg-green-50 text-green-800 px-4 py-2 rounded-lg flex items-center gap-3 border border-green-100 shadow-sm">
                        <UserCheck className="w-5 h-5 text-green-600" />
                        <span className="font-medium">
                          {deliveryAgents.find(
                            (a) => a.agent_id === s.delivery_agent_id
                          )?.name || "Unknown Agent"}
                        </span>
                        <span className="text-xs text-gray-500">
                          (ID: {s.delivery_agent_id})
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <select
                          value={selectedAgent[s.purchase_id] || ""}
                          onChange={(e) =>
                            setSelectedAgent((prev) => ({
                              ...prev,
                              [s.purchase_id]: parseInt(e.target.value),
                            }))
                          }
                          className="border border-gray-200 rounded-lg p-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white shadow-sm"
                        >
                          <option value="">Select agent</option>
                          {deliveryAgents.map((agent) => (
                            <option key={agent.agent_id} value={agent.agent_id}>
                              {agent.name} (ID: {agent.agent_id})
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleAssign(s.purchase_id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md transition-transform hover:scale-105 font-semibold shadow-md"
                        >
                          Assign
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedShipment(s)}
                    className="w-full text-sm bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
                  >
                    Edit Shipment
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedShipment && (
        <UpdateShipment
          shipment={selectedShipment}
          onClose={() => setSelectedShipment(null)}
          onUpdate={handleUpdateShipment}
        />
      )}
    </div>
  );
};

export default LogisticAdmin;
