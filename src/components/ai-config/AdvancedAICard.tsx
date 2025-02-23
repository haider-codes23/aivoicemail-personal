
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CalendarIcon } from "lucide-react";

interface AdvancedAICardProps {
  disabled?: boolean;
}

export function AdvancedAICard({ disabled }: AdvancedAICardProps) {
  const handleBookExpert = () => {
    window.location.href = "https://calendly.com/cheslin/advanced-ai-configuration";
  };

  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Advanced AI Configuration</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Expert setup and personalized integration with your systems
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            whileHover={{ scale: 1.05 }} 
            className="glass flex items-center justify-center p-4 rounded-xl"
          >
            <img 
              src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" 
              alt="HubSpot Logo" 
              className="h-8 w-auto object-contain" 
            />
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.05 }} 
            className="glass flex items-center justify-center p-4 rounded-xl"
          >
            <img 
              src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png" 
              alt="OpenTable Logo" 
              className="h-8 w-auto object-contain" 
            />
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.05 }} 
            className="glass flex items-center justify-center p-4 rounded-xl"
          >
            <img 
              src="/lovable-uploads/cae02891-984b-4cb9-b369-63f2fd26cadf.png" 
              alt="CargoWise Logo" 
              className="h-12 w-auto object-contain" 
            />
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.05 }} 
            className="glass flex items-center justify-center p-4 rounded-xl bg-slate-50"
          >
            <span className="text-sm text-slate-600">and more...</span>
          </motion.div>
        </div>

        <Button 
          disabled={disabled}
          onClick={handleBookExpert}
          className="w-full bg-primary text-primary-foreground"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          Book Expert Configuration
        </Button>
      </CardContent>
    </Card>
  );
}
