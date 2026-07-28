import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useFarmerContext } from "../context/FarmerContext";
import AddProduct from "../components/AddProduct";
import EditProduct from "../components/EditProduct";
import { useNavigate } from "react-router-dom";
import {
  Edit,
  Trash2,
  Package,
  DollarSign,
  Clock,
  Tag,
  Truck,
  UserCheck,
  MapPin,
  X,
  ChevronRight,
  PlusCircle,
} from "lucide-react";
import Toast from "../components/Toast";

// Popup Component for displaying section content
const SectionPopup = ({ title, items, renderItem, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={24} className="text-gray-500" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-grow">
          {items.length === 0 ? (
            <p className="text-center text-gray-500 text-lg italic">
              No items found.
            </p>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {items.map(renderItem)}
            </ul>
          )}
        </div>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full py-3 bg-gray-100 text-gray-800 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal for re-adding sold products
const ReAddProductModal = ({ product, onSubmit, onClose }) => {
  const [quantity, setQuantity] = useState(product.quantity || 1);
  const [flag, setFlag] = useState(product.flag || "general");

  const handleSubmit = () => {
    onSubmit({
      product_id: product.product_id,
      quantity: parseInt(quantity),
      flag,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 transition-opacity duration-300">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-200 transform transition-all duration-300 scale-100 hover:scale-[1.02]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-gray-800 flex items-center gap-3">
            <Package className="w-6 h-6 text-green-600" />
            Re-Add Product: {product.name}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="block w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-colors duration-200"
              placeholder="Enter quantity"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Flag
            </label>
            <select
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
              className="block w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-colors duration-200"
            >
              <option value="general">General</option>
              <option value="bulk">Bulk</option>
              <option value="ngo">NGO</option>
            </select>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <Package className="w-4 h-4 text-green-600" />
              Current Quantity: {product.quantity}
            </p>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              Price: ₹{product.price.toFixed(2)}
            </p>
            {product.shelf_life && (
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Clock className="w-4 h-4 text-green-600" />
                Shelf Life: {product.shelf_life} days
              </p>
            )}
            {product.expiry_date && (
              <p className="text-sm text-red-500 flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-500" />
                Expired on: {product.expiry_date}
              </p>
            )}
          </div>
        </div>
        <div className="mt-8 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md font-semibold hover:bg-gray-300 shadow-md transition-transform hover:scale-105 duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-green-500 text-white rounded-md font-semibold hover:bg-green-600 shadow-md transition-transform hover:scale-105 duration-200"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

const SectionCard = ({
  title,
  count,
  icon,
  onClick,
  bgColor = "bg-green-50",
}) => (
  <div
    onClick={onClick}
    className={`${bgColor} p-8 rounded-2xl shadow-lg border border-gray-200 hover:shadow-2xl transition-transform duration-300 cursor-pointer hover:scale-105`}
    style={{ minHeight: "180px" }}
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-6">
        <div className="p-4 bg-white rounded-full shadow-md">{icon}</div>
        <div>
          <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
          <p className="text-lg text-gray-600">{count} items</p>
        </div>
      </div>
      <ChevronRight className="text-gray-400" size={28} />
    </div>
  </div>
);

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

const statusBadgeColor = (status) => {
  switch (status) {
    case "delivered":
      return "bg-green-600 text-white";
    case "in_transit":
      return "bg-yellow-500 text-white";
    default:
      return "bg-blue-500 text-white";
  }
};

const Farmer = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    loading,
    toast,
    closeToast,
    unverifiedProducts,
    verifiedProducts,
    rejectedProducts,
    soldProducts,
    expiredProducts,
    orderRequests,
    shipments,
    fetchUnverifiedProducts,
    fetchRejectedProducts,
    fetchVerifiedProducts,
    fetchSoldProducts,
    fetchExpiredProducts,
    handleSendForVerification,
    handleSendExpiredForVerification,
    handleSendRejectedForVerification,
    handleAddProduct,
    handleEditProduct,
    handleDeleteProduct,
    fetchOrderRequests,
    handleAcceptOrder,
    fetchShipments,
    handleReAddSoldProduct,
  } = useFarmerContext();

  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [activePopup, setActivePopup] = useState(null);
  const [reAddProduct, setReAddProduct] = useState(null);

  useEffect(() => {
    if (user && user.user_type !== "farmer") {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user?.user_type === "farmer") {
      fetchUnverifiedProducts();
      fetchRejectedProducts();
      fetchSoldProducts();
      fetchExpiredProducts();
      fetchVerifiedProducts();
      fetchOrderRequests();
      fetchShipments();
    }
  }, [user]);

  const openEditModal = (product) => {
    setEditProduct(product);
    setShowModal(true);
  };

  const openReAddModal = (product) => {
    setReAddProduct(product);
  };

  const closeReAddModal = () => {
    setReAddProduct(null);
  };

  const handleVerificationClick = (productId, handler, event) => {
    event.stopPropagation();
    handler(productId);
  };

  const renderProduct = (p, actions = []) => (
    <div
      key={p.product_id}
      className="relative bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          openEditModal(p);
        }}
        className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 shadow-md transition-transform hover:scale-105"
        title="Edit"
      >
        <Edit size={18} className="text-gray-800" />
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          handleDeleteProduct(p.product_id);
        }}
        className="absolute bottom-4 right-4 flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 shadow-md transition-transform hover:scale-105"
        title="Delete"
      >
        <Trash2 size={18} className="text-gray-800" />
      </button>

      <div className="flex flex-col">
        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
            {p.name}
          </h3>
          <p className="text-sm text-gray-600">{p.description}</p>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            <Package className="w-4 h-4 text-green-600" />
            Quantity: {p.quantity}
          </p>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            Price: ₹{p.price.toFixed(2)}
          </p>
          <div className="flex items-center justify-between">
            <span
              className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${badgeColor(
                p.flag
              )}`}
            >
              {p.flag}
            </span>
          </div>
          {p.shelf_life && (
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <Clock className="w-4 h-4 text-green-600" />
              Shelf Life: {p.shelf_life} days
            </p>
          )}
          {p.expiry_date && (
            <p className="text-sm text-red-500 flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500" />
              Expired on: {p.expiry_date}
            </p>
          )}
          {p.customer_id && (
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-green-600" />
              Sold to: <strong>{p.customer_id}</strong>
            </p>
          )}
          {p.delivery_status && (
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <span className="font-medium">Status:</span>
              <span
                className={`px-3 py-2 rounded-lg text-white text-xs font-medium ${statusBadgeColor(
                  p.delivery_status
                )}`}
              >
                {p.delivery_status}
              </span>
            </p>
          )}
          {p.rejection_reason && (
            <p className="text-sm text-red-500 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-500" />
              <span className="font-medium">Rejection Reason:</span>
              {p.rejection_reason}
            </p>
          )}
        </div>
        <div className="mt-4 space-y-2">
          {actions.includes("verify") && (
            <button
              onClick={(e) =>
                handleVerificationClick(
                  p.product_id,
                  handleSendForVerification,
                  e
                )
              }
              className="w-full text-sm px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
            >
              Send for Verification
            </button>
          )}
          {actions.includes("verifySold") && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openReAddModal(p);
                }}
                className="w-full text-sm px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-transform hover:scale-105 font-semibold shadow-md flex items-center justify-center gap-2"
              >
                <PlusCircle size={16} />
                Add Product Again
              </button>
            </>
          )}
          {actions.includes("verifyRejected") && (
            <button
              onClick={(e) =>
                handleVerificationClick(
                  p.product_id,
                  handleSendRejectedForVerification,
                  e
                )
              }
              className="w-full text-sm px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-transform hover:scale-105 font-semibold shadow-md"
            >
              Resend for Verification
            </button>
          )}
          {actions.includes("verifyExpired") && (
            <button
              onClick={(e) =>
                handleVerificationClick(
                  p.product_id,
                  handleSendExpiredForVerification,
                  e
                )
              }
              className="w-full text-sm px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
            >
              Send for Verification
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full pb-12">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}

      <h1 className="text-4xl font-extrabold text-center text-green-700 mb-12 tracking-tight">
        Farmer Dashboard
      </h1>

      {loading ? (
        <p className="text-center text-gray-500 text-lg animate-pulse">
          Loading...
        </p>
      ) : (
        <>
          <div className="mb-12 flex justify-center">
            <button
              onClick={() => {
                setEditProduct(null);
                setShowModal(true);
              }}
              className="px-6 py-3 bg-green-500 text-white text-lg font-semibold rounded-md hover:bg-green-600 shadow-md transition-transform hover:scale-105"
            >
              + Add New Product
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <SectionCard
              title="Added Products"
              count={unverifiedProducts.length}
              icon={<Package size={32} className="text-green-600" />}
              onClick={() => setActivePopup("unverifiedProducts")}
              bgColor="bg-gradient-to-r from-cyan-100 to-cyan-300"
            />

            <SectionCard
              title="Order Requests"
              count={orderRequests.length}
              icon={<Tag size={32} className="text-blue-600" />}
              onClick={() => setActivePopup("orderRequests")}
              bgColor="bg-gradient-to-r from-blue-100 to-blue-300"
            />

            <SectionCard
              title="Rejected Products"
              count={rejectedProducts.length}
              icon={<Trash2 size={32} className="text-red-600" />}
              onClick={() => setActivePopup("rejectedProducts")}
              bgColor="bg-gradient-to-r from-red-100 to-red-300"
            />

            <SectionCard
              title="Shipping Products"
              count={shipments.length}
              icon={<Truck size={32} className="text-yellow-600" />}
              onClick={() => setActivePopup("shipments")}
              bgColor="bg-gradient-to-r from-yellow-100 to-yellow-300"
            />

            <SectionCard
              title="Verified Products"
              count={verifiedProducts.length}
              icon={<UserCheck size={32} className="text-green-600" />}
              onClick={() => setActivePopup("verifiedProducts")}
              bgColor="bg-gradient-to-r from-green-100 to-green-300"
            />

            <SectionCard
              title="Expired Products"
              count={expiredProducts.length}
              icon={<Clock size={32} className="text-orange-600" />}
              onClick={() => setActivePopup("expiredProducts")}
              bgColor="bg-gradient-to-r from-orange-100 to-orange-300"
            />

            <SectionCard
              title="Sold Out Products"
              count={soldProducts.length}
              icon={<DollarSign size={32} className="text-indigo-600" />}
              onClick={() => setActivePopup("soldProducts")}
              bgColor="bg-gradient-to-r from-indigo-100 to-indigo-300"
            />
          </div>

          {activePopup === "unverifiedProducts" && (
            <SectionPopup
              title="My Added Products"
              items={unverifiedProducts}
              renderItem={(p) => renderProduct(p, ["verify"])}
              onClose={() => setActivePopup(null)}
            />
          )}

          {activePopup === "orderRequests" && (
            <SectionPopup
              title="Order Requests"
              items={orderRequests}
              renderItem={(order) => (
                <li
                  key={order.purchase_id}
                  className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
                >
                  <div className="flex flex-col gap-8">
                    <div className="space-y-3">
                      <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                        <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
                        {order.product_name}
                      </h3>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Tag className="w-4 h-4 text-green-600" />
                        Order ID: {order.purchase_id}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Package className="w-4 h-4 text-green-600" />
                        Quantity: {order.quantity}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="font-medium">Status:</span>
                        <span
                          className={`px-3 py-2 rounded-lg text-white text-xs font-medium ${statusBadgeColor(
                            order.delivery_status
                          )}`}
                        >
                          {order.delivery_status}
                        </span>
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-green-600" />
                        Customer Name: <strong>{order.customer_name}</strong>
                      </p>
                    </div>
                    <div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAcceptOrder(order.purchase_id);
                        }}
                        className="text-sm px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
                      >
                        Accept Order
                      </button>
                    </div>
                  </div>
                </li>
              )}
              onClose={() => setActivePopup(null)}
            />
          )}

          {activePopup === "rejectedProducts" && (
            <SectionPopup
              title="Rejected Products"
              items={rejectedProducts}
              renderItem={(p) => renderProduct(p, ["verifyRejected"])}
              onClose={() => setActivePopup(null)}
            />
          )}

          {activePopup === "shipments" && (
            <SectionPopup
              title="Shipping Products"
              items={shipments}
              renderItem={(shipment) => (
                <li
                  key={shipment.purchase_id}
                  className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
                >
                  <div className="flex flex-col gap-8">
                    <div className="space-y-3">
                      <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                        <Truck className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
                        {shipment.product_name}
                      </h3>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Tag className="w-4 h-4 text-green-600" />
                        Shipment ID: {shipment.purchase_id}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Tag className="w-4 h-4 text-green-600" />
                        Farmer ID: {shipment.farmer_id || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-green-600" />
                        Customer Name: {shipment.customer_name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Package className="w-4 h-4 text-green-600" />
                        Quantity: {shipment.quantity}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="font-medium">Status:</span>
                        <span
                          className={`px-3 py-2 rounded-lg text-white text-xs font-medium ${statusBadgeColor(
                            shipment.delivery_status
                          )}`}
                        >
                          {shipment.delivery_status}
                        </span>
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-green-600" />
                        Delivery Agent ID:{" "}
                        {shipment.delivery_agent_name
                          ? shipment.delivery_agent_name
                          : "Not Assigned"}
                      </p>
                    </div>
                    <div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(
                            `/farmer/shipment/${shipment.purchase_id}/${shipment.customer_id}`
                          );
                        }}
                        className="text-sm px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-transform hover:scale-105 font-semibold shadow-md"
                      >
                        Track Shipment
                      </button>
                    </div>
                  </div>
                </li>
              )}
              onClose={() => setActivePopup(null)}
            />
          )}

          {activePopup === "verifiedProducts" && (
            <SectionPopup
              title="Verified Products"
              items={verifiedProducts}
              renderItem={(p) => renderProduct(p)}
              onClose={() => setActivePopup(null)}
            />
          )}

          {activePopup === "expiredProducts" && (
            <SectionPopup
              title="Expired Products"
              items={expiredProducts}
              renderItem={(p) => renderProduct(p, ["verifyExpired"])}
              onClose={() => setActivePopup(null)}
            />
          )}

          {activePopup === "soldProducts" && (
            <SectionPopup
              title="Sold Out Products"
              items={soldProducts}
              renderItem={(p) => renderProduct(p, ["verifySold"])}
              onClose={() => setActivePopup(null)}
            />
          )}
        </>
      )}

      {showModal && !editProduct && (
        <AddProduct
          farmerId={user.id}
          onSubmit={handleAddProduct}
          onClose={() => setShowModal(false)}
        />
      )}

      {showModal && editProduct && (
        <EditProduct
          product={editProduct}
          onSubmit={handleEditProduct}
          onClose={() => {
            setShowModal(false);
            setEditProduct(null);
          }}
        />
      )}

      {reAddProduct && (
        <ReAddProductModal
          product={reAddProduct}
          onSubmit={handleReAddSoldProduct}
          onClose={closeReAddModal}
        />
      )}

      <style jsx>{`
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
          background: #e5e7eb;
          border-radius: 10px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #10b981;
          border-radius: 10px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #059669;
        }
      `}</style>
    </div>
  );
};

export default Farmer;