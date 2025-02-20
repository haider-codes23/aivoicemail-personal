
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
    
    // First, let's check what secrets are available
    const { data: allSecrets, error: listError } = await supabase
      .from('secrets')
      .select('name')
    
    console.log('Available secrets:', allSecrets)
    
    if (listError) {
      console.error('Error listing secrets:', listError)
      return new Response(
        JSON.stringify({ error: 'Failed to list secrets', details: listError }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    // Now try to get our specific secret
    const { data: secretData, error: secretError } = await supabase
      .from('secrets')
      .select('value')
      .eq('name', 'BLAND_AI_API_KEY')
      .maybeSingle()

    console.log('Secret fetch result:', {
      hasData: !!secretData,
      hasError: !!secretError,
      error: secretError
    })

    if (secretError || !secretData?.value) {
      console.error('Error fetching API key:', secretError)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to retrieve API key', 
          details: secretError,
          availableSecrets: allSecrets 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const requestPayload = {
      phone_number: phoneNumber,
      task: "Make a demo call",
      model: "base",
      language: "en",
      voice: "nat",
      pathway_id: "b3c7c66d-7888-4882-8889-7b842eaa2aaf",
      wait_for_greeting: true,
      noise_cancellation: true,
      record: false,
      voicemail_message: "Hey, Cheslin here. Just making the call you requested. Feel free to dispatch it again."
    }

    console.log('Request payload:', JSON.stringify(requestPayload))
    console.log('API Key length:', secretData.value.length)
    console.log('First 4 chars of API key:', secretData.value.substring(0, 4))

    // Make the API call
    const response = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': secretData.value
      },
      body: JSON.stringify(requestPayload)
    })

    // Log response details for debugging
    console.log('Response status:', response.status)
    const responseText = await response.text()
    console.log('Raw response:', responseText)

    // Try to parse the response
    let responseData
    try {
      responseData = JSON.parse(responseText)
      console.log('Parsed response:', responseData)
    } catch (error) {
      console.error('Failed to parse response:', error)
      return new Response(
        JSON.stringify({ 
          error: 'Invalid response from API',
          details: responseText
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500
        }
      )
    }

    if (!response.ok) {
      console.error('API error:', responseData)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to initiate call',
          details: responseData
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: response.status
        }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        data: responseData
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'An unexpected error occurred',
        details: error.message,
        stack: error.stack
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})
