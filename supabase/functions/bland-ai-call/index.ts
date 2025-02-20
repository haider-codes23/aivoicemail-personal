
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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { phoneNumber } = await req.json()

    if (!phoneNumber) {
      return new Response(
        JSON.stringify({ error: 'Phone number is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Get the API key from secrets table
    const { data: secretData, error: secretError } = await supabase
      .from('secrets')
      .select('value')
      .eq('name', 'BLAND_AI_API_KEY')
      .single()

    if (secretError || !secretData) {
      console.error('Error fetching API key:', secretError)
      return new Response(
        JSON.stringify({ error: 'Failed to retrieve API key' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const response = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': secretData.value
      },
      body: JSON.stringify({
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
      })
    })

    const result = await response.json()

    if (!response.ok) {
      console.error('Bland AI API error:', result)
      return new Response(
        JSON.stringify({ error: 'Failed to initiate call' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: response.status }
      )
    }

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error in bland-ai-call function:', error)
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
