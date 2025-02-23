
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export function AdvancedAICard() {
  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Advanced AI Agent</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Get expert help with advanced AI configuration
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-6">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Our AI assistant can integrate directly with your booking systems, automatically adding reservations and updating your CRM in real-time. We support major platforms including:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <motion.div whileHover={{ scale: 1.05 }} className="glass flex items-center justify-center p-4 rounded-xl">
              <img src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png" alt="OpenTable Logo" className="h-8 w-auto object-contain" />
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} className="glass flex items-center justify-center p-4 rounded-xl">
              <img src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" alt="HubSpot Logo" className="h-8 w-auto object-contain" />
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} className="glass flex items-center justify-center p-4 rounded-xl col-span-2 md:col-span-1">
              <img src="/lovable-uploads/cae02891-984b-4cb9-b369-63f2fd26cadf.png" alt="CargoWise Logo" className="h-12 w-auto object-contain" />
            </motion.div>
          </div>
        </div>
        <Button
          className="w-full text-xs md:text-sm"
          onClick={() => window.open("https://cal.com/cheslin/15min", "_blank")}
        >
          Book a Guided Configuration
        </Button>
      </CardContent>
    </Card>
  );
}
