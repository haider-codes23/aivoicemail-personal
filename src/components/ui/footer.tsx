import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import EditText from '@/components/ui/EditText';
import { Input } from "@/components/ui/input"; // Assuming you have this
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { menuItems } from "../navbar/menuItems";

export function Footer() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const isLoggedIn = !!session?.user;

  return (
    // <footer className="bg-gradient-to-t from-[#005ea8] to-[#66baf0] text-white pt-16 text-base">
    //   <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 px-4">

    //     {/* Logo */}
    //     <div>
    //       <img src="/images/aani-white.png" alt="ääni Logo" className="h-20 mb-6" />
    //     </div>

    //     {/* Newsletter */}
    //     <div className="text-start">
    //       <h3 className="text-2xl font-bold mb-2">Newsletter</h3>
    //       <p className="text-base mb-5 text-white/90 font-semibold">
    //         Sign up now to stay fully informed with the latest news and insights.
    //       </p>
    //       <div className="w-full mb-4">
    //         <Input
    //           type="email"
    //           placeholder="Email"
    //           className="rounded px-4 py-3 text-black text-base w-full"
    //         />
    //       </div>
    //       <div>
    //         {!isLoggedIn && (
    //           <Button
    //             className="bg-[#006bb0] hover:bg-[#006bb0] px-6 py-3 text-base w-[25%]"
    //             onClick={() => navigate('/auth?mode=signup')}
    //           >
    //             Sign Up
    //           </Button>
    //         )}
    //       </div>
    //     </div>

    //     {/* Solutions & Legal */}
    //     <div className="flex justify-between text-base text-white/90 text-start">
    //       <div>
    //         <h3 className="font-semibold text-white text-2xl mb-3 font-semibold">Solutions</h3>
    //         <ul className="space-y-2">
    //           <li><Link to="/restaurant-solution" className="hover:underline font-semibold">For Restaurant</Link></li>
    //           <li><Link to="/real-estate-solution" className="hover:underline font-semibold">For Real Estate</Link></li>
    //           <li><Link to="/trades-solution" className="hover:underline font-semibold">For Trades</Link></li>
    //         </ul>
    //       </div>
    //       <div>
    //         <h3 className="font-semibold text-white text-2xl mb-3">Legal</h3>
    //         <ul className="space-y-2">
    //           <li><Link to="/terms" className="hover:underline font-semibold">Terms of Service</Link></li>
    //           <li><Link to="/privacy" className="hover:underline font-semibold">Privacy Policy</Link></li>
    //         </ul>
    //       </div>
    //     </div>
    //   </div>

    //   {/* Bottom Bar */}
    //   <div className="bg-[#006bb0] py-6 mt-12">
    //     <div className="container mx-auto flex flex-col md:flex-row justify-between items-center px-4 text-base">
    //       <p className="text-center md:text-left">
    //         Copyright © {new Date().getFullYear()}. All rights reserved
    //       </p>
    //     </div>
    //   </div>
    // </footer>



    <footer className="w-full bg-[#F1F9FF] border-t border-[#a7deff] mt-[70px] md:mt-[140px]">
      <div className="w-full">
        <div className="pt-[17px] md:pt-[34px]">
          <div className="w-full  mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start gap-8 lg:gap-[68px]">
              {/* Logo */}
              <div className="w-[100px] md:w-[132px] flex-shrink-0">
                <Link to="/">
                  <img
                    src="/images/logo.png"
                    alt="Aani Logo"
                    className="w-full h-auto"
                  />
                </Link>
              </div>

              {/* Footer Content */}
              <div className="flex flex-col md:flex-row justify-between items-start w-full gap-8 md:gap-4">
                {/* Newsletter Section */}
                <div className="flex flex-col gap-2.5 w-full md:w-[52%] text-start">
                  <div className="flex flex-col">
                    <h3 className="text-base md:text-xl font-bold leading-[22px] md:leading-[30px] text-global-2">
                      Newsletter
                    </h3>
                    <p className="text-xs font-medium leading-[18px] text-global-4 mb-1.5">
                      Sign up now to stay fully informed with the latest news and insights.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 w-full md:w-[72%]">
                    <EditText
                      placeholder="Email"
                      className="w-full px-[18px] py-2.5 text-xs font-medium leading-[18px] text-edittext-1 bg-global-3 border border-[#a7deff] rounded-[20px] focus:border-global-1"
                    />
                    <Button
                      className="w-full px-[34px] py-2.5 text-xs font-semibold leading-[18px] rounded-[20px] text-white"
                      onClick={() => navigate('/auth?mode=signup')}
                    >
                      Sign Up
                    </Button>
                  </div>
                </div>

                {/* Solutions Section */}
                <div className="flex flex-col gap-4 w-full md:w-[14%] text-start">
                  <h3 className="text-base md:text-xl font-bold leading-[22px] md:leading-[30px] text-global-2">
                    Solutions
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {menuItems.flatMap((item) => item.items || []).slice(0, 4).map((subItem) => (
                      <a
                        key={subItem.title}
                        href={subItem.url}
                        className="text-sm font-medium leading-[21px] text-global-4 hover:text-global-2"
                      >
                        {subItem.title}
                      </a>
                    ))}
                  </div>
                </div>

                {/* Legal Section */}
                <div className="flex flex-col gap-4 w-full md:w-[16%] text-start">
                  <h3 className="text-base md:text-xl font-bold leading-[22px] md:leading-[30px] text-global-2">
                    Legal
                  </h3>
                  <ul className="flex flex-col gap-2.5">
                    <li>
                      <a href="/terms" className="text-sm font-medium leading-[21px] text-global-4 hover:text-global-1 transition-colors">
                        Terms of Service
                      </a>
                    </li>
                    <li>
                      <a href="/privacy" className="text-sm font-medium leading-[21px] text-global-4 hover:text-global-1 transition-colors">
                        Privacy Policy
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="w-full bg-[#CFEBFF] p-3 mt-[34px] md:mt-[68px] items-start">
          <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-[10px] font-medium leading-[15px] text-global-4 text-center md:text-left">
                Copyright@2025. All rights reserved
              </p>
              {/* <div className="flex gap-2.5 items-center">
                <img src="/images/img_vector.svg" alt="Social Media" className="w-[22px] h-[22px]" />
                <img src="/images/img_vector_gray_700.svg" alt="Social Media" className="w-[22px] h-[22px]" />
                <img src="/images/img_vector_gray_700_22x22.svg" alt="Social Media" className="w-[22px] h-[22px]" />
                <img src="/images/img_vector_22x22.svg" alt="Social Media" className="w-[22px] h-[22px]" />
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
