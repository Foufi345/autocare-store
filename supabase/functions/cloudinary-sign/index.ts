import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"
import { crypto } from "https://deno.land/std@0.177.0/crypto/mod.ts"

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      }
    })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: { headers: { Authorization: req.headers.get('Authorization')! } },
      }
    )

    // Verify JWT
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    // Verify Admin status
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.is_admin) {
      return new Response(JSON.stringify({ error: 'Forbidden: Admin access required' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    // Parse request body for upload params
    let body = {};
    try {
      body = await req.json();
    } catch (e) {
      // Body might be empty
    }

    const { folder, public_id } = body as { folder?: string, public_id?: string };
    const timestamp = Math.round((new Date()).getTime() / 1000).toString();
    const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET');

    if (!apiSecret) {
      return new Response(JSON.stringify({ error: 'Cloudinary API secret not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    // Prepare parameters for signature
    const paramsToSign: Record<string, string> = { timestamp };
    if (folder) paramsToSign.folder = folder;
    if (public_id) paramsToSign.public_id = public_id;

    // Cloudinary signature generation:
    // 1. Sort keys alphabetically
    // 2. Join key=value with '&'
    // 3. Append API secret
    // 4. SHA-1 hash
    const sortedKeys = Object.keys(paramsToSign).sort();
    const signString = sortedKeys.map(k => `${k}=${paramsToSign[k]}`).join('&') + apiSecret;

    // Compute SHA-1 hash using Web Crypto API
    const encoder = new TextEncoder();
    const data = encoder.encode(signString);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    return new Response(
      JSON.stringify({
        signature,
        timestamp,
        api_key: Deno.env.get('VITE_CLOUDINARY_API_KEY') || '',
        cloud_name: Deno.env.get('VITE_CLOUDINARY_CLOUD_NAME') || '',
      }),
      {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      }
    )
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    })
  }
})
