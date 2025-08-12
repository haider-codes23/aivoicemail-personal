import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { Link } from "react-router-dom";
import React, { useState } from 'react';
import { NavigationMenu, NavigationMenuList } from "@/components/ui/navigation-menu";
import { menuItems } from "./menuItems";
import DesktopMenuItem from "./DesktopMenuItem";
import MobileMenuItem from "./MobileMenuItem";
import { Accordion } from "@/components/ui/accordion";

const Navbar = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const isLoggedIn = !!session?.user;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <section className="top-0 left-0 right-0 bg-white sticky z-50">
      <header className="fixed top-0 left-0 right-0 z-50 h-[97px] backdrop-blur-md bg-white/80">
        <div className="mx-auto justify-between px-4 h-full flex items-center max-w-[1440px]">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/">
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/885fb0608ab43581f0636bb3e7b2b48c4c41893a?width=264"
                alt="Aani Logo"
                className="w-[132px] h-[85px] object-contain"
              />
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex">
            <NavigationMenu>
              <NavigationMenuList>
                {menuItems.map((item) => (
                  <DesktopMenuItem key={item.title} item={item} />
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden lg:flex items-center gap-[8px]">
            {isLoggedIn ? (
              <Button
                onClick={() => navigate('/dashboard')}
                className="px-[20px] py-[10px] bg-[#171918] rounded-[30px] text-white font-poppins text-[12px] font-[600] leading-normal hover:bg-[#171918]/90 transition-colors"
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  className="px-[20px] py-[10px] bg-[#171918] rounded-[30px] text-white font-poppins text-[12px] font-[600] leading-normal hover:bg-[#171918]/90 transition-colors"
                  onClick={() => navigate('/auth?mode=login')}
                >
                  Log in
                </Button>
                <Button
                  className="px-[20px] py-[10px] bg-[#0089DC] rounded-[29px] text-white font-poppins text-[12px] font-[600] leading-normal hover:bg-[#0089DC]/90 transition-colors"
                  onClick={() => navigate('/auth?mode=signup')}
                >
                  Create an Account
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 text-[#171918]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed top-[97px] left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200">
          <div className="px-4 py-6 space-y-4">

            {/* ✅ Wrap MobileMenuItem list in Accordion */}
            <Accordion type="multiple" className="w-full space-y-2">
              {menuItems.map((item) => (
                <MobileMenuItem
                  key={item.title}
                  item={item}
                />
              ))}
              <div className="pt-4 space-y-3">
                {isLoggedIn ? (
                  <Button
                    className="w-full px-[20px] py-[10px] bg-[#171918] rounded-[30px] text-white font-poppins text-[12px] font-[700] leading-normal hover:bg-[#171918]/90 transition-colors"
                    onClick={() => {
                      navigate('/dashboard');
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <>
                    <Button
                      className="w-full px-[20px] py-[10px] bg-[#171918] rounded-[30px] text-white font-poppins text-[12px] font-[700] leading-normal hover:bg-[#171918]/90 transition-colors"
                      onClick={() => {
                        navigate('/auth?mode=login');
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      Log in
                    </Button>
                    <Button
                      className="w-full px-[20px] py-[10px] bg-[#0089DC] rounded-[29px] text-white font-poppins text-[12px] font-[700] leading-normal hover:bg-[#0089DC]/90 transition-colors"
                      onClick={() => {
                        navigate('/auth?mode=signup');
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      Create an Account
                    </Button>
                  </>
                )}
              </div>
            </Accordion>

          </div>
        </div>
      )}

    </section>
  );
};

export default Navbar;
