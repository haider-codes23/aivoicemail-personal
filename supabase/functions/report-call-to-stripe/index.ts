
// This edge function reports call usage to Stripe for billing purposes

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';
import Stripe from 'https://esm.sh/stripe@12.0.0';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get environment variables
    const stripeApiKey = Deno.env.get('STRIPE_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!stripeApiKey || !supabaseUrl || !supabaseServiceKey) {
      const errorMsg = 'Missing required environment variables';
      console.error(errorMsg);
      throw new Error(errorMsg);
    }

    // Parse the request body
    const body = await req.json();
    console.log('Received request body:', JSON.stringify(body));
    
    // Extract the call record
    const record = body.record;
    if (!record || !record.id || !record.call_length) {
      const errorMsg = 'Invalid call record received';
      console.error(errorMsg, record);
      throw new Error(errorMsg);
    }
    
    console.log(`Processing call ID: ${record.id} with length: ${record.call_length}`);
    
    // Initialize Supabase with service role key and Stripe
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const stripe = new Stripe(stripeApiKey);
    
    // Get the user associated with this call
    let userId = record.user_id;
    console.log(`Initial user ID from record: ${userId || 'not set'}`);
    
    if (!userId) {
      // Try to get the user from the cheslin_phone_number
      if (record.cheslin_phone_number) {
        console.log(`Looking up user by phone number: ${record.cheslin_phone_number}`);
        const { data: userData, error: userError } = await supabase
          .from('user_settings')
          .select('user_id')
          .eq('cheslin_phone_number', record.cheslin_phone_number)
          .single();
          
        if (userError || !userData) {
          const errorMsg = `Could not find user for phone number: ${record.cheslin_phone_number}`;
          console.error(errorMsg, userError);
          throw new Error(errorMsg);
        }
        
        userId = userData.user_id;
        console.log(`Found user by phone number: ${userId}`);
      } else {
        const errorMsg = 'No user ID or phone number associated with call';
        console.error(errorMsg);
        throw new Error(errorMsg);
      }
    }
    
    // Get the user's Stripe customer ID
    console.log(`Fetching user settings for user: ${userId}`);
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('stripe_customer_id, subscription_status')
      .eq('user_id', userId)
      .single();
      
    if (settingsError || !userSettings) {
      const errorMsg = `Could not find user settings for user: ${userId}`;
      console.error(errorMsg, settingsError);
      throw new Error(errorMsg);
    }
    
    const stripeCustomerId = userSettings.stripe_customer_id;
    const subscriptionStatus = userSettings.subscription_status;
    
    console.log(`User ${userId} - Stripe customer ID: ${stripeCustomerId || 'not set'}, Subscription status: ${subscriptionStatus || 'not set'}`);
    
    if (!stripeCustomerId) {
      const errorMsg = `No Stripe customer ID for user: ${userId}`;
      console.error(errorMsg);
      throw new Error(errorMsg);
    }
    
    // Skip reporting if the user isn't on a paid plan
    if (subscriptionStatus !== 'active' && subscriptionStatus !== 'trialing') {
      console.log(`User ${userId} is not on an active subscription. Status: ${subscriptionStatus}`);
      
      // Return success response but note we didn't report to Stripe
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Call not reported to Stripe - user not on active subscription',
        }),
        { 
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json' 
          } 
        }
      );
    }
    
    // Get the Stripe subscription items to report usage against
    console.log(`Fetching Stripe subscriptions for customer: ${stripeCustomerId}`);
    const { data: subscriptions } = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      status: 'active',
      expand: ['data.items']
    });
    
    if (!subscriptions || subscriptions.data.length === 0) {
      const errorMsg = `No active subscriptions found for customer: ${stripeCustomerId}`;
      console.error(errorMsg);
      throw new Error(errorMsg);
    }
    
    console.log(`Found ${subscriptions.data.length} active subscription(s)`);
    
    // Find the minutes item in the subscription
    const subscription = subscriptions.data[0];
    let minutesItem;
    
    if (subscription.items && subscription.items.data) {
      minutesItem = subscription.items.data.find(item => 
        item.price && 
        item.price.metadata && 
        item.price.metadata.usage_type === 'minutes'
      );
    }
    
    if (!minutesItem) {
      const errorMsg = 'Could not find minutes usage item in subscription';
      console.error(errorMsg, subscription.items?.data);
      throw new Error(errorMsg);
    }
    
    console.log(`Found minutes item with ID: ${minutesItem.id}`);
    
    // Calculate minutes used (call_length is already in minutes with decimals)
    const minutesUsed = Math.ceil(record.call_length);
    
    console.log(`Reporting ${minutesUsed} minutes for call ${record.id} to Stripe for customer ${stripeCustomerId}`);
    
    // Create a usage record in Stripe
    const usageRecord = await stripe.subscriptionItems.createUsageRecord(
      minutesItem.id,
      {
        quantity: minutesUsed,
        timestamp: Math.floor(Date.now() / 1000),
        action: 'increment'
      }
    );
    
    console.log('Successfully created Stripe usage record:', usageRecord);
    
    // Record the usage report in our database
    console.log(`Recording usage report in database for call: ${record.id}`);
    const { data: reportData, error: reportError } = await supabase
      .from('stripe_usage_reports')
      .insert({
        call_id: record.id,
        user_id: userId,
        call_length: record.call_length,
        stripe_usage_record_id: usageRecord.id
      });
      
    if (reportError) {
      console.error('Error recording usage report:', reportError);
      // Continue anyway as the Stripe report was successful
    } else {
      console.log('Successfully recorded usage report in database');
    }
    
    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: `Reported ${minutesUsed} minutes to Stripe`,
        usage_record_id: usageRecord.id
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error) {
    console.error('Error reporting usage to Stripe:', error);
    
    // Return error response
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Error reporting usage to Stripe'
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});
