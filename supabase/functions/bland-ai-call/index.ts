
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
    
    // Check if required environment variables are set
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    
    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Missing required environment variables')
      throw new Error('Server configuration error')
    }

    // Create Supabase client
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Parse request body
    const requestBody = await req.json()
    console.log('Request body:', JSON.stringify(requestBody))
    
    const { phoneNumber } = requestBody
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

    if (secretError) {
      console.error('Error fetching API key:', secretError)
      return new Response(
        JSON.stringify({ error: 'Failed to retrieve API key', details: secretError }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    if (!secretData?.value) {
      console.error('No API key found in secrets')
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log('Making request to Bland AI API')
    const blandAIResponse = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${secretData.value}`
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        task: "Take a message and let them know we'll get back to them soon",
        model: "gpt-4",
        voice: "nova",
        temperature: 0.7,
        wait_for_greeting: true,
        record: true
      })
    })

    if (!blandAIResponse.ok) {
      const errorText = await blandAIResponse.text()
      console.error('Bland AI API error response:', errorText)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to initiate call', 
          status: blandAIResponse.status,
          details: errorText 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
          status: blandAIResponse.status 
        }
      )
    }

    const result = await blandAIResponse.json()
    console.log('Bland AI API success response:', result)

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error in bland-ai-call function:', error)
    return new Response(
      JSON.stringify({ 
        error: 'An unexpected error occurred', 
        details: error.message,
        stack: error.stack 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
