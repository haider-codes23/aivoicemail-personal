
// This edge function tests call reporting to Stripe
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
    const callId = body.callId;
    
    if (!callId) {
      throw new Error('No call ID provided');
    }
    
    console.log(`Testing call reporting for call ID: ${callId}`);
    
    // Initialize Supabase with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get the call record
    console.log(`Fetching call record for ID: ${callId}`);
    const { data: callRecord, error: callError } = await supabase
      .from('calls')
      .select('*')
      .eq('id', callId)
      .single();
      
    if (callError || !callRecord) {
      const errorMsg = `Could not find call with ID: ${callId}`;
      console.error(errorMsg, callError);
      throw new Error(errorMsg);
    }
    
    console.log(`Found call record:`, callRecord);
    
    // Get the user associated with this call
    let userId = callRecord.user_id;
    console.log(`Initial user ID from record: ${userId || 'not set'}`);
    
    if (!userId) {
      // Try to get the user from the cheslin_phone_number
      if (callRecord.cheslin_phone_number) {
        console.log(`Looking up user by phone number: ${callRecord.cheslin_phone_number}`);
        const { data: userData, error: userError } = await supabase
          .from('user_settings')
          .select('user_id')
          .eq('cheslin_phone_number', callRecord.cheslin_phone_number)
          .single();
          
        if (userError || !userData) {
          const errorMsg = `Could not find user for phone number: ${callRecord.cheslin_phone_number}`;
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
    
    // Get the user's Stripe customer ID and subscription status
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
      const message = `User ${userId} is not on an active subscription. Status: ${subscriptionStatus}`;
      console.log(message);
      
      // Check subscription status directly in Stripe to see if it matches our database
      console.log(`Checking subscription status directly in Stripe for customer: ${stripeCustomerId}`);
      const stripe = new Stripe(stripeApiKey);
      const { data: subscriptions } = await stripe.subscriptions.list({
        customer: stripeCustomerId,
        limit: 5
      });
      
      console.log(`Found ${subscriptions?.length || 0} subscription(s) in Stripe`);
      
      if (subscriptions && subscriptions.length > 0) {
        console.log(`Stripe subscription details:`, subscriptions.map(sub => ({
          id: sub.id,
          status: sub.status,
          current_period_end: new Date(sub.current_period_end * 1000).toISOString()
        })));
      }
      
      // Return success response but note we didn't report to Stripe
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Test call reporting completed',
          result: {
            success: true,
            message: 'Call not reported to Stripe - user not on active subscription',
            database_status: subscriptionStatus,
            stripe_subscriptions: subscriptions?.map(sub => ({
              id: sub.id,
              status: sub.status
            }))
          }
        }),
        { 
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json' 
          } 
        }
      );
    }
    
    // Initialize Stripe with API key
    const stripe = new Stripe(stripeApiKey);
    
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
      console.log(`Subscription items:`, subscription.items.data.map(item => ({
        id: item.id,
        price_id: item.price?.id,
        metadata: item.price?.metadata
      })));
      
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
    const minutesUsed = Math.ceil(callRecord.call_length || 0);
    
    // This is a test function, so we just simulate the usage reporting
    console.log(`Would report ${minutesUsed} minutes for call ${callRecord.id} to Stripe for customer ${stripeCustomerId}`);
    
    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Test call reporting completed',
        result: {
          success: true,
          message: `Would report ${minutesUsed} minutes to Stripe`,
          stripeCustomerId,
          subscriptionStatus,
          minutesUsed,
          minutesItemId: minutesItem.id
        }
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error) {
    console.error('Error testing call reporting:', error);
    
    // Return error response
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Error testing call reporting'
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
