
import { LayoutDashboard, Settings, HelpCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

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
          isActive={true}
          onClick={() => navigate('/dashboard')}
        />
        <SidebarItem 
          icon={Settings} 
          label="AI Configuration" 
          onClick={() => navigate('/dashboard/ai-config')}
        />
        <SidebarItem 
          icon={HelpCircle} 
          label="Help" 
          onClick={() => navigate('/dashboard/help')}
        />
      </nav>

      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => navigate('/dashboard/account')}
        >
          <User className="h-5 w-5" />
          <span>Account</span>
        </Button>
      </div>
    </div>
  );
}
