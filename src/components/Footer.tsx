
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="mt-24 border-t bg-white/80 backdrop-blur-md left-0 right-0">
      <div className="container mx-auto py-8 text-start">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          {/* Left section - 6 columns */}
          <div className="md:w-1/2 w-full flex gap-2 text-start">
            <img
              src="/images/logo.png"
              alt="ääni Logo"
              className="h-8"
            />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} ääni. All rights reserved.
            </p>
          </div>

          {/* Middle section - 3 columns */}
          <div className="md:w-1/4 w-full">
            <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Links</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li><Link to="/terms" className="hover:underline">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:underline">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Right section - 3 columns */}
          <div className="md:w-1/4 w-full">
            <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Contact</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>Email: support@aani.com</li>
              <li>Phone: +91 12345 67890</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>

  );
}

export default Footer;
