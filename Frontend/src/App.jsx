import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Farmer from "./pages/Farmer";
import { AuthProvider } from "./context/AuthContext";
import { FarmerProvider } from "./context/FarmerContext";
import FoodVerifier from "./pages/FoodVerifier";
import { FoodVerifierProvider } from "./context/FoodVerifierContext";
import { HomeProvider } from "./context/HomeContext";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import { CartProvider } from "./context/CartContext";
import LogisticAdmin from "./pages/LogisticAdmin";
import { LogisticProvider } from "./context/LogisticContext";
import { UserProvider } from "./context/UserContext";
import ShipmentDetails from "./pages/ShipmentDetails";
import FarmerShipmentDetails from "./pages/FarmerShipmentDetails";
import ForgotPassword from "./pages/ForgotPassword";
import FarmersByLocation from "./pages/FarmerByLocation";

function App() {
  return (
    <AuthProvider>
      <FarmerProvider>
        <FoodVerifierProvider>
          <HomeProvider>
            <CartProvider>
              <LogisticProvider>
                <UserProvider>
                  <Router>
                    <div className="flex flex-col min-h-screen bg-green-50">
                      <div className="mb-8">
                        <Navbar />
                      </div>
                      <main className="w-full max-w-7xl mx-auto">
                        <Routes>
                          <Route path="/" element={<Home />} />
                          <Route path="/login" element={<Login />} />
                          <Route path="/register" element={<Register />} />
                          <Route
                            path="/forgot-password"
                            element={<ForgotPassword />}
                          />
                          <Route path="/profile" element={<Profile />} />
                          <Route path="/farmer_details" element={<FarmersByLocation />} />
                          <Route path="/farmer" element={<Farmer />} />
                          <Route
                            path="/food_verifier"
                            element={<FoodVerifier />}
                          />
                          <Route
                            path="/product/:product_id"
                            element={<ProductDetails />}
                          />
                          <Route path="/cart" element={<Cart />} />
                          <Route path="/logistic" element={<LogisticAdmin />} />
                          <Route
                            path="/shipment/:purchase_id"
                            element={<ShipmentDetails />}
                          />
                          <Route
                            path="/farmer/shipment/:purchase_id/:customer_id"
                            element={<FarmerShipmentDetails />}
                          />
                          <Route path="*" element={<div>404 Not Found</div>} />
                        </Routes>
                      </main>
                      <div className="mt-auto">
                        <Footer />
                      </div>
                    </div>
                  </Router>
                </UserProvider>
              </LogisticProvider>
            </CartProvider>
          </HomeProvider>
        </FoodVerifierProvider>
      </FarmerProvider>
    </AuthProvider>
  );
}

export default App;
