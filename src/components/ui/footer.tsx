
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 px-4 py-12">
      {/* <div className="container mx-auto px-4 py-12"> */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/booking" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Solutions</h3>
            <ul className="space-y-2">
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
            <h3 className="text-lg font-semibold text-white">Legal</h3>
            <ul className="space-y-2">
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
        
        <div className="mt-12 pt-8 border-t border-slate-800">
          <p className="text-center text-sm">
            © {new Date().getFullYear()} ääni. All rights reserved.
          </p>
        </div>
      {/* </div> */}
    </footer>
  );
}
