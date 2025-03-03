
import { corsHeaders } from "../utils/cors.ts";

export async function createStripeCustomer(email: string, userId: string, stripeApiKey: string) {
  console.log("Creating new Stripe customer for user:", userId);
  
  try {
    // Create customer in Stripe
    const customerResponse = await fetch('https://api.stripe.com/v1/customers', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeApiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'email': email,
        'metadata[user_id]': userId,
      }).toString(),
    });
    
    const customerResult = await customerResponse.json();
    
    if (!customerResponse.ok) {
      console.error('Stripe customer creation error:', customerResult);
      throw new Error(`Stripe error: ${customerResult.error?.message || 'Unknown error'}`);
    }
    
    return customerResult.id;
  } catch (error) {
    console.error("Error creating Stripe customer:", error.message);
    throw error;
  }
}

export async function createBillingPortalSession(customerId: string, returnUrl: string, stripeApiKey: string) {
  console.log("Creating Stripe billing portal session");
  
  try {
    const response = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeApiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'customer': customerId,
        'return_url': returnUrl,
      }).toString(),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Stripe error:', result);
      throw new Error(`Stripe error: ${result.error?.message || 'Unknown error'}`);
    }

    console.log("Billing portal session created successfully");
    return result;
  } catch (error) {
    console.error("Error creating billing portal session:", error);
    throw error;
  }
}

export function createSuccessResponse(url: string) {
  return new Response(
    JSON.stringify({ url }),
    {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
      status: 200,
    }
  );
}

export function createErrorResponse(error: string) {
  return new Response(
    JSON.stringify({ error }),
    {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
      status: 400,
    }
  );
}
