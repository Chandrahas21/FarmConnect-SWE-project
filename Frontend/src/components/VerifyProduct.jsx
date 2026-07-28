import React, { useState } from "react";

const VerifyProduct = ({ product, onClose, onVerify }) => {
  const [status, setStatus] = useState("");
  const [shelfLife, setShelfLife] = useState("");
  const [comment, setComment] = useState("");

  const handleSubmit = async () => {
    if (status === "accepted") {
      if (!shelfLife || isNaN(shelfLife)) {
        alert("Please enter a valid shelf life.");
        return;
      }
    }

    if (status === "rejected") {
      const confirmReject = confirm(
        "Are you sure you want to reject this product?"
      );
      if (!confirmReject) return;
    }

    await onVerify(
      product.product_id,
      status,
      status === "accepted" ? Number(shelfLife) : null,
      status === "rejected" ? comment : null
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg">
        <h2 className="text-2xl font-bold text-center mb-6 text-green-700">
          Verify Product
        </h2>

        {/* Top Row: Name and Price/Quantity */}
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-2xl font-semibold text-gray-800">
              {product.name}
            </p>
          </div>
          <div className="text-right text-sm text-gray-600 space-y-1">
            <p>
              Price: <span className="font-medium">₹{product.price}</span>
            </p>
            <p>
              Quantity: <span className="font-medium">{product.quantity}</span>
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-700 text-sm mb-6">{product.description}</p>

        {/* Status */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-sm"
          >
            <option value="">Select Status</option>
            <option value="accepted">Approve</option>
            <option value="rejected">Reject</option>
          </select>
        </div>

        {/* Shelf Life - only if approved */}
        {status === "accepted" && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Shelf Life (in days)
            </label>
            <input
              type="number"
              value={shelfLife}
              onChange={(e) => setShelfLife(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-sm"
              placeholder="e.g. 30"
            />
          </div>
        )}
        {/* Comment - only if rejected */}
        {status === "rejected" && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Comment
            </label>
            <textarea
              rows="3"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-sm"
              placeholder="Add a comment (optional)"
            ></textarea>
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className={`px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors duration-200 text-sm ${
              status ? "cursor-pointer" : "cursor-not-allowed opacity-50"
            }`}
            disabled={!status}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyProduct;
