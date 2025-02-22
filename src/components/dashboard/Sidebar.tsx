
import { LayoutDashboard, Settings, HelpCircle, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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
      "flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-lg",
      isActive 
        ? "bg-violet-100 text-violet-900" 
        : "text-slate-600 hover:bg-violet-50 hover:text-violet-900"
    )}
  >
    <Icon className="h-5 w-5" />
    <span>{label}</span>
  </button>
);

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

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

  return (
    <div className="w-64 h-screen bg-white border-r flex flex-col fixed left-0 top-0">
      <div className="p-4 border-b">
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
          onClick={() => navigate('/dashboard')}
        />
        {isAdmin && (
          <SidebarItem 
            icon={Users} 
            label="Admin" 
            isActive={currentPath === '/dashboard/admin'}
            onClick={() => navigate('/dashboard/admin')}
          />
        )}
        <SidebarItem 
          icon={Settings} 
          label="AI Configuration" 
          isActive={currentPath === '/dashboard/ai-config'}
          onClick={() => navigate('/dashboard/ai-config')}
        />
        <SidebarItem 
          icon={HelpCircle} 
          label="Help" 
          isActive={currentPath === '/dashboard/help'}
          onClick={() => navigate('/dashboard/help')}
        />
      </nav>

      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-2",
            currentPath === '/dashboard/account' && "bg-violet-100 text-violet-900"
          )}
          onClick={() => navigate('/dashboard/account')}
        >
          <User className="h-5 w-5" />
          <span>Account</span>
        </Button>
      </div>
    </div>
  );
}
