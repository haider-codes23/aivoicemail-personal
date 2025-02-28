
// Follow this setup guide to integrate the Deno runtime with Supabase
// https://supabase.com/docs/guides/functions/connect-to-supabase

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.33.1";
import Stripe from "https://esm.sh/stripe@11.17.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Stripe and Supabase clients
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });
    
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    const { action, userId } = await req.json();

    // Get the user's information
    const { data: userSettings, error: userError } = await supabaseClient
      .from('user_settings')
      .select('stripe_customer_id, cheslin_phone_number')
      .eq('user_id', userId)
      .single();

    if (userError) {
      return new Response(JSON.stringify({ error: "User not found" }), { 
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // Create or retrieve Stripe customer
    let customerId = userSettings.stripe_customer_id;
    
    if (!customerId) {
      // Get user profile information
      const { data: profile } = await supabaseClient
        .from('profiles')
        .select('first_name, last_name, id')
        .eq('id', userId)
        .single();
      
      // Get user email from auth.users
      const { data: authUser } = await supabaseClient.auth.admin.getUserById(userId);
      
      // Create a new customer in Stripe
      const customer = await stripe.customers.create({
        email: authUser?.user?.email,
        name: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() : undefined,
        metadata: {
          userId: userId,
        },
      });
      
      customerId = customer.id;
      
      // Save the customer ID in our database
      await supabaseClient
        .from('user_settings')
        .update({ stripe_customer_id: customerId })
        .eq('user_id', userId);
    }

    // Handle different actions
    let responseData = {};
    
    switch (action) {
      case 'getCustomer':
        const customer = await stripe.customers.retrieve(customerId);
        responseData = { customer };
        break;
        
      case 'createSubscription':
        const { priceId } = await req.json();
        
        // Create the subscription
        const subscription = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: priceId }],
          payment_behavior: 'default_incomplete',
          expand: ['latest_invoice.payment_intent'],
        });
        
        // Save the subscription ID in our database
        await supabaseClient
          .from('user_settings')
          .update({ 
            stripe_subscription_id: subscription.id,
            subscription_status: subscription.status
          })
          .eq('user_id', userId);
        
        responseData = {
          subscriptionId: subscription.id,
          clientSecret: subscription.latest_invoice.payment_intent.client_secret,
        };
        break;
        
      case 'getSubscription':
        // Get the current subscription
        const { data: settings } = await supabaseClient
          .from('user_settings')
          .select('stripe_subscription_id')
          .eq('user_id', userId)
          .single();
          
        if (settings?.stripe_subscription_id) {
          const subscriptionData = await stripe.subscriptions.retrieve(settings.stripe_subscription_id);
          responseData = { subscription: subscriptionData };
        } else {
          responseData = { subscription: null };
        }
        break;
        
      case 'reportUsage':
        const { callId, callLength } = await req.json();
        
        // Get the subscription
        const { data: subSettings } = await supabaseClient
          .from('user_settings')
          .select('stripe_subscription_id')
          .eq('user_id', userId)
          .single();
          
        if (!subSettings?.stripe_subscription_id) {
          return new Response(
            JSON.stringify({ error: "No active subscription found" }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        // Get the subscription items
        const subItems = await stripe.subscriptionItems.list({
          subscription: subSettings.stripe_subscription_id,
        });
        
        if (subItems.data.length === 0) {
          return new Response(
            JSON.stringify({ error: "No subscription items found" }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        // Report the usage
        const usageRecord = await stripe.subscriptionItems.createUsageRecord(
          subItems.data[0].id,
          {
            quantity: Math.ceil(callLength),  // Round up to nearest minute
            timestamp: 'now',
            action: 'increment',
          }
        );
        
        // Record the usage report in our database
        await supabaseClient
          .from('stripe_usage_reports')
          .insert({
            user_id: userId,
            call_id: callId,
            call_length: callLength,
            stripe_usage_record_id: usageRecord.id,
          });
          
        responseData = { usageRecord };
        break;
        
      case 'createCheckoutSession':
        const { priceId: checkoutPriceId, successUrl, cancelUrl } = await req.json();
        
        const session = await stripe.checkout.sessions.create({
          customer: customerId,
          line_items: [{ price: checkoutPriceId, quantity: 1 }],
          mode: 'subscription',
          success_url: successUrl,
          cancel_url: cancelUrl,
        });
        
        responseData = { sessionId: session.id, url: session.url };
        break;
        
      case 'createPortalSession':
        const { returnUrl } = await req.json();
        
        const portalSession = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: returnUrl,
        });
        
        responseData = { url: portalSession.url };
        break;
        
      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

    return new Response(JSON.stringify(responseData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("Stripe function error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
