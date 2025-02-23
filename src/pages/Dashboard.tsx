
import { Routes, Route } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MainDashboard from "./MainDashboard";
import Admin from "./Admin";
import AIConfig from "./AIConfig";
import Help from "./Help";
import Account from "./Account";

export default function Dashboard() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white">
      <Sidebar />
      <main className="flex-1 w-full md:ml-64 min-h-screen pt-[60px] md:pt-0 bg-white">
        <Routes>
          <Route index element={<MainDashboard />} />
          <Route path="admin" element={<Admin />} />
          <Route path="ai-config" element={<AIConfig />} />
          <Route path="help" element={<Help />} />
          <Route path="account" element={<Account />} />
        </Routes>
      </main>
    </div>
  );
}
