
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting bland-ai-call function')
    
    // Create Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Parse request body and log it
    const body = await req.json()
    console.log('Request body:', JSON.stringify(body))
    const { phoneNumber } = body

    if (!phoneNumber) {
      console.error('No phone number provided')
      return new Response(
        JSON.stringify({ error: 'Phone number is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Get the API key from secrets table
    console.log('Fetching API key from secrets table')
    const { data: secretData, error: secretError } = await supabase
      .from('secrets')
      .select('value')
      .eq('name', 'BLAND_AI_API_KEY')
      .single()

    if (secretError || !secretData?.value) {
      console.error('Error fetching API key:', secretError)
      return new Response(
        JSON.stringify({ error: 'Failed to retrieve API key', details: secretError }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log('Making request to Bland AI API')
    const requestPayload = {
      phone_number: phoneNumber,
      from: null,
      task: "",
      model: "base",
      language: "en",
      voice: "nat",
      voice_settings: {},
      pathway_id: "b3c7c66d-7888-4882-8889-7b842eaa2aaf",
      local_dialing: false,
      max_duration: 12,
      answered_by_enabled: false,
      wait_for_greeting: true,
      noise_cancellation: true,
      record: false,
      amd: false,
      interruption_threshold: 100,
      voicemail_message: "Hey, Cheslin here. Just making the call you requested. Feel free to dispatch it again.",
      temperature: null,
      transfer_phone_number: null,
      transfer_list: {},
      metadata: null,
      pronunciation_guide: [],
      start_time: null,
      background_track: "cafe",
      request_data: {},
      tools: null,
      dynamic_data: [],
      analysis_preset: null,
      analysis_schema: {},
      webhook: null,
      calendly: {},
      timezone: "Europe/London"
    }

    console.log('Request payload:', JSON.stringify(requestPayload))

    const blandAIResponse = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': secretData.value
      },
      body: JSON.stringify(requestPayload)
    })

    // Log the raw response for debugging
    const responseText = await blandAIResponse.text()
    console.log('Raw Bland AI response:', responseText)

    if (!blandAIResponse.ok) {
      console.error('Bland AI API error:', {
        status: blandAIResponse.status,
        statusText: blandAIResponse.statusText,
        response: responseText
      })
      
      return new Response(
        JSON.stringify({ 
          error: 'Failed to initiate call', 
          status: blandAIResponse.status,
          details: responseText
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: blandAIResponse.status }
      )
    }

    // Parse the response text as JSON
    let result
    try {
      result = JSON.parse(responseText)
    } catch (error) {
      console.error('Failed to parse Bland AI response:', error)
      return new Response(
        JSON.stringify({ error: 'Invalid response from Bland AI API', details: responseText }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log('Bland AI API success response:', result)

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error in bland-ai-call function:', error)
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred', details: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
