import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import axios from "axios";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    type: "farmer",
    location: "",
  });
  const [verification, setVerification] = useState({
    code: "",
    email: null,
    user_type: null,
    resendCooldown: 0,
  });
  const [locations, setLocations] = useState([]);
  const [toast, setToast] = useState({ message: "", type: "" });
  const { user, register, verifyCode, resendCode } = useAuth();
  const navigate = useNavigate();
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [phoneValid, setPhoneValid] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [emailValid, setEmailValid] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    // Fetch locations
    const fetchLocations = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8030/product/locations");
        setLocations(res.data.locations || []);
      } catch (err) {
        console.error("Failed to fetch locations:", err);
        setToast({ message: "Failed to load locations", type: "error" });
      }
    };
    fetchLocations();
  }, []);

  useEffect(() => {
    if (verification.resendCooldown > 0) {
      const timer = setTimeout(
        () =>
          setVerification((prev) => ({
            ...prev,
            resendCooldown: prev.resendCooldown - 1,
          })),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [verification.resendCooldown]);

  useEffect(() => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])(?=.*[0-9])(?=.*[a-z]).{8,}$/;
    setPasswordValid(passwordRegex.test(form.password));
  }, [form.password]);

  useEffect(() => {
    const phoneRegex = /^[6-9][0-9]{9}$/;
    setPhoneValid(phoneRegex.test(form.phone));
  }, [form.phone]);

  useEffect(() => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    setEmailValid(emailRegex.test(form.email));
  }, [form.email]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(form.email)) {
      setToast({
        message: "Please enter a valid email address.",
        type: "error",
      });
      return;
    }

    // Password validation
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])(?=.*[0-9])(?=.*[a-z]).{8,}$/;
    if (!passwordRegex.test(form.password)) {
      setToast({
        message:
          "Password must be at least 8 characters long and contain at least one uppercase letter, one special character, and one number.",
        type: "error",
      });
      return;
    }

    // Phone validation
    const phoneRegex = /^[6-9][0-9]{9}$/;
    if (!phoneRegex.test(form.phone)) {
      setToast({
        message: "Please enter a valid 10-digit phone number.",
        type: "error",
      });
      return;
    }

    // Password match
    if (form.password !== form.confirmPassword) {
      setToast({ message: "Passwords do not match", type: "error" });
      return;
    }

    // Location validation for farmers
    if (form.type === "farmer" && !form.location) {
      setToast({
        message: "Please select a location.",
        type: "error",
      });
      return;
    }

    try {
      const response = await register(form);
      setVerification({
        code: "",
        email: response.email,
        user_type: response.user_type,
        resendCooldown: 120, // 2 minutes
      });
      setToast({
        message: "Verification code sent to your email",
        type: "success",
      });
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Registration failed",
        type: "error",
      });
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await verifyCode(
        verification.email,
        verification.user_type,
        verification.code
      );
      setToast({
        message: "Registration successful. Please log in.",
        type: "success",
      });
      setVerification({
        code: "",
        email: null,
        user_type: null,
        resendCooldown: 0,
      });
      navigate("/login");
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Verification failed",
        type: "error",
      });
    }
  };

  const handleResend = async () => {
    try {
      await resendCode(verification.email, verification.user_type);
      setToast({ message: "Verification code resent", type: "success" });
      setVerification((prev) => ({ ...prev, resendCooldown: 120 }));
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Failed to resend code",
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
      {/* Left Half - Register Branding */}
      <div
        className="w-full md:w-1/2 bg-cover bg-center flex items-center justify-center py-8 md:py-0"
        style={{
          backgroundImage: "url('/images/reg.svg')",
        }}
      ></div>
      {/* Right Half - Register Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-100">
        <div className="w-full max-w-md p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center md:text-left">
            Sign Up
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
                required
                disabled={!!verification.email}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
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
                onFocus={() => setEmailFocused(true)}
                onBlur={() => {
                  if (emailValid) {
                    setEmailFocused(false);
                  }
                }}
                required
                disabled={!!verification.email}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              {emailFocused && !emailValid && (
                <p className="mt-2 text-sm text-gray-600">
                  Please enter a valid email address.
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => {
                  if (passwordValid) {
                    setPasswordFocused(false);
                  }
                }}
                required
                disabled={!!verification.email}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              {passwordFocused && !passwordValid && (
                <p className="mt-2 text-sm text-gray-600">
                  Password must be at least 8 characters long and contain at least
                  one uppercase letter, one special character, and one number.
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                disabled={!!verification.email}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={handleChange}
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => {
                  if (phoneValid) {
                    setPhoneFocused(false);
                  }
                }}
                required
                disabled={!!verification.email}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              {phoneFocused && !phoneValid && (
                <p className="mt-2 text-sm text-gray-600">
                  Please enter a valid 10-digit phone number.
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Location
              </label>
              <select
                name="location"
                value={form.location}
                onChange={handleChange}
                disabled={!!verification.email}
                required={form.type === "farmer"}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-gray-700 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Select Location</option>
                {locations.map((location) => (
                  <option key={location.location_id} value={location.location_id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                User Type
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                disabled={!!verification.email}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-gray-700 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="farmer">Farmer</option>
                <option value="customer">Customer</option>
              </select>
            </div>
            {!verification.email ? (
              <button
                type="submit"
                onClick={handleSubmit}
                className="w-full py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                Sign Up
              </button>
            ) : (
              <>
                <p className="text-sm text-gray-600 mb-4">
                  A verification code has been sent to your email.
                </p>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    name="code"
                    placeholder="Enter the code"
                    value={verification.code}
                    onChange={(e) =>
                      setVerification((prev) => ({
                        ...prev,
                        code: e.target.value,
                      }))
                    }
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <button
                  type="submit"
                  onClick={handleVerify}
                  className="w-full py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Verify
                </button>
                <button
                  onClick={handleResend}
                  disabled={verification.resendCooldown > 0}
                  className={`w-full py-2 px-4 font-semibold rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    verification.resendCooldown > 0
                      ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                      : "bg-green-600 text-white hover:bg-green-700"
                  }`}
                >
                  {verification.resendCooldown > 0
                    ? `Resend in ${verification.resendCooldown}s`
                    : "Resend Code"}
                </button>
              </>
            )}
          </div>
          <p className="mt-4 text-sm text-gray-600 text-center">
            Already have an account?{" "}
            <a href="/login" className="text-green-600 hover:underline">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;