
import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger, SidebarRail, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import MainDashboard from "./MainDashboard";
import Admin from "./Admin";
import AIConfig from "./AIConfig";
import Help from "./Help";
import Account from "./Account";
import AdminRoute from "@/components/AdminRoute";

export default function Dashboard() {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex flex-col md:flex-row min-h-screen w-full">
        <AppSidebar />
        {/* Remove SidebarRail to disable collapsing on desktop */}
        <SidebarInset className="bg-white">
          <div className="md:hidden p-4 border-b">
            <SidebarTrigger className="h-9 w-9" />
          </div>
          <div className="flex-1 w-full min-h-screen pt-0">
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
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
