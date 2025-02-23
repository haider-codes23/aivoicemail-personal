
import { Routes, Route } from "react-router-dom";
import MainDashboard from "./MainDashboard";
import Admin from "./Admin";
import AIConfig from "./AIConfig";
import Help from "./Help";
import Account from "./Account";
import { cn } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
} from "@/components/ui/sidebar";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const { data: isAdmin } = useQuery({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();
      
      if (error) return false;
      return data.role === 'admin';
    }
  });

  const menuItems = [
    { title: "Main Dashboard", path: "/dashboard", icon: "LayoutDashboard" },
    ...(isAdmin ? [{ title: "Admin", path: "/dashboard/admin", icon: "Users" }] : []),
    { title: "AI Configuration", path: "/dashboard/ai-config", icon: "Settings" },
    { title: "Help", path: "/dashboard/help", icon: "HelpCircle" },
    { title: "Account", path: "/dashboard/account", icon: "User" },
  ];

  const NavigationContent = ({ onItemClick }: { onItemClick?: () => void }) => (
    <Sidebar>
      <div className="p-4 border-b">
        <img 
          src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
          alt="Logo" 
          className="h-6 w-auto"
        />
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2",
                      location.pathname === item.path && "bg-violet-100 text-violet-900"
                    )}
                    onClick={() => {
                      navigate(item.path);
                      onItemClick?.();
                    }}
                  >
                    {item.title}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );

  return (
    <SidebarProvider defaultOpen>
      <div className="flex min-h-screen bg-slate-50 w-full">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <NavigationContent />
        </div>

        {/* Mobile Sidebar */}
        <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b px-4 py-3 flex items-center">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <NavigationContent onItemClick={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <img 
            src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
            alt="Logo" 
            className="h-6 w-auto ml-4"
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 w-full md:ml-64 min-h-screen pt-[60px] md:pt-0">
          <Routes>
            <Route index element={<MainDashboard />} />
            <Route path="admin" element={<Admin />} />
            <Route path="ai-config" element={<AIConfig />} />
            <Route path="help" element={<Help />} />
            <Route path="account" element={<Account />} />
          </Routes>
        </main>
      </div>
    </SidebarProvider>
  );
}
