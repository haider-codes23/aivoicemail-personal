
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import Index from "@/pages/Index";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import AIConfig from "@/pages/AIConfig";
import Account from "@/pages/Account";
import NotFound from "@/pages/NotFound";
import Features from "@/pages/Features";
import RestaurantSolution from "@/pages/RestaurantSolution";
import RealEstateSolution from "@/pages/RealEstateSolution";
import FreightSolution from "@/pages/FreightSolution";
import BookingPage from "@/pages/BookingPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/contexts/AuthContext";

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/features" element={<Features />} />
          <Route path="/restaurant-solution" element={<RestaurantSolution />} />
          <Route path="/real-estate-solution" element={<RealEstateSolution />} />
          <Route path="/freight-solution" element={<FreightSolution />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-config"
            element={
              <ProtectedRoute>
                <AIConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </Router>
  );
}

export default App;
