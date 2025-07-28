
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="bg-gradient-to-b from-white to-[#0089dc] text-slate-300 px-4 py-12 pb-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-start container">
        <div className="space-y-4">
          <img src="/images/logo.png" alt="ääni Logo" className="h-20 mb-2" />
          <ul className="space-y-2 mt-4">
            <li>
              <Button
                className="bg-[#0089dc] btn-lg text-white hover:bg-[#007cc7] w-[70%] mt-[30px]"
                size="sm"
                onClick={() => navigate('/auth?mode=signup')}
              >
                Create an Account
              </Button>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-black">Solutions</h3>
          <ul className="space-y-2 text-black">
            <li>
              <Link to="/restaurant-solution" className="hover:text-white transition-colors">
                For Restaurants
              </Link>
            </li>
            <li>
              <Link to="/real-estate-solution" className="hover:text-white transition-colors">
                For Real Estate
              </Link>
            </li>
            <li>
              <Link to="/trades-solution" className="hover:text-white transition-colors">
                For Trades
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-black">Legal</h3>
          <ul className="space-y-2 text-black">
            <li>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 container flex flex-col md:flex-row justify-between bg-transparent items-center gap-4 bg-slate-700 text-white px-6 py-4 rounded-md">
        <div className="text-center md:text-left space-y-1">
          <h2 className="text-sm pb-2">Copyright © {new Date().getFullYear()}. All rights reserved.</h2>
          <a
            href="https://your-agency-link.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 text-sm hover:underline"
          >
            Website Development By Cadmus Copy
          </a>
        </div>
      </div>

    </footer>

  );
}
