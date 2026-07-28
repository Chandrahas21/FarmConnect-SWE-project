import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useUserContext } from "../context/UserContext";
import { useFarmerContext } from "../context/FarmerContext";
import { useNavigate } from "react-router-dom";
import { Edit, Trash2, Package, Tag, Clock, DollarSign } from "lucide-react";
import OrderHistory from "../components/OrderHistory";
import EditProfile from "../components/EditProfile";
import ChangePassword from "../components/ChangePassword";
import Toast from "../components/Toast";

const Profile = () => {
  const { user, loading: authLoading, error: authError } = useAuth();
  const navigate = useNavigate();
  const {
    shipments: customerShipments,
    requirements,
    categories,
    fetchShipments: fetchCustomerShipments,
    fetchRequirements,
    fetchCategories,
    addRequirement,
    editRequirement,
    deleteRequirement,
    handleProfileUpdate,
    toast,
    setToast,
    error: userError,
  } = useUserContext();

  const {
    shipments: farmerShipments,
    verifiedProducts,
    unverifiedProducts,
    rejectedProducts,
    soldProducts,
    expiredProducts,
    fetchShipments: fetchFarmerShipments,
    fetchVerifiedProducts,
    fetchUnverifiedProducts,
    fetchRejectedProducts,
    fetchSoldProducts,
    fetchExpiredProducts,
  } = useFarmerContext();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showRequirementModal, setShowRequirementModal] = useState(false);
  const [showEditRequirementModal, setShowEditRequirementModal] =
    useState(false);

  const [editRequirementData, setEditRequirementData] = useState({
    requirement_id: null,
    product_name: "",
    category_name: "",
    subcategory: "",
  });

  const [formData, setFormData] = useState({
    product_name: "",
    category_id: "",
    subcategory: "",
  });

  useEffect(() => {
    if (user?.user_type === "customer") {
      fetchCustomerShipments();
      fetchRequirements();
      fetchCategories();
    } else if (user?.user_type === "farmer") {
      fetchFarmerShipments();
      fetchVerifiedProducts();
      fetchUnverifiedProducts();
      fetchRejectedProducts();
      fetchSoldProducts();
      fetchExpiredProducts();
    }
  }, [user]);

  const handleRequirementSubmit = async (e) => {
    e.preventDefault();
    try {
      await addRequirement(formData);
      setShowRequirementModal(false);
      setFormData({ product_name: "", category_id: "", subcategory: "" });
    } catch (error) {
      // Error handled by UserContext
    }
  };

  const handleEditRequirementSubmit = async (e) => {
    e.preventDefault();
    try {
      await editRequirement(
        editRequirementData.requirement_id,
        editRequirementData.product_name
      );
      setShowEditRequirementModal(false);
      setEditRequirementData({
        requirement_id: null,
        product_name: "",
        category_name: "",
        subcategory: "",
      });
    } catch (error) {
      // Error handled by UserContext
    }
  };

  const handleDeleteRequirement = async (requirementId) => {
    if (window.confirm("Are you sure you want to delete this requirement?")) {
      try {
        await deleteRequirement(requirementId);
      } catch (error) {
        // Error handled by UserContext
      }
    }
  };


  const openEditRequirementModal = (req) => {
    setEditRequirementData({
      requirement_id: req.requirement_id,
      product_name: req.product_name,
      category_name: req.category_name,
      subcategory: req.subcategory,
    });
    setShowEditRequirementModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "category_id" ? { subcategory: "" } : {}),
    }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditRequirementData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const closeToast = () => setToast({ message: "", type: "" });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Please log in to view your profile
          </h2>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // if (authLoading) {
  //   return <p className="text-center text-gray-600 py-10">Loading...</p>;
  // }

  // if (authError || userError) {
  //   return (
  //     <p className="text-center text-red-500 py-10">{authError || userError}</p>
  //   );
  // }

  return (
    <div className="p-6">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
      <div className="mx-auto">
        <div className="grid grid-cols-1 gap-6">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Profile</h2>
            <div className="w-24 h-24 rounded-full bg-green-600 text-white flex items-center justify-center text-4xl font-bold mb-4">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {user.name}
            </h3>
            <p className="text-sm text-gray-500 mb-6 capitalize">
              {user.user_type}
            </p>
            <div className="w-full flex justify-between items-start mt-6">
              <div className="text-left space-y-4 text-gray-700">
                <p>
                  <span className="font-medium">Email:</span> {user.email}
                </p>
                <p>
                  <span className="font-medium">Phone:</span> {user.phone || "Not provided"}
                </p>
                <p>
                  <span className="font-medium">Address:</span> {user.address || "Not provided"}
                </p>
              </div>
              <div className="flex space-x-3 mt-16">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="py-2 px-3 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => setShowChangePasswordModal(true)}
                  className="py-2 px-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>
          {/* Customer Content */}
          {user.user_type === "customer" && (
            <div className="space-y-6">
              {/* Customer Requirements */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">Your Requirements</h2>
                  {user.user_type === "customer" && (
                    <button
                      onClick={() => setShowRequirementModal(true)}
                      className="py-2 px-4 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    >
                      Add Requirement
                    </button>
                  )}
                </div>
                {requirements.length === 0 ? (
                  <p className="text-gray-600">No requirements added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {requirements.map((req) => (
                      <div
                        key={req.requirement_id}
                        className="relative bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
                      >
                        <div className="flex flex-col space-y-3">
                          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Package className="w-5 h-5 text-green-600 hover:scale-110 transition-transform" />
                            {req.product_name}
                          </h3>
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <Tag className="w-4 h-4 text-green-600" />
                            Category: {req.category_name || "N/A"}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <Tag className="w-4 h-4 text-green-600" />
                            Subcategory: {req.subcategory || "N/A"}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-green-600" />
                            Added: {new Date(req.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={() => openEditRequirementModal(req)}
                          className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 shadow-md transition-transform hover:scale-105"
                          title="Edit Requirement"
                          aria-label={`Edit requirement ${req.product_name}`}
                        >
                          <Edit size={18} className="text-gray-800" />
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteRequirement(req.requirement_id)
                          }
                          className="absolute bottom-4 right-4 flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 shadow-md transition-transform hover:scale-105"
                          title="Delete Requirement"
                          aria-label={`Delete requirement ${req.product_name}`}
                        >
                          <Trash2 size={18} className="text-gray-800" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {/* Customer Order History */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  Order History
                </h2>
                {customerShipments.length === 0 ? (
                  <p className="text-gray-600">No orders found.</p>
                ) : (
                  <OrderHistory shipments={customerShipments} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Modals */}
      {showEditModal && (
        <EditProfile
          user={user}
          onClose={() => setShowEditModal(false)}
          onSubmit={handleProfileUpdate}
        />
      )}
      {showChangePasswordModal && (
        <ChangePassword
          onClose={() => setShowChangePasswordModal(false)}
          setToast={setToast}
        />
      )}
      {showRequirementModal && user.user_type === "customer" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Add Product Requirement
            </h2>
            <form onSubmit={handleRequirementSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <input
                  type="text"
                  name="product_name"
                  value={formData.product_name}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                >
                  <option value="">Select Category</option>
                  {(categories || []).map((cat) => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Subcategory
                </label>
                <select
                  name="subcategory"
                  value={formData.subcategory}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                  disabled={!formData.category_id}
                >
                  <option value="">Select Subcategory</option>
                  {formData.category_id &&
                    categories
                      ?.find(
                        (cat) =>
                          cat.category_id === parseInt(formData.category_id)
                      )
                      ?.subcategories.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowRequirementModal(false)}
                  className="py-2 px-4 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showEditRequirementModal && user.user_type === "customer" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Edit Product Requirement
            </h2>
            <form onSubmit={handleEditRequirementSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <input
                  type="text"
                  name="product_name"
                  value={editRequirementData.product_name}
                  onChange={handleEditInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <input
                  type="text"
                  value={editRequirementData.category_name || "N/A"}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2 bg-gray-100 text-gray-500"
                  disabled
                  aria-disabled="true"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Subcategory
                </label>
                <input
                  type="text"
                  value={editRequirementData.subcategory || "N/A"}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2 bg-gray-100 text-gray-500"
                  disabled
                  aria-disabled="true"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowEditRequirementModal(false)}
                  className="py-2 px-4 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
