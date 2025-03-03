
// Follow this setup guide to integrate the Deno runtime into your application:
// https://docs.supabase.com/reference/javascript/installing-and-importing#deno-runtime

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { corsHeaders } from "./utils/cors.ts"
import { callProcessor } from "./handlers/callProcessor.ts"

console.log("SMS call notification function loaded")

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Parse the request body
    const body = await req.json()
    console.log("Received request body:", JSON.stringify(body, null, 2))

    // Check that we received a call record
    if (!body.record) {
      throw new Error("No call record provided in request body")
    }

    // Extract call information and notification number
    const callRecord = body.record
    const notificationPhone = body.notification_phone
    
    if (!notificationPhone) {
      throw new Error("No notification phone number provided")
    }

    console.log(`Processing notification for call ${callRecord.id} to ${notificationPhone}`)
    
    // Process the call and send SMS
    const result = await callProcessor.processCall(callRecord, notificationPhone)
    
    // Return success response
    return new Response(
      JSON.stringify({ success: true, result }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200
      }
    )
  } catch (error) {
    console.error(`Error in SMS notification function: ${error.message}`)
    
    // Return error response
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      }
    )
  }
})
