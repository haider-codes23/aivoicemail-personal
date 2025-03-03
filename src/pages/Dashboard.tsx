
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MainDashboard from "./MainDashboard";
import Admin from "./Admin";
import AIConfig from "./AIConfig";
import Help from "./Help";
import Account from "./Account";
import AdminRoute from "@/components/AdminRoute";

export default function Dashboard() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white">
      <Sidebar />
      <main className="flex-1 w-full md:ml-64 min-h-screen pt-[60px] md:pt-0 bg-white">
        <Routes>
          <Route index element={<MainDashboard />} />
          <Route path="admin" element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } />
          <Route path="ai-config" element={<AIConfig />} />
          <Route path="help" element={<Help />} />
          <Route path="account" element={<Account />} />
          {/* Catch any other dashboard routes and redirect to main dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
