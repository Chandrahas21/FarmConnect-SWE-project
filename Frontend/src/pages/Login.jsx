import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";

const Login = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
    type: "customer",
  });
  const [toast, setToast] = useState({ message: "", type: "" });
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      setToast({ message: "Login successful", type: "success" });
      navigate("/");
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Login failed",
        type: "error",
      });
    }
  };

  const closeToast = () => {
    setToast({ message: "", type: "" });
  };

  return (
    <div className="flex flex-col md:flex-row">
      {toast.message && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
      {/* Left Half - FarmConnect Branding */}
      <div
        className="w-full md:w-1/2 bg-cover bg-center flex items-center justify-center py-8 md:py-0"
        style={{
          backgroundImage: "url('/images/log.svg')", // Use the converted image here
        }}
      ></div>
      {/* Right Half - Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-100">
        <div className="w-full max-w-md p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center md:text-left">
            Sign In
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                User Type
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-gray-700"
              >
                <option value="farmer">Farmer</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
                <option value="ngo">NGO</option>
              </select>
            </div>
            <button
              type="submit"
              onClick={handleSubmit}
              className="w-full py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Sign In
            </button>
          </div>
          <p className="mt-4 text-sm text-gray-600 text-center">
            Don't have an account?{" "}
            <a href="/register" className="text-green-600 hover:underline">
              Sign Up
            </a>
            {" | "}
            <a
              href="/forgot-password"
              className="text-green-600 hover:underline"
            >
              Forgot Password?
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
