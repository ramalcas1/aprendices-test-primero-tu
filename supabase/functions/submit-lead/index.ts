import { z } from 'npm:zod@4.4.3';
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  station: z.string().min(1).max(60),
  stationName: z.string().max(160).optional(),
  diagnosis: z.string().max(5000).optional(),
  reto: z.string().max(5000).optional(),
  whatsapp: z.string().max(40).optional(),
  imageUrl: z.string().url().max(2048).optional(),
  imageAlt: z.string().max(300).optional(),
  consent: z.literal(true),
  website: z.string().max(0).optional(),
});

const allowedStations = new Set([
  'nino_interior', 'emociones', 'heridas', 'proceso', 'abundancia', 'bendiciones',
  'intuicion', 'compasion', 'presente', 'futuro', 'pausa_reparacion',
]);

function json(status: number, payload: Record<string, unknown>, origin: string) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Content-Type': 'application/json',
      Vary: 'Origin',
    },
  });
}

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin') || '';
  if (request.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': origin || '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        Vary: 'Origin',
      },
    });
  }
  if (request.method !== 'POST') return json(405, { success: false, message: 'Método no permitido.' }, origin || '*');
  if (!origin || !/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin)) {
    return json(403, { success: false, message: 'No se pudo validar el origen de la solicitud.' }, '*');
  }

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json(401, { success: false, message: 'No se pudo validar la solicitud.' }, origin);

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 16000) return json(413, { success: false, message: 'La solicitud es demasiado grande.' }, origin);
  let bodyText: string;
  try {
    bodyText = await request.text();
  } catch {
    return json(400, { success: false, message: 'Revisa los datos del formulario e inténtalo de nuevo.' }, origin);
  }
  if (bodyText.length > 16000) return json(413, { success: false, message: 'La solicitud es demasiado grande.' }, origin);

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
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const webhookUrl = Deno.env.get('APPS_SCRIPT_WEBHOOK_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !supabaseAnonKey || !webhookUrl || !serviceRoleKey) {
    return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  }

  let webhook: URL;
  try {
    webhook = new URL(webhookUrl);
  } catch {
    return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  }
  if (webhook.protocol !== 'https:' || webhook.hostname !== 'script.google.com' || !webhook.pathname.endsWith('/exec')) {
    return json(503, { success: false, message: 'La configuración del servicio de envío no es válida.' }, origin);
  }

  const authClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser();
  if (authError || !authData.user) {
    return json(401, { success: false, message: 'No se pudo validar la solicitud.' }, origin);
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
  if (countError) return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  if ((recent?.length ?? 0) >= 5) {
    return json(429, { success: false, message: 'Alcanzaste el límite temporal de envíos. Inténtalo más tarde.' }, origin);
  }

  const lead = parsed.data;
  const stationName = lead.stationName || lead.station;
  const testResult = lead.diagnosis || '';
  const { data: savedLead, error: leadError } = await client
    .from('leads')
    .insert({
      name: lead.name,
      email: lead.email,
      whatsapp: lead.whatsapp || '',
      estacion: stationName,
      test_result: testResult,
      consent: lead.consent,
    })
    .select('id')
    .single();
  if (leadError || !savedLead) {
    return json(503, { success: false, message: 'No se pudo guardar el registro. Inténtalo de nuevo más tarde.' }, origin);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const upstream = await fetch(webhook.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: lead.name,
        email: lead.email,
        whatsapp: lead.whatsapp || '',
        estacion: stationName,
        test_result: testResult,
      }),
      signal: controller.signal,
    });
    if (!upstream.ok) {
      return json(502, { success: false, message: 'No se pudo completar el envío del correo. Inténtalo de nuevo.' }, origin);
    }
    let webhookResult: { ok?: boolean } | null = null;
    try {
      webhookResult = await upstream.json();
    } catch {
      // Apps Script puede redirigir a una respuesta no JSON; se valida status y recepción de la solicitud.
    }
    if (webhookResult && webhookResult.ok === false) {
      return json(502, { success: false, message: 'Google Apps Script no confirmó el registro. Inténtalo de nuevo.' }, origin);
    }
    const { error: limitError } = await client.from('lead_submission_limits').insert({ client_ip: clientIp });
    if (limitError) return json(503, { success: false, message: 'El registro se guardó, pero no se pudo completar el envío. Inténtalo más tarde.' }, origin);
    return json(200, { success: true }, origin);
  } catch {
    return json(502, { success: false, message: 'No se pudo completar el envío del correo. Inténtalo de nuevo.' }, origin);
  } finally {
    clearTimeout(timeout);
  }
});
