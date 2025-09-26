
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import BookingPage from "./pages/BookingPage";
import Features from "./pages/Features";
import RestaurantSolution from "./pages/RestaurantSolution";
import GPSurgeries from "./pages/GPSurgeries";
import RealEstateSolution from "./pages/RealEstateSolution";
import HotelSolution from "./pages/HotelSolution";
import CarRepairSolution from "./pages/CarRepairSolution";
import TradesSolution from "./pages/TradesSolution";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import UpdatePassword from "./pages/UpdatePassword"; // Import the new component
import "./App.css";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/features" element={<Features />} />
            <Route path="/restaurant-solution" element={<RestaurantSolution />} />
            <Route path="/gp-surgeries" element={<GPSurgeries />} />
            <Route path="/real-estate-solution" element={<RealEstateSolution />} />
            <Route path="/hotel-solution" element={<HotelSolution />} />
            <Route path="/car-repair-solution" element={<CarRepairSolution />} />
            <Route path="/trades-solution" element={<TradesSolution />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/update-password" element={<UpdatePassword />} /> {/* New route for password reset */}
            <Route
              path="/dashboard/*"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
