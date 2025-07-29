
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
  const isActive = location.pathname === item.url;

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
                      {(() => {
                        const isSafeInternalUrl = (url) => {
                          try {
                            const parsed = new URL(url, window.location.origin);
                            return parsed.origin === window.location.origin;
                          } catch {
                            return false;
                          }
                        };

                        if (!isSafeInternalUrl(subItem.url)) {
                          return (
                            <span className="text-red-600 px-3 py-2 block rounded-md bg-red-50">
                              ⚠️ Unsafe link blocked
                            </span>
                          );
                        }

                        const isActive =
                          typeof window !== 'undefined' && window.location.href.includes(subItem.url);

                        return (
                          <a
                            className={`flex select-none gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-muted hover:text-accent-foreground ${isActive ? 'border-b-2 border-[#0089dc] font-semibold text-[#0089dc]' : ''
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
                        );
                      })()}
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
        onClick={() => navigate(item.url)}
        className={`group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors
          ${isActive
            ? 'border-b-2 border-[#0089dc] font-semibold text-[#0089dc] mr-2'
            : 'bg-background text-muted-foreground hover:bg-muted hover:text-accent-foreground'}
        `}
      >
        {item.title}
      </button>
    </NavigationMenuItem>
  );
};

export default DesktopMenuItem;
