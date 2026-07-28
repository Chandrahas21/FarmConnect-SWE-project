import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const ChangePassword = ({ onClose, setToast }) => {
  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const { user, changePassword } = useAuth();

  // Validate password on change
  useEffect(() => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])(?=.*[0-9])(?=.*[a-z]).{8,}$/;
    setPasswordValid(passwordRegex.test(form.newPassword));
  }, [form.newPassword]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.oldPassword || !form.newPassword || !form.confirmNewPassword) {
      setToast({ message: "All fields are required", type: "error" });
      return;
    }
    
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
      setToast({ message: "New passwords do not match", type: "error" });
      return;
    }
    
    if (!user?.email || !user?.user_type) {
      setToast({ message: "User information not available", type: "error" });
      return;
    }
    
    try {
      await changePassword(
        user.email,
        user.user_type,
        form.oldPassword,
        form.newPassword
      );
      setToast({
        message: "Password changed successfully",
        type: "success",
      });
      onClose();
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || "Failed to change password",
        type: "error",
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Change Password
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Old Password
            </label>
            <input
              type="password"
              name="oldPassword"
              placeholder="Enter old password"
              value={form.oldPassword}
              onChange={handleChange}
              required
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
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
          <div className="flex gap-4">
            <button
              type="submit"
              onClick={handleSubmit}
              className="w-full py-2 px-4 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Submit
            </button>
            <button
              onClick={onClose}
              className="w-full py-2 px-4 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
