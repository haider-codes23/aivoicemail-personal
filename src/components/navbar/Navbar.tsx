
import { Menu } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { menuItems } from "./menuItems";
import DesktopMenuItem from "./DesktopMenuItem";
import MobileMenuItem from "./MobileMenuItem";

const Navbar = () => {
  return (
    <section className="py-4 fixed top-0 left-0 right-0 bg-white z-50 border-b">
      <div className="container">
        <nav className="hidden justify-between lg:flex">
          <div className="flex items-center gap-6">
            <a href="/" className="flex items-center">
              <img 
                src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
                alt="Cheslin Logo" 
                className="h-6 w-auto lg:h-5" 
              />
            </a>
            <div className="flex items-center">
              <NavigationMenu>
                <NavigationMenuList>
                  {menuItems.map(item => (
                    <DesktopMenuItem key={item.title} item={item} />
                  ))}
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <a href="#demo">Try Demo</a>
            </Button>
            <Button asChild size="sm">
              <a href="https://cal.com/tom-bizzell/15min" target="_blank" rel="noopener noreferrer">Get Started</a>
            </Button>
          </div>
        </nav>
        <div className="block lg:hidden">
          <div className="flex items-center justify-between">
            <a href="/" className="flex items-center">
              <img 
                src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
                alt="Cheslin Logo" 
                className="h-4 w-auto sm:h-5" 
              />
            </a>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="my-6 flex flex-col gap-6">
                  <Accordion
                    type="single"
                    collapsible
                    className="flex w-full flex-col gap-4"
                  >
                    {menuItems.map(item => (
                      <MobileMenuItem key={item.title} item={item} />
                    ))}
                  </Accordion>
                  <div className="flex flex-col gap-3">
                    <Button asChild variant="outline">
                      <a href="#demo">Try Demo</a>
                    </Button>
                    <Button asChild>
                      <a href="https://cal.com/tom-bizzell/15min" target="_blank" rel="noopener noreferrer">Get Started</a>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Navbar;
