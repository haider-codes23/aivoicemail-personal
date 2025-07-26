
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="mt-24 border-t bg-white/80 backdrop-blur-md left-0 right-0">
      <div className="container mx-auto py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <img 
              src="/images/logo.png" 
              alt="ääni Logo" 
              className="h-8" 
            />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} ääni. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="link" className="text-sm text-muted-foreground p-0 h-auto" asChild>
              <Link to="/terms">Terms of Service</Link>
            </Button>
            <Button variant="link" className="text-sm text-muted-foreground p-0 h-auto" asChild>
              <Link to="/privacy">Privacy Policy</Link>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
