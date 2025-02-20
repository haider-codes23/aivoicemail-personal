
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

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

    // Get API key directly from environment variables
    const apiKey = Deno.env.get('BLAND_AI_API_KEY')
    if (!apiKey) {
      console.error('API key not found in environment variables')
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log('API key found in environment variables')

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

    console.log('Making request to Bland AI with payload:', JSON.stringify(requestPayload))

    // Make the API call
    const response = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': apiKey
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
