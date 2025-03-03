
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export function CreateStripeCustomerButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleClick = async () => {
    if (!user) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to create a Stripe customer",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Call the edge function directly for testing
      const response = await fetch(
        'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user: {
              id: user.id,
              email: user.email,
              first_name: user.user_metadata?.first_name || '',
              last_name: user.user_metadata?.last_name || '',
              company_name: user.user_metadata?.company_name || ''
            }
          })
        }
      );

      const result = await response.json();
      
      if (response.ok && result.success) {
        toast({
          title: "Success",
          description: `Stripe customer created with ID: ${result.customer_id}`,
        });
      } else {
        toast({
          title: "Error",
          description: result.error || result.message || "Failed to create Stripe customer",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error creating Stripe customer:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleClick}
      disabled={isLoading}
      variant="secondary"
      size="sm"
    >
      {isLoading ? 'Creating...' : 'Create Stripe Customer'}
    </Button>
  );
}
