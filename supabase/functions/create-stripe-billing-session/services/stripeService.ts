
import { corsHeaders } from "../utils/cors.ts";

export async function createStripeCustomer(email: string, userId: string, stripeApiKey: string) {
  console.log("Creating new Stripe customer for user:", userId);
  
  try {
    // Create customer in Stripe
    console.log("Making Stripe API request to create customer");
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
    console.log("Stripe API response status:", customerResponse.status);
    
    if (!customerResponse.ok) {
      console.error('Stripe customer creation error:', customerResult);
      throw new Error(`Stripe error: ${customerResult.error?.message || 'Unknown error'}`);
    }
    
    console.log("Customer created successfully with ID:", customerResult.id);
    return customerResult.id;
  } catch (error) {
    console.error("Error creating Stripe customer:", error.message);
    console.error("Error stack:", error.stack);
    throw error;
  }
}

export async function createBillingPortalSession(customerId: string, returnUrl: string, stripeApiKey: string) {
  console.log("Creating Stripe billing portal session");
  
  try {
    console.log("Making Stripe API request for billing portal session");
    console.log("Customer ID:", customerId);
    console.log("Return URL:", returnUrl);
    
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

    console.log("Stripe API response status:", response.status);
    const result = await response.json();

    if (!response.ok) {
      console.error('Stripe error:', result);
      console.error('Error details:', JSON.stringify(result.error || {}));
      throw new Error(`Stripe error: ${result.error?.message || 'Unknown error'}`);
    }

    console.log("Billing portal session created successfully");
    console.log("Session URL available:", !!result.url);
    return result;
  } catch (error) {
    console.error("Error creating billing portal session:", error);
    console.error("Error stack:", error.stack);
    throw error;
  }
}

export function createSuccessResponse(url: string) {
  console.log("Creating success response with URL");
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
  console.log("Creating error response:", error);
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
