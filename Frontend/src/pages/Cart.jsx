import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useCartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import CartProduct from "../components/CartProduct";
import Toast from "../components/Toast";

import { Package, DollarSign } from "lucide-react";

const Cart = () => {
  const {
    cart,
    loading,
    toast,
    setToast,
    closeToast,
    fetchCart,
    addQuantity,
    subtractQuantity,
    deleteFromCart,
    checkoutCart,
  } = useCartContext();

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.user_type !== "customer") {
        navigate("/");
      } else {
        fetchCart();
      }
    }
  }, [user, navigate]);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setToast({
        message: "Your cart is empty. Please add items to checkout.",
        type: "error",
      });
      return;
    }
    try {
      await checkoutCart();
      setToast({
        message: "Checkout successful! Thank you for your order.",
        type: "success",
      });
    } catch (error) {
      setToast({
        message: error.message,
        type: "error",
      });
    }
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-xl">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
      <h1 className="text-4xl font-extrabold text-center text-green-700 mb-12 tracking-tight">
        Your Shopping Cart
      </h1>

      {loading ? (
        <p className="text-center text-gray-500 text-lg animate-pulse">
          Loading cart...
        </p>
      ) : cart.length === 0 ? (
        <p className="text-center text-gray-500 text-lg italic">
          Your cart is empty. Start adding delicious items!
        </p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cart.map((item) => (
              <div
                key={item.product_id}
                className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
              >
                <div className="flex flex-col gap-8">
                  {/* Item Details (Left) */}
                  <div className="">
                    <CartProduct
                      item={item}
                      onAdd={addQuantity}
                      onSubtract={subtractQuantity}
                      onDelete={deleteFromCart}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Total Summary */}
          <div className="mt-12 bg-white rounded-2xl shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition-shadow duration-300 max-w-xl mx-auto">
            <div className="flex flex-col gap-8">
              {/* Summary Details (Left) */}
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-800 text-center md:text-left">
                  Order Summary
                </h2>
                <div className="flex justify-between text-sm text-gray-700">
                  <span className="font-medium flex items-center gap-2">
                    <Package className="w-4 h-4 text-green-600" />
                    Total Items:
                  </span>
                  <span>{cart.length}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-green-700 border-t pt-4">
                  <span className="font-medium flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Total Amount:
                  </span>
                  <span>₹{calculateTotal().toFixed(2)}</span>
                </div>
              </div>
              {/* Checkout Button (Right) */}
              <div className="flex items-end">
                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0 || loading}
                  className={`w-full text-sm py-3 rounded-md text-white font-semibold transition-transform shadow-md ${
                    cart.length === 0 || loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-500 hover:bg-green-600 hover:scale-105"
                  }`}
                >
                  {loading ? "Processing..." : "Checkout"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
