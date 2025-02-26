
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
    const { phone_number, user_id } = await req.json()
    
    if (!phone_number || !user_id) {
      throw new Error('Missing required parameters')
    }

    console.log('Creating pathways for phone number:', phone_number, 'user_id:', user_id)

    // Create main pathway
    const mainPathwayResponse = await fetch('https://api.bland.ai/v1/pathway/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': Deno.env.get('BLAND_AI_API_KEY') || '',
      },
      body: JSON.stringify({
        name: `${phone_number} Main Pathway`,
        description: "Original Pathway"
      })
    })

    const mainPathwayData = await mainPathwayResponse.json()
    console.log('Main pathway response:', mainPathwayData)

    // Create normal voicemail pathway
    const normalPathwayResponse = await fetch('https://api.bland.ai/v1/pathway/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': Deno.env.get('BLAND_AI_API_KEY') || '',
      },
      body: JSON.stringify({
        name: `${phone_number} Normal Voicemail`,
        description: "Normal Voicemail Pathway"
      })
    })

    const normalPathwayData = await normalPathwayResponse.json()
    console.log('Normal voicemail pathway response:', normalPathwayData)

    // Check for pathway_ids in the responses
    const mainPathwayId = mainPathwayData.data?.pathway_id
    const normalPathwayId = normalPathwayData.data?.pathway_id
    if (!mainPathwayId || !normalPathwayId) {
      console.error('Invalid Bland AI response structure:', { mainPathwayData, normalPathwayData })
      throw new Error('No pathway_id received from Bland AI')
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Update user settings with both pathway IDs
    const { data: updateData, error: updateError } = await supabaseClient
      .from('user_settings')
      .update({ 
        pathway_id: mainPathwayId,
        normal_voicemail_id: normalPathwayId,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id)
      .select()

    if (updateError) {
      console.error('Error updating user settings:', updateError)
      throw new Error('Failed to update user settings')
    }

    console.log('Successfully updated user settings:', updateData)

    return new Response(
      JSON.stringify({ 
        success: true, 
        pathway_id: mainPathwayId,
        normal_voicemail_id: normalPathwayId,
        updated_settings: updateData 
      }),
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
