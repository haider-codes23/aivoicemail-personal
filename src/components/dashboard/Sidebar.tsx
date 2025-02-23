
import { LayoutDashboard, Settings, HelpCircle, User, Users, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface SidebarItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  isActive?: boolean;
  onClick: () => void;
}

const SidebarItem = ({ icon: Icon, label, isActive, onClick }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-lg transition-colors",
      isActive 
        ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold border-l-4 border-sidebar-accent-foreground" 
        : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
    )}
  >
    <Icon className={cn("h-5 w-5", isActive && "text-sidebar-accent-foreground")} />
    <span>{label}</span>
  </button>
);

const SidebarContent = ({ isAdmin, currentPath, navigate, onItemClick }: {
  isAdmin: boolean | undefined;
  currentPath: string;
  navigate: (path: string) => void;
  onItemClick?: () => void;
}) => (
  <>
    <div className="p-4 border-b border-sidebar-border">
      <img 
        src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
        alt="Logo" 
        className="h-6 w-auto"
      />
    </div>
    
    <nav className="flex-1 p-4 space-y-2">
      <SidebarItem 
        icon={LayoutDashboard} 
        label="Main Dashboard" 
        isActive={currentPath === '/dashboard'}
        onClick={() => {
          navigate('/dashboard');
          onItemClick?.();
        }}
      />
      {isAdmin && (
        <SidebarItem 
          icon={Users} 
          label="Admin" 
          isActive={currentPath === '/dashboard/admin'}
          onClick={() => {
            navigate('/dashboard/admin');
            onItemClick?.();
          }}
        />
      )}
      <SidebarItem 
        icon={Settings} 
        label="AI Configuration" 
        isActive={currentPath === '/dashboard/ai-config'}
        onClick={() => {
          navigate('/dashboard/ai-config');
          onItemClick?.();
        }}
      />
      <SidebarItem 
        icon={HelpCircle} 
        label="Help" 
        isActive={currentPath === '/dashboard/help'}
        onClick={() => {
          navigate('/dashboard/help');
          onItemClick?.();
        }}
      />
    </nav>

    <div className="p-4 border-t border-sidebar-border">
      <Button
        variant="ghost"
        className={cn(
          "w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
          currentPath === '/dashboard/account' && "bg-sidebar-accent text-sidebar-accent-foreground"
        )}
        onClick={() => {
          navigate('/dashboard/account');
          onItemClick?.();
        }}
      >
        <User className="h-5 w-5" />
        <span>Account</span>
      </Button>
    </div>
  </>
);

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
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

  // Close mobile menu when route changes
  useEffect(() => {
    setOpen(false);
  }, [location]);

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 h-screen bg-sidebar-background border-r border-sidebar-border fixed left-0 top-0 flex-col">
        <SidebarContent
          isAdmin={isAdmin}
          currentPath={currentPath}
          navigate={navigate}
        />
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-sidebar-background border-b border-sidebar-border px-4 py-3 flex items-center">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent 
            side="left" 
            className="w-64 p-0 bg-white border-r shadow-lg"
          >
            <SidebarContent
              isAdmin={isAdmin}
              currentPath={currentPath}
              navigate={navigate}
              onItemClick={() => setOpen(false)}
            />
          </SheetContent>
        </Sheet>
        <img 
          src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
          alt="Logo" 
          className="h-6 w-auto ml-4"
        />
      </div>
    </>
  );
}
