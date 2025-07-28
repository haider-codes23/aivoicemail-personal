
import {
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
import { MenuItemProps } from "./types";
import { useNavigate } from "react-router-dom";
import { useLocation } from 'react-router-dom';


const DesktopMenuItem = ({ item }: MenuItemProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  if (item.items) {
    return (
      <NavigationMenuItem key={item.title} className="text-muted-foreground">
        <NavigationMenuTrigger>{item.title}</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="w-80 p-3 bg-white shadow-lg rounded-md border">


            <NavigationMenuLink asChild>
              <div>
                {item.items.map(subItem => {
                  const isActive = location.pathname === subItem.url;
                  return (
                    <li key={subItem.title}>
                      <a
                        className={`flex select-none gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-muted hover:text-accent-foreground ${(typeof window !== 'undefined' && window.location.href.includes(subItem.url))
                            ? 'border-b-2 border-[#0089dc] font-semibold text-[#0089dc]'
                            : ''
                          }`}
                        href={subItem.url}
                      >

                        {subItem.icon}
                        <div>
                          <div className="text-sm font-semibold">{subItem.title}</div>
                          {subItem.description && (
                            <p className="text-sm leading-snug text-muted-foreground">
                              {subItem.description}
                            </p>
                          )}
                        </div>
                      </a>
                    </li>
                  );
                })}
              </div>
            </NavigationMenuLink>

          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  return (
    <NavigationMenuItem key={item.title}>
      <button
        onClick={() => navigate('/booking')}
        className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-accent-foreground"
      >
        {item.title}
      </button>
    </NavigationMenuItem>
  );
};

export default DesktopMenuItem;
