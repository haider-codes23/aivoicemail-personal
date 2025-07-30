import { Menu } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { NavigationMenu, NavigationMenuList } from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { menuItems } from "./menuItems";
import DesktopMenuItem from "./DesktopMenuItem";
import MobileMenuItem from "./MobileMenuItem";
import { useNavigate } from "react-router-dom";
const Navbar = () => {
  const navigate = useNavigate();
  return <section className="py-4 top-0 left-0 right-0 bg-white sticky z-50">
    <div className="container">
      <nav className="hidden justify-between lg:flex">
        <div className="flex items-center gap-6">
          <a href="/" className="flex items-center">
            <img src="/images/logo.png" alt="ääni Logo" className="h-10 w-auto z-[1]" />
          </a>
        </div>
        <div className="flex gap-2 justify-center items-center">
          <div className="flex items-center">
            <NavigationMenu>
              <NavigationMenuList>
                {menuItems.map(item => <DesktopMenuItem key={item.title} item={item} />)}
                <div className="flex gap-x-5">
                  <Button variant="outline" size="sm" onClick={() => navigate('/auth?mode=login')}>
                    Log in
                  </Button>
                  <Button
                    className="bg-[#0089dc] text-white hover:bg-[#007cc7]"
                    size="sm"
                    onClick={() => navigate('/auth?mode=signup')}
                  >
                    Create an Account
                  </Button>
                </div>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </div>
      </nav>
      <div className="block lg:hidden">
        <div className="flex items-center justify-between">
          <a href="/" className="flex items-center">
            <img src="/images/logo.png" alt="ääni Logo" className="h-10 w-auto" />
          </a>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="my-6 flex flex-col gap-6">
                <Accordion type="single" collapsible className="flex w-full flex-col gap-4">
                  {menuItems.map(item => <MobileMenuItem key={item.title} item={item} />)}
                </Accordion>
                <div className="flex flex-col gap-3">
                  <Button variant="outline" onClick={() => navigate('/auth')}>
                    Log in
                  </Button>
                  <Button onClick={() => navigate('/auth')}>
                    Create an Account
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  </section>;
};
export default Navbar;