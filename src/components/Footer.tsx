
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="mt-24 border-t bg-white/80 backdrop-blur-md">
      <div className="container mx-auto py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <img 
              src="/lovable-uploads/f8169f81-5efb-4871-b9d8-de2aef806a20.png" 
              alt="Cheslin Logo" 
              className="h-4 w-auto" 
            />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Cheslin. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="link" className="text-sm text-muted-foreground p-0 h-auto" asChild>
              <Link to="/terms">Terms of Service</Link>
            </Button>
            <Button variant="link" className="text-sm text-muted-foreground p-0 h-auto" asChild>
              <a 
                href="https://docs.google.com/document/d/12XlGM9ng9kBxBNdKgcej1SRTYCIq9eg-78fADukQ4Cg/edit?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy Policy
              </a>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
