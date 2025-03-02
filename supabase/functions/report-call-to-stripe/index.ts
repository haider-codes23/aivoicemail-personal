import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'
import { stripe } from 'https://esm.sh/stripe@13.4.0'

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Handle CORS preflight requests
function handleCors() {
  return new Response(null, {
    headers: corsHeaders,
    status: 204,
  })
}

// Add CORS headers to the response
function addCorsHeaders(response: Response) {
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  return response
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return handleCors()
  }

  try {
    // Initialize Stripe with the API key from environment variable
    const stripeApiKey = Deno.env.get('STRIPE_API_KEY')
    if (!stripeApiKey) {
      throw new Error('STRIPE_API_KEY environment variable not set')
    }
    const stripeClient = new stripe(stripeApiKey)

    // Get the Supabase admin credentials for database access
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase credentials not found')
    }

    // Create a Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Parse the request body
    const requestData = await req.json()
    const record = requestData.record
    
    // Validate the call record
    if (!record || !record.id || !record.cheslin_phone_number || !record.call_length) {
      console.error('Invalid call record:', record)
      throw new Error('Invalid call record data')
    }

    // Log the received data
    console.log('Processing call record:', {
      id: record.id,
      cheslin_phone_number: record.cheslin_phone_number,
      call_length: record.call_length
    })

    // Fetch the user's Stripe customer ID from user_settings
    const { data: userSettings, error: userError } = await supabase
      .from('user_settings')
      .select('user_id, stripe_customer_id')
      .eq('cheslin_phone_number', record.cheslin_phone_number)
      .single()

    if (userError || !userSettings) {
      console.error('Error fetching user settings:', userError)
      throw new Error(`User settings not found for phone: ${record.cheslin_phone_number}`)
    }

    if (!userSettings.stripe_customer_id) {
      console.error('No Stripe customer ID found for user:', userSettings.user_id)
      throw new Error('User does not have a Stripe customer ID')
    }

    console.log('Found Stripe customer ID:', userSettings.stripe_customer_id)

    // Get current timestamp in Unix time (seconds)
    const timestamp = Math.floor(Date.now() / 1000)

    // Report the metering event to Stripe
    const meterEvent = await stripeClient.meterEvents.create({
      event_name: 'cheslin_credits',
      timestamp: timestamp,
      payload: {
        stripe_customer_id: userSettings.stripe_customer_id,
        value: parseFloat(record.call_length)
      }
    })

    console.log('Successfully reported meter event to Stripe:', meterEvent)

    // Store the report in the stripe_usage_reports table for record keeping
    const { data: reportRecord, error: reportError } = await supabase
      .from('stripe_usage_reports')
      .insert({
        call_id: record.id,
        call_length: record.call_length,
        user_id: userSettings.user_id,
        stripe_usage_record_id: meterEvent.id
      })

    if (reportError) {
      console.error('Error inserting usage report record:', reportError)
      // Continue execution even if report recording fails
    }

    return addCorsHeaders(
      new Response(
        JSON.stringify({
          success: true,
          message: 'Call usage reported to Stripe successfully',
          meter_event_id: meterEvent.id
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    )
  } catch (error) {
    console.error('Error processing call report:', error)
    
    return addCorsHeaders(
      new Response(
        JSON.stringify({
          success: false,
          error: error.message || 'Unknown error occurred'
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    )
  }
})
