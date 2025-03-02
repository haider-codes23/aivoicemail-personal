
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'

// Define CORS headers for browser access
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Handle CORS preflight requests
export const corsResponse = () => {
  return new Response(null, {
    headers: corsHeaders,
    status: 204,
  })
}

export const addCorsHeaders = (response: Response) => {
  // Add CORS headers to the response
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  return response
}

interface WebhookPayload {
  record: {
    id: string
    call_id: string
    call_length: number
    cheslin_phone_number: string
    created_at: string
    from_number: string
    user_id: string | null
  }
  type: string
  table: string
  schema: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return corsResponse()
  }

  try {
    // Get environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const stripeApiKey = Deno.env.get('STRIPE_API_KEY')

    if (!supabaseUrl || !supabaseServiceRoleKey || !stripeApiKey) {
      throw new Error('Missing environment variables')
    }

    // Initialize Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

    // Parse the request body
    const payload: WebhookPayload = await req.json()
    const { record } = payload

    console.log(`Processing call record: ${record.id}`)
    
    if (!record || !record.call_length || record.call_length <= 0) {
      throw new Error('Invalid call record or call_length')
    }

    // Get the user's stripe_customer_id from user_settings
    const { data: userSettings, error: userSettingsError } = await supabase
      .from('user_settings')
      .select('stripe_customer_id')
      .eq('cheslin_phone_number', record.cheslin_phone_number)
      .single()

    if (userSettingsError) {
      throw new Error(`Error fetching user settings: ${userSettingsError.message}`)
    }

    if (!userSettings || !userSettings.stripe_customer_id) {
      console.log(`No Stripe customer ID found for phone number: ${record.cheslin_phone_number}`)
      return addCorsHeaders(new Response(
        JSON.stringify({ success: false, message: 'No Stripe customer ID found' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ))
    }

    console.log(`Found Stripe customer ID: ${userSettings.stripe_customer_id}`)

    // Get current timestamp
    const timestamp = Math.floor(Date.now() / 1000)

    // Build the request to Stripe
    const stripeUrl = 'https://api.stripe.com/v1/billing/meter_events'
    const formData = new URLSearchParams()
    formData.append('event_name', 'cheslin_credits')
    formData.append('timestamp', timestamp.toString())
    formData.append('payload[stripe_customer_id]', userSettings.stripe_customer_id)
    formData.append('payload[value]', record.call_length.toString())

    // Make the request to Stripe API
    console.log(`Sending usage data to Stripe: ${record.call_length} minutes for customer ${userSettings.stripe_customer_id}`)
    const stripeResponse = await fetch(stripeUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeApiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    })

    // Check the Stripe response
    const stripeData = await stripeResponse.json()
    if (!stripeResponse.ok) {
      console.error('Stripe API error:', stripeData)
      throw new Error(`Stripe API error: ${stripeData.error?.message || 'Unknown error'}`)
    }

    console.log('Successfully reported usage to Stripe:', stripeData)

    // Log the usage report in our database
    const { data: usageReport, error: usageReportError } = await supabase
      .from('stripe_usage_reports')
      .insert({
        call_id: record.id,
        call_length: record.call_length,
        user_id: record.user_id || userSettings.user_id,
        stripe_usage_record_id: stripeData.id || null
      })
      .select()
      .single()

    if (usageReportError) {
      console.error('Error recording usage report:', usageReportError)
    } else {
      console.log('Usage report recorded:', usageReport)
    }

    return addCorsHeaders(new Response(
      JSON.stringify({ success: true, data: stripeData }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    ))
  } catch (error) {
    console.error('Error processing request:', error)
    return addCorsHeaders(new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    ))
  }
})
