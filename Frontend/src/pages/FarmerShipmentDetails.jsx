import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFarmerContext } from "../context/FarmerContext";
import axios from "axios";
import {
  Package,
  Truck,
  MapPin,
  PackageCheck,
  Star,
  Tag,
  DollarSign,
  Hourglass,
  UserCheck,
  Flag,
  List,
  Calendar,
  CalendarCheck,
  User,
} from "lucide-react";
import Toast from "../components/Toast";

const FarmerShipmentDetails = () => {
  const { purchase_id, customer_id } = useParams();
  const { user } = useAuth();
  const { categories, fetchCategories } = useFarmerContext();
  const navigate = useNavigate();
  const [shipment, setShipment] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const closeToast = () => setToast({ message: "", type: "" });

  useEffect(() => {
    if (user && user.user_type !== "farmer") {
      navigate("/");
    }
    fetchCategories();
  }, [user, navigate]);

  const fetchShipmentDetails = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8030/farmer/shipments/${purchase_id}`,
        {
          params: {
            customer_id: customer_id,
          },
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      if (res.status === 200) {
        const { shipment, feedback } = res.data;
        setShipment(shipment);
        if (feedback) {
          setFeedback(feedback);
          setRating(feedback.rating);
          setReview(feedback.review);
          setFeedbackSubmitted(true);
        }
      }
    } catch (err) {
      console.error(err);
      setToast({
        message: "Error fetching shipment details. Please try again.",
        type: "error",
      });
    }
  };

  useEffect(() => {
    if (user?.user_type === "farmer") {
      fetchShipmentDetails();
    }
  }, [purchase_id, user]);

  if (!shipment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-lg animate-pulse">
          Loading shipment details...
        </p>
      </div>
    );
  }

  const {
    name,
    image_url,
    description,
    category,
    customer_name,
    price,
    quantity,
    shelf_life,
    delivery_status,
    delivery_date,
    purchase_date,
    current_location,
    flag,
    subcategory,
    delivery_location,
    delivery_agent_id,
    delivery_agent_name,
    delivery_agent_contact,
  } = shipment;

  const steps = ["accepted", "shipped", "in_transit", "delivered"];
  const currentStepIndex = steps.indexOf(delivery_status);

  // Map category ID to name
  const categoryName =
    categories.find((cat) => cat.category_id === category)?.name || "N/A";

  // Capitalize flag
  const formattedFlag = flag
    ? flag.charAt(0).toUpperCase() + flag.slice(1)
    : "N/A";

  // Format dates
  const formatDate = (dateStr) =>
    dateStr ? new Date(dateStr).toLocaleDateString() : "N/A";

  return (
    <div className="max-w-7xl mx-auto bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-xl p-8 my-8">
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
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
            {name || "N/A"}
          </h2>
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
              <Flag className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Flag: {formattedFlag}
            </div>
          </div>
        </div>
      </div>

      {/* Shipment Section */}
      <div className="border-t border-gray-200 pt-6 space-y-6">
        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          <Truck className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
          Shipment Info
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Delivery Location: {delivery_location || "N/A"}
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Purchase Date: {formatDate(purchase_date)}
          </div>
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Delivery Date: {formatDate(delivery_date)}
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
            Customer Name: {customer_name || "N/A"}
          </div>
          {delivery_agent_id && (
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Delivery Agent Name: {delivery_agent_name || "N/A"}
            </div>
          )}
          {delivery_agent_id && (
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
              Delivery Agent Contact: {delivery_agent_contact || "N/A"}
            </div>
          )}
        </div>

        {/* Shipment Progress Bar */}
        <div className="relative pt-6">
          <div className="relative flex items-center w-full">
            <div className="w-full h-1 bg-gray-200 rounded-full">
              <div
                className="h-full bg-green-500 rounded-full transition-all duration-1000 ease-in-out"
                style={{
                  width: `${((currentStepIndex + 1) / steps.length) * 100}%`,
                }}
              />
            </div>
          </div>
          <div className="absolute top-[-2px] flex justify-between items-center w-full">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center">
                <span
                  className={`text-xs font-medium ${
                    index <= currentStepIndex
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  {step
                    .replace("_", " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                </span>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-1000 ease-in-out ${
                    index <= currentStepIndex
                      ? "bg-green-500 border-green-500"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <span
                    className={`text-xs text-white ${
                      index <= currentStepIndex ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    ✓
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tracking History */}
        {current_location && current_location.length > 0 && (
          <div className="pt-4">
            <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
              Tracking History
            </h4>
            <ul className="space-y-2">
              {current_location.map((loc, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-gray-600"
                >
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-green-500"></div>
                  <span>
                    <span className="font-medium text-gray-800">
                      {loc.status}
                    </span>{" "}
                    → {loc.location}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Feedback */}
      {feedbackSubmitted && (
        <div className="mt-10 border-t border-gray-200 pt-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
            User Feedback
          </h3>
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <User className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
                {customer_name || "N/A"}
              </h4>

              <div className="flex items-center text-yellow-500 gap-1">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400" />
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-700">
              <span className="font-medium">Review:</span> {review || "N/A"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerShipmentDetails;
