import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Assuming you have this
import { useNavigate } from "react-router-dom";

export function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="bg-gradient-to-t from-[#005ea8] to-[#66baf0] text-white pt-16 text-base">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 px-4">

        {/* Logo */}
        <div>
          <img src="/images/logo.png" alt="ääni Logo" className="h-20 mb-6" />
        </div>

        {/* Newsletter */}
        <div className="text-start">
          <h3 className="text-2xl font-bold mb-2">Newsletter</h3>
          <p className="text-base mb-5 text-white/90 font-semibold">
            Sign up now to stay fully informed with the latest news and insights.
          </p>
          <div className="w-full mb-4">
            <Input
              type="email"
              placeholder="Email"
              className="rounded px-4 py-3 text-black text-base w-full"
            />
          </div>
          <div>
            <Button className="bg-[#006bb0] hover:bg-[#006bb0] px-6 py-3 text-base w-[25%]" onClick={() => navigate('/auth?mode=signup')}>Sign Up</Button>
          </div>
        </div>

        {/* Solutions & Legal */}
        <div className="flex justify-between text-base text-white/90 text-start">
          <div>
            <h3 className="font-semibold text-white text-2xl mb-3 font-semibold">Solutions</h3>
            <ul className="space-y-2">
              <li><Link to="/restaurant-solution" className="hover:underline font-semibold">For Restaurant</Link></li>
              <li><Link to="/real-estate-solution" className="hover:underline font-semibold">For Real Estate</Link></li>
              <li><Link to="/trades-solution" className="hover:underline font-semibold">For Trades</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white text-2xl mb-3">Legal</h3>
            <ul className="space-y-2">
              <li><Link to="/terms" className="hover:underline font-semibold">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:underline font-semibold">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#006bb0] py-6 mt-12">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center px-4 text-base">
          <p className="text-center md:text-left">
            Copyright © {new Date().getFullYear()}. All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
