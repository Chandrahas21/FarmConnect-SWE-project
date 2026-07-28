import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import { useCartContext } from "../context/CartContext";
import { User, MapPin, Mail, Phone } from "lucide-react";

const FarmersByLocation = () => {
  const [locationQuery, setLocationQuery] = useState("");
  const [farmers, setFarmers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const { toast, closeToast } = useCartContext();
  const navigate = useNavigate();

  // Fetch all locations on component mount
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8030/product/locations");
        setLocations(res.data.locations || []);
      } catch (err) {
        setError("Failed to fetch locations");
        console.error("Error fetching locations:", err);
      }
    };
    fetchLocations();
  }, []);

  // Handle search for farmers by location
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!locationQuery) {
      setError("Please select a location");
      setFarmers([]);
      setSearched(true);
      return;
    }

    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      // Fetch farmers and filter by location
      const res = await axios.get("http://127.0.0.1:8030/product/farmers");
      const allFarmers = res.data.farmers || [];
      const filteredFarmers = allFarmers.filter(
        (farmer) => farmer.location === Number(locationQuery)
      );
      const locationName = locations.find(
        (location) => location.location_id === Number(locationQuery)
      )?.name;
      filteredFarmers.forEach((farmer) => {
        farmer.location = locationName;
      });
      setFarmers(filteredFarmers);
    } catch (err) {
      setError("Failed to fetch farmers");
      console.error("Error fetching farmers:", err);
      setFarmers([]);
    } finally {
      setLoading(false);
    }
  };

  // Trigger search automatically when location changes
  useEffect(() => {
    if (locationQuery) {
      handleSearch();
    }
  }, [locationQuery]);

  return (
    <div className="flex flex-col items-center w-full bg-green-50">
      {/* Toast Notification */}
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}

      {/* Hero Section */}
      <section
        className="w-full h-[450px] bg-cover bg-center rounded-2xl shadow-lg"
        style={{
          backgroundImage: "url('/images/hero-bg.svg')",
        }}
      ></section>

      {/* Search Section */}
      <section className="w-full px-4 sm:px-8 lg:px-16 py-10 bg-white shadow-lg mt-[-30px] rounded-b-2xl">
        <div className="flex flex-col items-center justify-center h-full text-center mb-10">
          <h1 className="text-4xl font-bold drop-shadow-lg">
            Find Farmers by Location
          </h1>
          <p className="text-lg mt-2 drop-shadow-md">
            Discover local farmers in your desired area
          </p>
        </div>
        <form onSubmit={handleSearch} className="flex justify-center mb-8">
          <div className="relative w-full max-w-2xl">
            {/* Search Icon */}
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
            {/* Location Select */}
            <select
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="w-full pl-12 pr-28 py-3 rounded-full border border-gray-300 shadow-md focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            >
              <option value="">Select a location...</option>
              {locations.map((location) => (
                <option key={location.location_id} value={location.location_id}>
                  {location.name}
                </option>
              ))}
            </select>
            {/* Search Button */}
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded-full shadow-md transition duration-300 hover:scale-110"
            >
              Search
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && searched && (
          <p className="text-center text-red-500 mb-4">{error}</p>
        )}

        {/* Farmers List */}
        {loading ? (
          <p className="text-center text-gray-600">Loading farmers...</p>
        ) : searched && farmers.length === 0 && locationQuery ? (
          <p className="text-center text-gray-500">
            No farmers found in this location.
          </p>
        ) : (
          farmers.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {farmers.map((farmer) => (
                <div
                  key={farmer.farmer_id}
                  className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col gap-2">
                    <p className="flex items-center gap-2">
                      <User className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
                      <span className="text-lg font-semibold text-gray-800">
                        {farmer.name}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
                      Location: {farmer.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
                      Email: {farmer.email || "N/A"}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-green-600 hover:scale-110 transition-transform" />
                      Phone: {farmer.phone || "N/A"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
};

export default FarmersByLocation;
