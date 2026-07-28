import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useFarmerContext } from "../context/FarmerContext";
import { useNavigate } from "react-router-dom";
import { Package, Tag, FileText, Flag, List, Star } from "lucide-react";

const badgeColor = (flag) => {
  switch (flag) {
    case "bulk":
      return "bg-purple-100 text-purple-700 shadow-sm";
    case "ngo":
      return "bg-blue-100 text-blue-700 shadow-sm";
    case "general":
    default:
      return "bg-green-100 text-green-700 shadow-sm";
  }
};

const ProductCard = ({ product, onAddToCart }) => {
  const { user } = useAuth();
  const { categories, fetchCategories } = useFarmerContext();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCardClick = () => {
    navigate(`/product/${product.product_id}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    // if (!user || user.user_type !== "customer") {
    //   console.log("Please log in as a customer to add items to the cart.");
    //   return;
    // }
    onAddToCart(product);
  };

  // Map category ID to name
  const categoryName =
    categories.find((cat) => cat.category_id === product.category)?.name ||
    "N/A";

  // Capitalize flag
  const formattedFlag = product.flag
    ? product.flag.charAt(0).toUpperCase() + product.flag.slice(1)
    : "N/A";

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-2xl shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300 overflow-hidden cursor-pointer group"
    >
      {/* Product Image Placeholder */}
      <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-gray-500 text-base font-medium">No Image</span>
        )}
      </div>

      {/* Product Details */}
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 truncate">
            <Package className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
            {product.name || "N/A"}
          </h3>
          <span
            className={`px-3 py-2 rounded-lg text-xs font-medium ${badgeColor(
              product.flag
            )}`}
          >
            {formattedFlag}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-500">
          <p className="flex items-center gap-2">
            <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Quantity: {product.quantity || "N/A"}
          </p>
          <p className="flex items-center gap-2">
            <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Price: ₹{product.price?.toFixed(2) || "N/A"}
          </p>
          <p className="flex items-center gap-2">
            <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Shelf Life: {product.shelf_life || "N/A"} days
          </p>
          <span className="text-sm text-gray-500 flex items-center gap-1">
            <Star className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            {product.average_rating ? product.average_rating.toFixed(1) : "N/A"}
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          className="mt-4 w-full bg-green-500 text-white py-2.5 rounded-md hover:bg-green-600 hover:scale-105 transition-transform text-sm font-semibold shadow-md"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
