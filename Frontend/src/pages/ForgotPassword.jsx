import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";

const ForgotPassword = () => {
  const [form, setForm] = useState({
    email: "",
    user_type: "farmer",
    code: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [step, setStep] = useState("email"); // email, verify, password
  const [resendCooldown, setResendCooldown] = useState(0);
  const [toast, setToast] = useState({ message: "", type: "" });
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const { user, forgotPassword, verifyResetCode, resetPassword } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])(?=.*[0-9])(?=.*[a-z]).{8,}$/;
    setPasswordValid(passwordRegex.test(form.newPassword));
  }, [form.newPassword]);

  useEffect(() => {
    // Email validation regex
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    setEmailValid(emailRegex.test(form.email));
  }, [form.email]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    
    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(form.email)) {
      setToast({ 
        message: "Please enter a valid email address.", 
        type: "error" 
      });
      return;
    }
    
    try {
      await forgotPassword(form.email, form.user_type);
      setStep("verify");
      setResendCooldown(120); // 2 minutes
      setToast({
        message: "Verification code sent to your email",
        type: "success",
      });
    } catch (error) {
      setToast({
        message:
          error.response?.data?.detail || "Failed to send verification code",
        type: "error",
      });
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await verifyResetCode(form.email, form.user_type, form.code);
      setStep("password");
      setToast({ message: "Code verified successfully", type: "success" });
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Verification failed",
        type: "error",
      });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Password validation
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])(?=.*[0-9])(?=.*[a-z]).{8,}$/;
    if (!passwordRegex.test(form.newPassword)) {
      setToast({ 
        message: "Password must be at least 8 characters long and contain at least one uppercase letter, one special character, and one number.", 
        type: "error" 
      });
      return;
    }
    
    if (form.newPassword !== form.confirmNewPassword) {
      setToast({ message: "Passwords do not match", type: "error" });
      return;
    }
    
    try {
      await resetPassword(form.email, form.user_type, form.newPassword);
      setToast({
        message: "Password reset successful. Please log in.",
        type: "success",
      });
      navigate("/login");
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Password reset failed",
        type: "error",
      });
    }
  };

  const handleResend = async () => {
    try {
      await forgotPassword(form.email, form.user_type);
      setToast({ message: "Verification code resent", type: "success" });
      setResendCooldown(120);
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Failed to resend code",
        type: "error",
      });
    }
  };

  const handleCancel = () => {
    setForm({
      email: "",
      user_type: "farmer",
      code: "",
      newPassword: "",
      confirmNewPassword: "",
    });
    setStep("email");
    setResendCooldown(0);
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
      <div className="w-full md:w-1/2 bg-green-600 flex items-center justify-center py-8 md:py-0">
        <h1 className="text-5xl font-bold text-white text-center">
          FarmConnect
        </h1>
      </div>
      {/* Right Half - Forgot Password Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-100">
        <div className="w-full max-w-md p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center md:text-left">
            Reset Password
          </h2>
          <div className="space-y-4">
            {/* Email and User Type - Always Visible */}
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
                disabled={step !== "email"}
                className={`mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  step !== "email" ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
              />
              {emailFocused && !emailValid && (
                <p className="mt-2 text-sm text-gray-600">
                  Please enter a valid email address.
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                User Type
              </label>
              <select
                name="user_type"
                value={form.user_type}
                onChange={handleChange}
                disabled={step !== "email"}
                className={`mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-gray-700 ${
                  step !== "email" ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
              >
                <option value="farmer">Farmer</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
                <option value="ngo">NGO</option>
              </select>
            </div>
            {/* Step-Specific Inputs and Buttons */}
            {step === "email" && (
              <>
                <button
                  type="submit"
                  onClick={handleEmailSubmit}
                  className="w-full py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Continue
                </button>
                <button
                  onClick={handleCancel}
                  className="w-full py-2 px-4 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </>
            )}
            {step === "verify" && (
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
                    value={form.code}
                    onChange={handleChange}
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
                  disabled={resendCooldown > 0}
                  className={`w-full py-2 px-4 font-semibold rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    resendCooldown > 0
                      ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                      : "bg-green-600 text-white hover:bg-green-700"
                  }`}
                >
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend Code"}
                </button>
                <button
                  onClick={handleCancel}
                  className="w-full py-2 px-4 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </>
            )}
            {step === "password" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    placeholder="Enter new password"
                    value={form.newPassword}
                    onChange={handleChange}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => {
                      if (passwordValid) {
                        setPasswordFocused(false);
                      }
                    }}
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {passwordFocused && !passwordValid && (
                    <p className="mt-2 text-sm text-gray-600">
                      Password must be at least 8 characters long and contain at least one uppercase letter, one special character, and one number.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirmNewPassword"
                    placeholder="Confirm new password"
                    value={form.confirmNewPassword}
                    onChange={handleChange}
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <button
                  type="submit"
                  onClick={handlePasswordSubmit}
                  className="w-full py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Submit
                </button>
                <button
                  onClick={handleCancel}
                  className="w-full py-2 px-4 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
          <p className="mt-4 text-sm text-gray-600 text-center">
            Back to{" "}
            <a href="/login" className="text-green-600 hover:underline">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
