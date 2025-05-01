
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  LayoutDashboard, 
  Settings, 
  HelpCircle, 
  User, 
  Users,
  LogOut,
  Menu
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const { state } = useSidebar();
  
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

  const navigationItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
      isActive: currentPath === '/dashboard'
    },
    ...(isAdmin ? [{
      title: "Admin",
      icon: Users,
      path: "/dashboard/admin",
      isActive: currentPath === '/dashboard/admin'
    }] : []),
    {
      title: "Settings",
      icon: Settings,
      path: "/dashboard/ai-config",
      isActive: currentPath === '/dashboard/ai-config'
    },
    {
      title: "Help",
      icon: HelpCircle,
      path: "/dashboard/help",
      isActive: currentPath === '/dashboard/help'
    }
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className={cn(
          "flex h-14 items-center px-4 transition-opacity",
          state === "collapsed" && "justify-center opacity-0"
        )}>
          <img
            src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png"
            alt="Logo"
            className="h-6 w-auto"
          />
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel asChild>
            <div className={state === "collapsed" ? "sr-only" : ""}>
              Navigation
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={item.isActive}
                    onClick={() => navigate(item.path)}
                    tooltip={item.title}
                  >
                    <item.icon className="size-5" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="px-2 py-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={currentPath === '/dashboard/account'}
                onClick={() => navigate('/dashboard/account')}
                tooltip="Account"
              >
                <User className="size-5" />
                <span>Account</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={handleLogout}
                tooltip="Log out"
              >
                <LogOut className="size-5" />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
