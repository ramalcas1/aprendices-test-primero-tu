import { z } from 'npm:zod@4.4.3';
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().trim().max(254),
  station: z.string().min(1).max(60),
  stationName: z.string().trim().min(1).max(160).optional(),
  diagnosis: z.string().max(5000).optional(),
  whatsapp: z.string().max(40).optional(),
  consent: z.literal(true),
  website: z.string().max(0).optional(),
});

const allowedStations = new Set([
  'nino_interior', 'emociones', 'heridas', 'proceso', 'abundancia', 'bendiciones',
  'intuicion', 'compasion', 'presente', 'futuro', 'pausa_reparacion',
]);

const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  Vary: 'Origin',
};

function json(status: number, payload: Record<string, unknown>, origin: string) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Access-Control-Allow-Origin': origin },
  });
}

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin') || '';
  if (request.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': origin || '*',
      },
    });
  }
  if (request.method !== 'POST') {
    return json(405, { success: false, message: 'Método no permitido.' }, origin || '*');
  }
  if (!origin || !/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin)) {
    return json(403, { success: false, message: 'No se pudo validar el origen de la solicitud.' }, '*');
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 16000) {
    return json(413, { success: false, message: 'La solicitud es demasiado grande.' }, origin);
  }

  let bodyText: string;
  try {
    bodyText = await request.text();
  } catch {
    return json(400, { success: false, message: 'Revisa los datos del formulario e inténtalo de nuevo.' }, origin);
  }
  if (bodyText.length > 16000) {
    return json(413, { success: false, message: 'La solicitud es demasiado grande.' }, origin);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(bodyText);
  } catch {
    return json(400, { success: false, message: 'Revisa los datos del formulario e inténtalo de nuevo.' }, origin);
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success || !allowedStations.has(parsed.data.station) || parsed.data.website) {
    return json(400, { success: false, message: 'Revisa los datos del formulario e inténtalo de nuevo.' }, origin);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  }

  const client = createClient(supabaseUrl, serviceRoleKey);
  const clientIp = request.headers.get('cf-connecting-ip')
    || request.headers.get('x-real-ip')
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown';
  if (clientIp === 'unknown') {
    return json(503, { success: false, message: 'No se pudo validar la solicitud. Inténtalo más tarde.' }, origin);
  }

  const windowStart = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { data: recent, error: countError } = await client
    .from('lead_submission_limits')
    .select('id')
    .eq('client_ip', clientIp)
    .gte('created_at', windowStart)
    .limit(6);
  if (countError) {
    return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  }
  if ((recent?.length ?? 0) >= 5) {
    return json(429, { success: false, message: 'Alcanzaste el límite temporal de envíos. Inténtalo más tarde.' }, origin);
  }

  // Cuenta todos los intentos válidos, también los que fallen después.
  const { error: limitError } = await client.from('lead_submission_limits').insert({ client_ip: clientIp });
  if (limitError) {
    return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  }

  const input = parsed.data;
  const estacion = input.stationName || input.station;
  const testResult = input.diagnosis || '';
  const { error: leadError } = await client.from('leads').insert({
    name: input.name,
    email: input.email,
    whatsapp: input.whatsapp || '',
    estacion,
    test_result: testResult,
    consent: input.consent,
  });
  if (leadError) {
    return json(503, { success: false, message: 'No se pudo guardar el registro. Inténtalo de nuevo más tarde.' }, origin);
  }

  return json(200, { success: true }, origin);
});
