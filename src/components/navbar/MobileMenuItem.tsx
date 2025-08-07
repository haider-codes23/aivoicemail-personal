
import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { MenuItemProps } from "./types";

const MobileMenuItem = ({ item }: MenuItemProps) => {
  if (item.items) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className="py-0 font-semibold hover:no-underline">
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2">
          {item.items.map(subItem => {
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
        </AccordionContent>
      </AccordionItem>
    );
  }

  return (
    <a
      key={item.title}
      href={item.url}
      className="font-semibold py-2 block"
      target={item.target}
      rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
    >
      {item.title}
    </a>
  );
};

export default MobileMenuItem;
