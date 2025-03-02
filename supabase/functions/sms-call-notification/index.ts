
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { processCallRecord } from './handlers/callProcessor.ts';
import { corsHeaders } from './utils/cors.ts';

// Main request handler
serve(async (req) => {
  console.log('SMS notification function triggered with method:', req.method);
  
  // Handle CORS preflight requests for browsers
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse the webhook payload from the database trigger
    const body = await req.json();
    console.log('Request body received:', JSON.stringify(body));
    
    // Extract the call record from the webhook payload
    const record = body.record;

    // Validate that a record was provided in the webhook
    if (!record) {
      console.error('No record provided in the request body');
      return new Response(
        JSON.stringify({ error: 'No record provided', body: body }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Process the call record and send notification
    const result = await processCallRecord(record);
    
    return new Response(
      JSON.stringify(result),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    // Handle any errors in the function
    console.error('Error in SMS notification function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error.message,
        stack: error.stack
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
