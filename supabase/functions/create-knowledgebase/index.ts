
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const BLAND_AI_API_KEY = Deno.env.get('BLAND_AI_API_KEY')
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { phone_number, user_id } = await req.json()
    
    console.log('Creating knowledgebase for:', { phone_number, user_id })

    // Create knowledgebase in Bland AI
    const blandResponse = await fetch('https://api.bland.ai/v1/knowledgebases', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': BLAND_AI_API_KEY || '',
      },
      body: JSON.stringify({
        name: `${phone_number} knowledgebase`,
        description: "General information to know",
        text: "NULL"
      }),
    })

    if (!blandResponse.ok) {
      throw new Error(`Bland AI API error: ${blandResponse.statusText}`)
    }

    const blandData = await blandResponse.json()
    console.log('Bland AI response:', blandData)

    // Extract the vector_id from the nested data structure
    const vectorId = blandData.data?.vector_id

    if (!vectorId) {
      throw new Error('No vector_id found in Bland AI response')
    }

    // Update user settings with the new knowledgebase ID
    const supabase = createClient(SUPABASE_URL ?? '', SUPABASE_SERVICE_ROLE_KEY ?? '')
    
    const { error: updateError } = await supabase
      .from('user_settings')
      .update({ basic_knowledgebase_id: vectorId })
      .eq('user_id', user_id)

    if (updateError) {
      throw updateError
    }

    return new Response(JSON.stringify({ 
      success: true, 
      knowledgebase_id: vectorId,
      vector_id: vectorId // Include both formats for flexibility
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (error) {
    console.error('Error in create-knowledgebase function:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
