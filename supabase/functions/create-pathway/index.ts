
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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
    // Get request data
    const { phone_number, user_id } = await req.json()
    
    if (!phone_number || !user_id) {
      throw new Error('Missing required parameters')
    }

    console.log('Creating pathway for phone number:', phone_number)

    // Create Bland AI pathway
    const blandResponse = await fetch('https://api.bland.ai/v1/pathway/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': Deno.env.get('BLAND_AI_API_KEY') || '',
      },
      body: JSON.stringify({
        name: `${phone_number} Pathway`,
        description: "Original Pathway"
      })
    })

    const blandData = await blandResponse.json()
    console.log('Bland AI response:', blandData)

    if (!blandData.pathway_id) {
      throw new Error('No pathway_id received from Bland AI')
    }

    // Initialize Supabase client with service role key
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Update user settings with the new pathway_id
    const { error: updateError } = await supabaseClient
      .from('user_settings')
      .update({ pathway_id: blandData.pathway_id })
      .eq('user_id', user_id)

    if (updateError) {
      throw updateError
    }

    console.log('Successfully updated user settings with pathway_id:', blandData.pathway_id)

    return new Response(
      JSON.stringify({ success: true, pathway_id: blandData.pathway_id }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
