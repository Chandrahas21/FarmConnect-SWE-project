import React, { useState, useEffect } from "react";
import { useHomeContext } from "../context/HomeContext";
import { useCartContext } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import { urlBase64ToUint8Array } from "../utils/vapid";
import axios from "axios";

const Home = () => {
  const {
    products,
    loading,
    farmers,
    categories,
    filterAndSearchProducts,
    fetchAvailableProducts,
  } = useHomeContext();
  const { addToCart, toast, closeToast } = useCartContext();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    farmer_id: "",
    farmer_name: "",
    category_id: "",
    subcategory: "",
    min_price: "",
    max_price: "",
    flag: "",
    sort_by: "",
    sort_order: "asc",
    location: "",
  });
  const [selectedFarmers, setSelectedFarmers] = useState([]);
  const [purchasedFarmers, setPurchasedFarmers] = useState([]);
  const [selectedPurchasedFarmer, setSelectedPurchasedFarmer] = useState("");
  const [locations, setLocations] = useState([]);
  const [farmerSearch, setFarmerSearch] = useState("");
  const [purchasedFarmerSearch, setPurchasedFarmerSearch] = useState("");
  const { user } = useAuth();

  const vapidPublicKey =
    "BHZAuvCAeg0S0LSJATdiArH_OKW30w_bkJ8jSIJuMc7in6M5wuo2VyqAprg03A5yqDJpb4AoacXMs2hGW_lom3I=";

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8030/product/locations");
        setLocations(res.data.locations || []);
      } catch (err) {
        console.error(
          "Failed to fetch locations:",
          err.response?.data || err.message
        );
      }
    };

    const fetchSelectedFarmers = async () => {
      try {
        const res = await axios.get(
          "http://127.0.0.1:8030/product/selected-farmers",
          {
            withCredentials: true,
            headers: { "Content-Type": "application/json" },
          }
        );
        setSelectedFarmers(res.data.farmers || []);
      } catch (err) {
        console.error(
          "Failed to fetch selected farmers:",
          err.response?.data || err.message
        );
      }
    };

    const fetchPurchasedFarmers = async () => {
      try {
        const res = await axios.get(
          "http://127.0.0.1:8030/product/purchased-farmers",
          {
            withCredentials: true,
            headers: { "Content-Type": "application/json" },
          }
        );
        setPurchasedFarmers(res.data.farmers || []);
      } catch (err) {
        console.error(
          "Failed to fetch purchased farmers:",
          err.response?.data || err.message
        );
      }
    };

    fetchLocations();
    fetchSelectedFarmers();
    fetchPurchasedFarmers();

    if (!user) {
      console.error("[Push] Auth context is not available.");
      return;
    }

    if (!("serviceWorker" in navigator)) {
      console.error("[Push] Service Worker not supported in this browser.");
      return;
    }

    if (!("PushManager" in window)) {
      console.error("[Push] PushManager not supported in this browser.");
      return;
    }

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        console.log("[Push] Service Worker registered:", reg);

        const convertedKey = urlBase64ToUint8Array(vapidPublicKey);
        console.log("[Push] Converted VAPID key:", convertedKey);

        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedKey,
        });
      })
      .then((subscription) => {
        console.log("[Push] Push subscription successful:", subscription);

        const apiUrl = "http://127.0.0.1:8030";
        return fetch(`${apiUrl}/notification/save-subscription/${user_id}`, {
          method: "POST",
          body: JSON.stringify(subscription),
          headers: {
            "Content-Type": "application/json",
          },
        });
      })
      .then((response) => {
        console.log("[Push] Subscription sent to backend. Response:", response);
        if (!response.ok) {
          console.error("[Push] Backend returned error:", response.statusText);
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log("[Push] Subscription saved:", data.message);
      })
      .catch((err) => {
        console.error("[Push] Error during push setup:", err);
      });
  }, [user]);

  const handleFarmerSearchChange = (e) => {
    setFarmerSearch(e.target.value);
    setFilters({ ...filters, farmer_name: e.target.value });
  };

  const handlePurchasedFarmerSearchChange = (e) => {
    setPurchasedFarmerSearch(e.target.value);
    setSelectedPurchasedFarmer(e.target.value);
  };

  const handleAddFarmer = async (farmer) => {
    if (!selectedFarmers.find((f) => f.farmer_id === farmer.farmer_id)) {
      try {
        await axios.post(
          "http://127.0.0.1:8030/product/selected-farmers",
          {
            farmer_id: farmer.farmer_id,
          },
          {
            withCredentials: true,
            headers: { "Content-Type": "application/json" },
          }
        );
        setSelectedFarmers([...selectedFarmers, farmer]);
      } catch (err) {
        console.error(
          "Failed to add farmer:",
          err.response?.data || err.message
        );
      }
    }
  };

  const handleAddSelectedFarmer = async (farmer) => {
    await handleAddFarmer(farmer);
    setFarmerSearch("");
    setFilters({ ...filters, farmer_id: "", farmer_name: "" });
  };

  const handleAddPurchasedFarmer = async (farmer) => {
    await handleAddFarmer(farmer);
    setPurchasedFarmerSearch("");
    setSelectedPurchasedFarmer("");
  };

  const handleRemoveFarmer = async (farmer_id) => {
    try {
      await axios.delete(
        `http://127.0.0.1:8030/product/selected-farmers/${farmer_id}`,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setSelectedFarmers(
        selectedFarmers.filter((f) => f.farmer_id !== farmer_id)
      );
    } catch (err) {
      console.error(
        "Failed to remove farmer:",
        err.response?.data || err.message
      );
    }
  };

  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    setFilters({
      ...filters,
      category_id: selectedCategory,
      subcategory: "",
    });
  };

  const handleSubcategoryChange = (e) => {
    setFilters({
      ...filters,
      subcategory: e.target.value,
    });
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
    });
  };

  const handleFlagChange = (e) => {
    setFilters({
      ...filters,
      flag: e.target.value,
    });
  };

  const handleSortChange = (e) => {
    setFilters({
      ...filters,
      sort_by: e.target.value,
    });
  };

  const handleSortOrderChange = (e) => {
    setFilters({
      ...filters,
      sort_order: e.target.value,
    });
  };

  const handleLocationChange = (e) => {
    setFilters({
      ...filters,
      location: e.target.value,
      farmer_id: "",
      farmer_name: "",
    });
    setFarmerSearch("");
  };

  const applyFilters = () => {
    const farmerIds = selectedFarmers.map((farmer) => farmer.farmer_id);
    filterAndSearchProducts({ ...filters, farmer_ids: farmerIds }, searchQuery);
  };

  const clearFilters = () => {
    setFilters({
      farmer_id: "",
      farmer_name: "",
      category_id: "",
      subcategory: "",
      min_price: "",
      max_price: "",
      flag: "",
      sort_by: "",
      sort_order: "asc",
      location: "",
    });
    setSearchQuery("");
    setFarmerSearch("");
    setPurchasedFarmerSearch("");
    setSelectedPurchasedFarmer("");
    fetchAvailableProducts();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const farmerIds = selectedFarmers.map((farmer) => farmer.farmer_id);
    filterAndSearchProducts({ ...filters, farmer_ids: farmerIds }, searchQuery);
  };

  const filteredFarmers = farmers.filter(
    (farmer) =>
      (!filters.location || farmer.location === Number(filters.location)) &&
      farmer.name.toLowerCase().includes(farmerSearch.toLowerCase())
  );

  const filteredPurchasedFarmers = purchasedFarmers.filter((farmer) =>
    farmer.name.toLowerCase().includes(purchasedFarmerSearch.toLowerCase())
  );

  return (
    <div className="flex flex-col items-center w-full bg-green-50">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
      <section
        className="w-full h-[450px] bg-cover bg-center rounded-2xl shadow-lg"
        style={{
          backgroundImage: "url('/images/hero-bg.svg')",
        }}
      ></section>
      <section className="w-full px-4 sm:px-8 lg:px-16 py-10 bg-white shadow-lg mt-[-30px] rounded-b-2xl">
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Filter Products
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {user?.user_type === "customer" && (
              <>
                <div className="flex flex-col">
                  <label
                    htmlFor="location"
                    className="text-sm font-medium text-gray-600 mb-1"
                  >
                    Location
                  </label>
                  <select
                    id="location"
                    value={filters.location}
                    onChange={handleLocationChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                  >
                    <option value="">Select Location</option>
                    {locations.map((location) => (
                      <option
                        key={location.location_id}
                        value={location.location_id}
                      >
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col">
                  <label
                    htmlFor="farmer"
                    className="text-sm font-medium text-gray-600 mb-1"
                  >
                    Farmer
                  </label>
                  <div className="relative">
                    <input
                      id="farmer"
                      type="text"
                      value={farmerSearch}
                      onChange={handleFarmerSearchChange}
                      placeholder="Search farmers..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                    />
                    {farmerSearch && filteredFarmers.length > 0 && (
                      <div className="absolute z-10 top-full mt-1 w-full max-h-40 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-lg">
                        {filteredFarmers.map((farmer) => (
                          <div
                            key={farmer.farmer_id}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => handleAddSelectedFarmer(farmer)}
                          >
                            {farmer.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col">
                  <label
                    htmlFor="purchased_farmer"
                    className="text-sm font-medium text-gray-600 mb-1"
                  >
                    Ordered from Farmers
                  </label>
                  <div className="relative">
                    <input
                      id="purchased_farmer"
                      type="text"
                      value={purchasedFarmerSearch}
                      onChange={handlePurchasedFarmerSearchChange}
                      placeholder="Search purchased farmers..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                    />
                    {purchasedFarmerSearch &&
                      filteredPurchasedFarmers.length > 0 && (
                        <div className="absolute z-10 top-full mt-1 w-full max-h-40 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-lg">
                          {filteredPurchasedFarmers.map((farmer) => (
                            <div
                              key={farmer.farmer_id}
                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                              onClick={() => handleAddPurchasedFarmer(farmer)}
                            >
                              {farmer.name}
                            </div>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              </>
            )}
            <div className="flex flex-col">
              <label
                htmlFor="category"
                className="text-sm font-medium text-gray-600 mb-1"
              >
                Category
              </label>
              <select
                id="category"
                value={filters.category_id}
                onChange={handleCategoryChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col">
              <label
                htmlFor="subcategory"
                className="text-sm font-medium text-gray-600 mb-1"
              >
                Subcategory
              </label>
              <select
                id="subcategory"
                value={filters.subcategory}
                onChange={handleSubcategoryChange}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm ${
                  !filters.category_id ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                disabled={!filters.category_id}
              >
                <option value="">Select Subcategory</option>
                {categories
                  .find(
                    (cat) => cat.category_id === Number(filters.category_id)
                  )
                  ?.subcategory?.map((subcat, index) => (
                    <option key={index} value={subcat}>
                      {subcat}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex flex-col">
              <label
                htmlFor="flag"
                className="text-sm font-medium text-gray-600 mb-1"
              >
                Flag
              </label>
              <select
                id="flag"
                value={filters.flag}
                onChange={handleFlagChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
              >
                <option value="">Select Flag</option>
                <option value="general">General</option>
                <option value="bulk">Bulk</option>
                <option value="ngo">NGO</option>
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-600 mb-1">
                Price Range
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  name="min_price"
                  value={filters.min_price}
                  onChange={handlePriceChange}
                  placeholder="Min Price"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                />
                <input
                  type="number"
                  name="max_price"
                  value={filters.max_price}
                  onChange={handlePriceChange}
                  placeholder="Max Price"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                />
              </div>
            </div>
            <div className="flex flex-col">
              <label
                htmlFor="sort_by"
                className="text-sm font-medium text-gray-600 mb-1"
              >
                Sort By
              </label>
              <select
                id="sort_by"
                value={filters.sort_by}
                onChange={handleSortChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
              >
                <option value="">Select Sort Option</option>
                <option value="created_at">Time Created</option>
                <option value="price">Price</option>
                <option value="shelf_life">Shelf Life</option>
              </select>
            </div>
            <div className="flex flex-col">
              <label
                htmlFor="sort_order"
                className="text-sm font-medium text-gray-600 mb-1"
              >
                Sort Order
              </label>
              <select
                id="sort_order"
                value={filters.sort_order}
                onChange={handleSortOrderChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
          </div>
          <div className="w-full px-4 py-3 bg-gray-100 shadow-md my-8">
            <h3 className="text-md font-semibold text-gray-800 mb-2">
              Selected Farmers
            </h3>
            {selectedFarmers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedFarmers.map((farmer) => (
                  <div
                    key={farmer.farmer_id}
                    className="flex items-center bg-green-100 px-3 py-1 rounded-full"
                  >
                    <span className="text-sm text-gray-800">{farmer.name}</span>
                    <button
                      onClick={() => handleRemoveFarmer(farmer.farmer_id)}
                      className="ml-2 text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No farmers selected. Please select farmers to filter products.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 hover:scale-105 transition-transform font-semibold shadow-md"
            >
              Clear Filters
            </button>
            <button
              onClick={applyFilters}
              className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 hover:scale-105 transition-transform font-semibold shadow-md"
            >
              Apply Filters
            </button>
          </div>
        </div>
        <form onSubmit={handleSearch} className="flex justify-center mb-8">
          <div className="relative w-full max-w-2xl">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, categories, or subcategories..."
              className="w-full pl-12 pr-28 py-3 rounded-full border border-gray-300 shadow-md focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded-full shadow-md transition duration-300 hover:scale-110"
            >
              Search
            </button>
          </div>
        </form>
        {loading ? (
          <p className="text-center text-gray-600">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-500">
            No products available at the moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {products.map((product) => (
              <div
                key={product.product_id}
                className="transition-transform transform hover:-translate-y-1 hover:shadow-xl"
              >
                <ProductCard
                  product={product}
                  onAddToCart={() => addToCart(product)}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
