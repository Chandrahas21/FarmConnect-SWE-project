import React from "react";
import { Truck, Tag, Package, DollarSign, UserCheck } from "lucide-react";

const OrderHistory = ({ shipments }) => {
  const formatDate = (dateStr) =>
    dateStr ? new Date(dateStr).toLocaleDateString() : "N/A";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {shipments.map((shipment) => (
        <div
          key={shipment.purchase_id}
          className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
        >
          <div className="flex flex-col gap-8">
            {/* Order Details (Left) */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <Truck className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
                Order #{shipment.purchase_id}
              </h3>
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Tag className="w-4 h-4 text-green-600" />
                Name: {shipment.product_name || "N/A"}
              </p>
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Package className="w-4 h-4 text-green-600" />
                Quantity: {shipment.quantity || 0}
              </p>
              <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Tag className="w-4 h-4 text-green-600" />
                Price: ${(shipment.price || 0).toFixed(2)}
              </p>
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Tag className="w-4 h-4 text-green-600" />
                {shipment.purchase_date ? (
                  <>
                    Purchase Date:{" "}
                    {formatDate(shipment.purchase_date)}
                  </>
                ) : (
                  "Date: N/A"
                )}
              </p>

              {shipment.delivery_status && (
                <div className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="font-medium">Status:</span>
                  <span
                    className={`px-3 py-2 rounded-lg text-white text-xs font-medium transition-colors ${
                      shipment.delivery_status === "delivered"
                        ? "bg-green-600"
                        : shipment.delivery_status === "in_transit"
                        ? "bg-yellow-500"
                        : "bg-blue-500"
                    }`}
                  >
                    {shipment.delivery_status}
                  </span>
                </div>
              )}
            </div>

            {/* Actions (Right) */}
            <div className="flex items-end">
              <button
                onClick={() =>
                  (window.location.href = `/shipment/${shipment.purchase_id}`)
                }
                className="w-full text-sm bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
              >
                View More
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderHistory;
