
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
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
            <h3 className="text-lg font-semibold text-white">Resources</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/help" className="hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Legal</h3>
            <ul className="space-y-2">
              <li>
                <a 
                  href="https://docs.google.com/document/d/12XlGM9ng9kBxBNdKgcej1SRTYCIq9eg-78fADukQ4Cg/edit?usp=sharing" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-800">
          <p className="text-center text-sm">
            © {new Date().getFullYear()} Cheslin. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
