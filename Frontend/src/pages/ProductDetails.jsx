import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useHomeContext } from "../context/HomeContext";
import { useFarmerContext } from "../context/FarmerContext";
import { useCartContext } from "../context/CartContext";
import { useUserContext } from "../context/UserContext";
import Toast from "../components/Toast";
import {
  Tag,
  Package,
  DollarSign,
  Hourglass,
  Star,
  User,
  Flag,
  List,
} from "lucide-react";
import axios from "axios";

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

const ProductDetails = () => {
  const { product_id } = useParams();
  const { productDetails, handleProductClick } = useHomeContext();
  const { categories, fetchCategories } = useFarmerContext();
  const { addToCart, toast, closeToast } = useCartContext();
  const { productReviews, fetchProductReviews } = useUserContext();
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
    handleProductClick(product_id);
    fetchProductReviews(product_id);
    fetchCategories();
    fetchLocations();
  }, [product_id]);

  const handleAddToCart = () => {
    if (productDetails) {
      addToCart(productDetails);
    }
  };

  if (!productDetails)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-xl animate-pulse">
          Loading product details...
        </p>
      </div>
    );

  const {
    name,
    description,
    category,
    farmer_name,
    farmer_address,
    farmer_email,
    farmer_phone,
    quantity,
    price,
    shelf_life,
    flag,
    subcategory,
    average_rating,
    image_url,
  } = productDetails;

  const location = locations.find(
    (location) => location.location_id === Number(productDetails.farmer_address)
  )?.name;

  // Map category ID to name
  const categoryName =
    categories.find((cat) => cat.category_id === category)?.name || "N/A";

  // Capitalize flag
  const formattedFlag = flag
    ? flag.charAt(0).toUpperCase() + flag.slice(1)
    : "N/A";

  return (
    <div className="max-w-5xl mx-auto bg-white shadow-2xl rounded-2xl p-10">
      {/* Toast Notification */}
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}

      {/* Product Info */}
      <div className="flex flex-col md:flex-row items-start gap-12 mb-10">
        <img
          src={image_url || "https://via.placeholder.com/300?text=No+Image"}
          alt={name}
          className="w-80 h-80 object-cover rounded-xl border border-gray-200 shadow-sm"
        />
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
              {name || "N/A"}
            </h2>
            <div className="flex items-center gap-4 my-2">
              {/* Rating Section */}
              <div className="flex items-center text-yellow-500 gap-1">
                {Array.from({ length: Math.round(average_rating || 0) }).map(
                  (_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400" />
                  )
                )}
                <span className="text-sm text-gray-600 ml-2">
                  Rating: {average_rating ? average_rating.toFixed(1) : "N/A"}
                </span>
              </div>
              {/* Flag Badge */}
              <span
                className={`px-3 py-2 rounded-lg text-xs font-medium ${badgeColor(
                  flag
                )}`}
              >
                {formattedFlag}
              </span>
            </div>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">
            {description || "N/A"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Category: {categoryName}
            </div>
            <div className="flex items-center gap-2">
              <List className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Subcategory: {subcategory || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Quantity: {quantity || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Price: ₹{price?.toFixed(2) || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <Hourglass className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Shelf Life: {shelf_life || "N/A"} days
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Farmer Name: {farmer_name || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Farmer Email: {farmer_email || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Farmer Phone: {farmer_phone || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Farmer Location: {location || "N/A"}
            </div>
          </div>
          <button
            onClick={handleAddToCart}
            className="px-6 py-2.5 bg-green-500 text-white rounded-md hover:bg-green-600 hover:scale-105 transition-transform text-sm font-semibold shadow-md"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* Product Reviews */}
      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
          Customer Reviews
        </h3>
        {productReviews.length > 0 ? (
          <div className="space-y-4">
            {productReviews.map((review, index) => (
              <div
                key={index}
                className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-800">
                      <User className="w-6 h-6" />
                    </div>
                    <h4 className="font-semibold text-gray-800">
                      {review?.customer_name || "Anonymous"}
                    </h4>
                  </div>
                  <div className="flex items-center text-yellow-500 gap-1">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700">{review.review}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">No reviews available.</p>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
