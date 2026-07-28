import React, { useState, useEffect } from "react";
import { useFarmerContext } from "../context/FarmerContext";
import { Package } from "lucide-react";

const AddProduct = ({ farmerId, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    quantity: "10",
    price: "20",
    flag: "general",
    category: "",
    subcategory: "",
  });

  const { categories, fetchCategories } = useFarmerContext();

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    setFormData((prevState) => ({
      ...prevState,
      category: selectedCategory,
      subcategory: "", // Reset subcategory when category changes
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-60 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300 w-full sm:max-w-lg"
      >
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3 mb-6">
          <Package className="w-6 h-6 text-green-600 hover:scale-110 transition-transform" />
          Add Product
        </h2>

        {["name", "description", "quantity", "price"].map((field) => (
          <div key={field} className="flex flex-col gap-1 mb-2">
            <label
              htmlFor={field}
              className="text-sm font-medium text-gray-600 capitalize"
            >
              {field}
            </label>
            <input
              id={field}
              type={
                field === "quantity" || field === "price" ? "number" : "text"
              }
              name={field}
              value={formData[field]}
              onChange={handleChange}
              placeholder={`Enter ${field}`}
              className="w-full px-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-green-500 shadow-sm text-sm text-gray-600 placeholder-gray-400"
              required
            />
          </div>
        ))}

        <div className="flex flex-col gap-1 mb-2">
          <label htmlFor="flag" className="text-sm font-medium text-gray-600">
            Flag
          </label>
          <select
            id="flag"
            name="flag"
            value={formData.flag}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-green-500 shadow-sm text-sm text-gray-600"
            required
          >
            <option value="">Select Flag</option>
            <option value="general">General</option>
            <option value="bulk">Bulk</option>
            <option value="ngo">NGO</option>
          </select>
        </div>

        {/* Category Selection */}
        <div className="flex flex-col gap-1 mb-2">
          <label
            htmlFor="category"
            className="text-sm font-medium text-gray-600"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleCategoryChange}
            className="w-full px-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-green-500 shadow-sm text-sm text-gray-600"
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.category_id} value={cat.category_id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subcategory Selection */}
        <div className="flex flex-col gap-1 mb-2">
          <label
            htmlFor="subcategory"
            className="text-sm font-medium text-gray-600"
          >
            Subcategory
          </label>
          <select
            id="subcategory"
            name="subcategory"
            value={formData.subcategory}
            onChange={handleChange}
            className={`w-full px-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-green-500 shadow-sm text-sm text-gray-600 ${
              !formData.category ? "bg-gray-100 cursor-not-allowed" : ""
            }`}
            disabled={!formData.category}
          >
            <option value="">Select Subcategory</option>
            {categories
              .find((cat) => cat.category_id === Number(formData.category))
              ?.subcategory?.map((subcat, index) => (
                <option key={index} value={subcat}>
                  {subcat}
                </option>
              ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 hover:scale-105 transition-transform font-semibold shadow-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 hover:scale-105 transition-transform font-semibold shadow-md"
          >
            Add
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
