import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const CartContext = createContext();

export const useCartContext = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "" });

  const closeToast = () => setToast({ message: "", type: "" });

  // Fetch cart items
  const fetchCart = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8030/cart/get_cart", {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      setCart(res.data.cart ? [...res.data.cart] : []);
      setLoading(false);
    } catch (err) {
      console.error(err.response?.data?.detail || "Failed to fetch cart");
      setCart([]);
      setLoading(false);
    }
  };

  // Add product to cart
  const addToCart = async (product) => {
    try {
      await axios.post(
        "http://127.0.0.1:8030/cart/add",
        {
          product_id: product.product_id,
          quantity: 1,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      await fetchCart();
      setToast({
        message: "Product added to cart",
        type: "success",
      });
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "An error occurred while adding to cart";
      console.error("Error adding to cart:", errorMessage);
      setToast({
        message: errorMessage,
        type: "error",
      });
    }
  };

  // Delete product from cart
  const deleteFromCart = async (product_id) => {
    try {
      await axios.delete("http://127.0.0.1:8030/cart/delete", {
        data: { product_id },
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      await fetchCart();
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail ||
        "An error occurred while deleting from cart";
      console.error("Error deleting from cart:", errorMessage);
    }
  };

  // Increase quantity
  const addQuantity = async (product_id) => {
    const item = cart.find((i) => i.product_id === product_id);
    if (item.quantity >= item.max_quantity) {
      setToast({
        message: `Maximum quantity is ${item.max_quantity}`,
        type: "error",
      });
      return;
    }

    try {
      await axios.put(
        "http://127.0.0.1:8030/cart/quantity/add",
        { product_id },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setCart((prevCart) =>
        [...prevCart].map((item) =>
          item.product_id === product_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
      setToast({
        message: "Quantity increased",
        type: "success",
      });
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "An error occurred while increasing";
      console.error("Error increasing quantity:", errorMessage);
      setToast({
        message: errorMessage,
        type: "error",
      });
    }
  };

  // Decrease quantity
  const subtractQuantity = async (product_id) => {
    const item = cart.find((i) => i.product_id === product_id);
    if (item.quantity <= 1) {
      setToast({
        message: "Minimum quantity is 1",
        type: "error",
      });
      return;
    }

    try {
      await axios.put(
        "http://127.0.0.1:8030/cart/quantity/subtract",
        { product_id },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.product_id === product_id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      );
      setToast({
        message: "Quantity decreased",
        type: "success",
      });
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "An error occurred while decreasing";
      console.error("Error decreasing quantity:", errorMessage);
      setToast({
        message: errorMessage,
        type: "error",
      });
    }
  };

  // Checkout cart
  const checkoutCart = async () => {
    try {
      setLoading(true);
      await axios.delete("http://127.0.0.1:8030/cart/checkout", {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      setCart([]);
      await fetchCart();
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "An error occurred during checkout";
      console.error("Error during checkout:", errorMessage);
      throw new Error(errorMessage); // Throw error for handleCheckout
    } finally {
      setLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        toast,
        setToast,
        closeToast,
        fetchCart,
        addToCart,
        deleteFromCart,
        addQuantity,
        subtractQuantity,
        checkoutCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
