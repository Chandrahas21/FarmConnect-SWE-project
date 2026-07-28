import React, { useState, useEffect } from "react";
import axios from "axios";

const EditProfile = ({ user, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ ...user });
  const [locations, setLocations] = useState([]);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [phoneValid, setPhoneValid] = useState(true);
  const [emailFocused, setEmailFocused] = useState(false);
  const [emailValid, setEmailValid] = useState(true);

  // Fetch locations
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8030/product/locations");
        setLocations(res.data.locations || []);
      } catch (err) {
        console.error("Failed to fetch locations:", err);
        alert("Failed to load locations");
      }
    };
    fetchLocations();
  }, []);

  // Validate email when it changes
  useEffect(() => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    setEmailValid(emailRegex.test(formData.email));
  }, [formData.email]);

  // Validate phone when it changes
  useEffect(() => {
    const phoneRegex = /^[6-9][0-9]{9}$/;
    setPhoneValid(phoneRegex.test(formData.phone));
  }, [formData.phone]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate email
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formData.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    // Validate phone
    const phoneRegex = /^[6-9][0-9]{9}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    // Validate location for farmers
    if (formData.type === "farmer" && !formData.location) {
      alert("Please select a location.");
      return;
    }

    onSubmit(formData);
    onClose();
  };

  // Custom rendering for fields with validation
  const renderField = (field) => {
    switch (field) {
      case "email":
        return (
          <div key={field} className="flex flex-col">
            <label
              htmlFor={field}
              className="mb-1 text-sm font-medium text-gray-700 capitalize"
            >
              {field}
            </label>
            <input
              id={field}
              name={field}
              type="email"
              value={formData[field] || ""}
              onChange={handleChange}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => {
                if (emailValid) {
                  setEmailFocused(false);
                }
              }}
              className={`w-full px-3 py-2 border ${
                !emailValid ? "border-gray-400" : "border-gray-300"
              } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base`}
              required
            />
            {emailFocused && !emailValid && (
              <p className="mt-2 text-sm text-gray-600">
                Please enter a valid email address.
              </p>
            )}
          </div>
        );

      case "phone":
        return (
          <div key={field} className="flex flex-col">
            <label
              htmlFor={field}
              className="mb-1 text-sm font-medium text-gray-700 capitalize"
            >
              {field}
            </label>
            <input
              id={field}
              name={field}
              type="tel"
              value={formData[field] || ""}
              onChange={handleChange}
              onFocus={() => setPhoneFocused(true)}
              onBlur={() => {
                if (phoneValid) {
                  setPhoneFocused(false);
                }
              }}
              className={`w-full px-3 py-2 border ${
                !phoneValid && formData.phone
                  ? "border-gray-500"
                  : "border-gray-300"
              } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base`}
            />
            {phoneFocused && !phoneValid && formData.phone && (
              <p className="mt-2 text-sm text-gray-600">
                Please enter a valid 10-digit phone number.
              </p>
            )}
          </div>
        );

      case "address":
        return (
          <div key={field} className="flex flex-col">
            <label
              htmlFor={field}
              className="mb-1 text-sm font-medium text-gray-700 capitalize"
            >
              Location
            </label>
            <select
              id={field}
              name={field}
              value={formData[field] || ""}
              onChange={handleChange}
              required={formData.type === "farmer"}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base bg-white text-gray-700"
            >
              <option value="">Select Location</option>
              {locations.map((location) => (
                <option key={location.location_id} value={location.location_id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>
        );

      default:
        return (
          <div key={field} className="flex flex-col">
            <label
              htmlFor={field}
              className="mb-1 text-sm font-medium text-gray-700 capitalize"
            >
              {field}
            </label>
            <input
              id={field}
              name={field}
              value={formData[field] || ""}
              onChange={handleChange}
              className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                field === "name" ? "cursor-not-allowed bg-gray-100" : ""
              }`}
              required={field === "name"}
              readOnly={field === "name"}
            />
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md space-y-4 w-full max-w-md"
      >
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
          Edit Profile
        </h2>

        {["name", "email", "phone", "address"].map((field) =>
          renderField(field)
        )}

        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm sm:text-base"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
            disabled={
              !emailValid ||
              (formData.phone && !phoneValid) ||
              (formData.type === "farmer" && !formData.location)
            }
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
