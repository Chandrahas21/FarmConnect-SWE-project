import React, { useState } from "react";
import { Truck, Package, Tag } from "lucide-react";

const UpdateShipment = ({ shipment, onClose, onUpdate }) => {
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status || location) {
      onUpdate(shipment.purchase_id, status, location);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 min-h-screen">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-2xl space-y-6 w-full max-w-md animate-[scale-in_0.3s_ease-out]"
      >
        <h3 className="text-2xl text-center text-green-600 font-extrabold">
          Edit Shipment
        </h3>

        {/* Shipment Details */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
          <div className="space-y-2">
            <p className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Truck className="w-5 h-5 text-green-600" />
              {shipment.product_name || "Unknown Product"}
            </p>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <Tag className="w-4 h-4 text-green-600" />
              Shipment ID: {shipment.purchase_id}
            </p>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <Tag className="w-4 h-4 text-green-600" />
              Farmer Name: {shipment.farmer_name}

            </p>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <Tag className="w-4 h-4 text-green-600" />
              Customer Name: {shipment.customer_name}
            </p>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600" />
              Quantity: <span className="font-medium">{shipment.quantity}</span>
            </p>
            <p className="flex items-center gap-2">
              <span className="font-medium">Status:</span>{" "}
              <span
                className={`px-3 py-2 rounded-lg text-white text-xs font-medium ${shipment.delivery_status === "delivered"
                    ? "bg-green-600"
                    : shipment.delivery_status === "in_transit"
                      ? "bg-yellow-500"
                      : "bg-blue-500"
                  }`}
              >
                {shipment.delivery_status}
              </span>
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Update Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white text-sm"
          >
            <option value="">Select status</option>
            <option value="shipped">Shipped</option>
            <option value="in_transit">In Transit</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white text-sm"
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 text-sm transition-transform hover:scale-105"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm transition-transform hover:scale-105 shadow-md"
          >
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateShipment;
