import React, { useState, useEffect } from "react";
import { useFoodVerifierContext } from "../context/FoodVerifierContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import VerifyProduct from "../components/VerifyProduct";
import { useLocation } from "react-router-dom";
import { Package, Tag, DollarSign } from "lucide-react";
import Toast from "../components/Toast";

const FoodVerifier = () => {
  const {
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
  } = useFoodVerifierContext();
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedFlag, setSelectedFlag] = useState(null);

  const location = useLocation();

  useEffect(() => {
    if (user) {
      if (user.user_type !== "admin") {
        navigate("/");
      } else {
        fetchPendingProducts();
        fetchRejectedProducts();
        fetchExpiredProducts();
      }
    }
  }, [user, navigate]);

  const handleModalClose = () => {
    setSelectedProduct(null);
    setSelectedFlag(null);
  };

  const handleVerify = async (product_id, status, shelfLife, comment) => {
    if (selectedFlag === "pending") {
      await handleVerification(product_id, status, shelfLife, comment);
    } else if (selectedFlag === "rejected") {
      await handleRejectedVerification(product_id, status, shelfLife, comment);
    } else if (selectedFlag === "expired") {
      await handleExpiredVerification(product_id, status, shelfLife, comment);
    }
    setSelectedProduct(null);
    setSelectedFlag(null);
  };

  const renderProductList = (title, products, flag) => (
    <div className="space-y-6">
      <h2 className="text-3xl font-extrabold text-green-700">{title}</h2>
      {products.length === 0 ? (
        <p className="text-center text-gray-500 text-lg italic">
          No {title.toLowerCase()}
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.product_id}
              className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
            >
              <div className="flex flex-col gap-8">
                {/* Product Details (Left) */}
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                    <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
                    {p.name}
                  </h3>
                  <p className="text-sm text-gray-600">{p.description}</p>
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Product ID:</span>{" "}
                    {p.product_id}
                  </div>
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <Package className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Quantity:</span> {p.quantity}
                  </div>
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Price:</span> ₹{p.price}
                  </div>
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <Package className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Farmer Name:</span> {p.farmer_name}
                  </div>
                </div>

                {/* Action (Right) */}
                <div className="flex items-center">
                  <button
                    className="w-full text-sm bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
                    onClick={() => {
                      setSelectedProduct(p);
                      setSelectedFlag(flag);
                    }}
                  >
                    View & Verify
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
      <div className="space-y-10">
        <h1 className="text-4xl font-extrabold text-center text-green-700 mb-12 tracking-tight">
          Food Verifier Dashboard
        </h1>

        {renderProductList("Pending Products", pendingProducts, "pending")}
        {renderProductList("Rejected Products", rejectedProducts, "rejected")}
        {renderProductList("Expired Products", expiredProducts, "expired")}
      </div>
      {selectedProduct && (
        <VerifyProduct
          product={selectedProduct}
          onClose={handleModalClose}
          onVerify={handleVerify}
        />
      )}
    </div>
  );
};

export default FoodVerifier;
