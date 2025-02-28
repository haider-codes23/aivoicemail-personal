
// Follow this setup guide to integrate the Deno runtime with Supabase
// https://supabase.com/docs/guides/functions/connect-to-supabase

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.33.1";
import Stripe from "https://esm.sh/stripe@11.17.0";

serve(async (req) => {
  try {
    // Initialize Stripe and Supabase clients
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });
    
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    // Get the signature from the header
    const signature = req.headers.get("stripe-signature");
    
    if (!signature) {
      return new Response(JSON.stringify({ error: "No signature provided" }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get the raw request body
    const body = await req.text();
    
    // Verify the event
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") || "";
    let event;
    
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err.message}`);
      return new Response(JSON.stringify({ error: "Invalid signature" }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Handle the event
    console.log(`Event type: ${event.type}`);
    
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        const subscription = event.data.object;
        
        // Find the user associated with this customer
        const { data: userSettings } = await supabaseClient
          .from('user_settings')
          .select('user_id')
          .eq('stripe_customer_id', subscription.customer)
          .single();
          
        if (userSettings) {
          // Update the subscription status
          await supabaseClient
            .from('user_settings')
            .update({
              stripe_subscription_id: subscription.id,
              subscription_status: subscription.status
            })
            .eq('user_id', userSettings.user_id);
            
          console.log(`Updated subscription status for user: ${userSettings.user_id}`);
        }
        break;
        
      case 'customer.subscription.deleted':
        const canceledSubscription = event.data.object;
        
        // Find the user associated with this customer
        const { data: settings } = await supabaseClient
          .from('user_settings')
          .select('user_id')
          .eq('stripe_customer_id', canceledSubscription.customer)
          .single();
          
        if (settings) {
          // Update the subscription status
          await supabaseClient
            .from('user_settings')
            .update({
              subscription_status: canceledSubscription.status
            })
            .eq('user_id', settings.user_id);
            
          console.log(`Updated subscription status for canceled subscription: ${settings.user_id}`);
        }
        break;
        
      case 'invoice.payment_succeeded':
        // Handle successful payment
        const invoice = event.data.object;
        console.log(`Invoice payment succeeded: ${invoice.id}`);
        break;
        
      case 'invoice.payment_failed':
        // Handle failed payment
        const failedInvoice = event.data.object;
        console.log(`Invoice payment failed: ${failedInvoice.id}`);
        break;
        
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
