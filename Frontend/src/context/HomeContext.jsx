import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const HomeContext = createContext();

export const useHomeContext = () => useContext(HomeContext);

export const HomeProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [productDetails, setProductDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [farmers, setFarmers] = useState([]);
  const [categories, setCategories] = useState([]);

  // Fetch all farmers
  const fetchFarmers = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/product/farmers");
      setFarmers(res.data.farmers || []);
    } catch (err) {
      console.error("Failed to fetch farmers:", err);
    }
  };

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/product/categories");
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  // Fetch all available products
  const fetchAvailableProducts = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/product/all_products");
      setProducts(res.data.products || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch product details by ID
  const handleProductClick = async (productId) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8030/product/${productId}`);
      setProductDetails({ ...res.data.product } || {});
    } catch (err) {
      console.error("Failed to fetch product details:", err);
    }
  };

  // Filter and search products
  const filterAndSearchProducts = async (filters, query) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.append("query", query);
      if (filters.farmer_id) params.append("farmer_id", filters.farmer_id);
      if (filters.farmer_ids && filters.farmer_ids.length > 0) {
        filters.farmer_ids.forEach((id) => params.append("farmer_ids", id));
      }
      if (filters.category_id)
        params.append("category_id", filters.category_id);
      if (filters.subcategory)
        params.append("subcategory", filters.subcategory);
      if (filters.min_price) params.append("min_price", filters.min_price);
      if (filters.max_price) params.append("max_price", filters.max_price);
      if (filters.flag) params.append("flag", filters.flag);
      if (filters.sort_by) params.append("sort_by", filters.sort_by);
      if (filters.sort_order) params.append("sort_order", filters.sort_order);
      if (filters.location) params.append("location", filters.location);

      const response = await axios.get("http://127.0.0.1:8030/product/search", {
        params,
      });
      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Failed to search products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarmers();
    fetchCategories();
    fetchAvailableProducts();
  }, []);

  return (
    <HomeContext.Provider
      value={{
        products,
        productDetails,
        loading,
        farmers,
        categories,
        fetchAvailableProducts,
        handleProductClick,
        filterAndSearchProducts,
      }}
    >
      {children}
    </HomeContext.Provider>
  );
};

export default HomeContext;
