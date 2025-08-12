import {
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
} from "@/components/ui/navigation-menu";
import { MenuItemProps } from "./types";
import { useNavigate } from "react-router-dom";
import { useLocation } from 'react-router-dom';

const DesktopMenuItem = ({ item }: MenuItemProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = location.pathname === item.url;

  if (item.items) {
    return (
      <NavigationMenuItem key={item.title}>
        <NavigationMenuTrigger className="text-[#171918] font-poppins bg-transperant text-[14px] font-[600] leading-normal hover:opacity-80 transition-opacity">
          {item.title}
        </NavigationMenuTrigger>

        <NavigationMenuContent className="text-start bg-white shadow-lg border rounded-md z-50">
          {item.items.map((subItem) => {
            const isActive = location.pathname === subItem.url;

            return (
              <a
                key={subItem.title}
                className={`flex px-4 py-2 text-sm w-[400px] text-gray-700 hover:bg-gray-100 ${isActive ? 'bg-gray-100 font-semibold text-[#0089dc]' : ''
                  }`}
                href={subItem.url}
              >
                <span className="flex items-center mr-5">
                  {subItem.icon}
                </span>
                <div>
                  <div className="text-sm font-semibold">{subItem.title}</div>
                  {subItem.description && (
                    <p className="text-sm leading-snug text-muted-foreground">
                      {subItem.description}
                    </p>
                  )}
                </div>
              </a>
            );
          })}
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  return (
    <NavigationMenuItem key={item.title}>
      <button
        onClick={() => navigate(item.url)}
        className={`group inline-flex h-10 w-max items-center justify-center px-4 py-2 text-sm font-medium transition-colors
          ${isActive
            ? 'border-b-2 border-[#0089dc] font-semibold text-[#0089dc] mr-2'
            : 'text-muted-foreground hover:bg-muted hover:text-accent-foreground'}
        `}
      >
        {item.title}
      </button>
    </NavigationMenuItem>
  );
};

export default DesktopMenuItem;
