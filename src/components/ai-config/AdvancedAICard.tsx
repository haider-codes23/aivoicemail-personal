
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface AdvancedAICardProps {
  disabled?: boolean;
}

export function AdvancedAICard({ disabled }: AdvancedAICardProps) {
  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Advanced AI Configuration</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Coming soon - Advanced AI features and customization options
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <Button 
          disabled={true || disabled}
          className="w-full bg-secondary text-secondary-foreground"
        >
          Coming Soon
        </Button>
      </CardContent>
    </Card>
  );
}
