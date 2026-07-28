import React, { useState, useEffect } from "react";
import { Minus, Plus, Package, DollarSign, Clock, Trash2 } from "lucide-react";
import axios from "axios";

const CartProduct = ({ item, onAdd, onSubtract, onDelete }) => {
  const [locations, setLocations] = useState([]);
  const fetchLocations = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/product/locations");
      setLocations(res.data.locations || []);
    } catch (err) {
      console.error("Failed to fetch locations:", err);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const location = locations.find((loc) => loc.location_id === item.farmer_address);
  const locationName = location ? location.name : "Unknown Location";

  return (
    <div className="space-y-4">
      {/* First Division: Item Details */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
          <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
          {item.name}
        </h2>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-green-600" />
          Price: ₹{item.price.toFixed(2)}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Clock className="w-4 h-4 text-green-600" />
          Shelf Life: {item.shelf_life || "N/A"} days
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          {item.description || "No description available."}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          Flag: {item.flag || "No category available."}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          Max Quantity: {item.max_quantity || "No category available."}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          Farmer Name: {item.farmer_name || "N/A"}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          Farmer Email: {item.farmer_email || "N/A"}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          Farmer Phone: {item.farmer_phone || "N/A"}
        </p>
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <Package className="w-4 h-4 text-green-600" />
          Farmer Address: {locationName || "N/A"}
        </p>
      </div>

      {/* Second Division: Quantity Controls and Remove Button */}
      <div className="flex justify-end items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onSubtract(item.product_id)}
            className="p-2 rounded bg-green-100 hover:bg-green-200 text-green-600 shadow-sm transition-transform hover:scale-105"
          >
            <Minus size={16} />
          </button>
          <span className="text-sm font-medium text-gray-700">
            {item.quantity}
          </span>
          <button
            onClick={() => onAdd(item.product_id)}
            className="p-2 rounded bg-green-100 hover:bg-green-200 text-green-600 shadow-sm transition-transform hover:scale-105"
          >
            <Plus size={16} />
          </button>
        </div>
        <button
          onClick={() => onDelete(item.product_id)}
          className="text-sm bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-transform hover:scale-105 font-semibold shadow-md"
        >
          <Trash2 size={16} className="inline" />
        </button>
      </div>
    </div>
  );
};

export default CartProduct;
