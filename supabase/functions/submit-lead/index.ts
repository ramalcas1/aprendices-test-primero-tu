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
  if (!parsed.success || !allowedStations.has(parsed.data.station)) {
    return json(400, { success: false, message: 'Revisa los datos del formulario e inténtalo de nuevo.' }, origin);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const accessKey = Deno.env.get('WEB3FORMS_ACCESS_KEY');
  if (!supabaseUrl || !supabaseAnonKey || !accessKey) {
    return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
  }

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authorization } },
  });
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
  const imageBlock = lead.imageUrl
    ? `\n\nImagen de la estación: ${lead.imageAlt || 'Ilustración de la estación'}\n${lead.imageUrl}`
    : '';
  const form = new FormData();
  form.set('access_key', accessKey);
  form.set('subject', 'Nuevo lead y resultado del Test - Primero Tú');
  form.set('name', lead.name);
  form.set('email', lead.email);
  form.set('whatsapp', lead.whatsapp || '');
  form.set('estacion', stationName);
  form.set('station_id', lead.station);
  form.set('test_result', lead.diagnosis || '');
  form.set('reto', lead.reto || '');
  form.set('image_url', lead.imageUrl || '');
  form.set('image_alt', lead.imageAlt || '');
  form.set('message', `Resultado del test\nEstación: ${stationName}\n\n${lead.diagnosis || ''}\n\nReto de hoy:\n${lead.reto || ''}${imageBlock}`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const upstream = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: form,
      signal: controller.signal,
    });
    let result: { success?: boolean } = {};
    try {
      result = await upstream.json();
    } catch {
      // La respuesta externa no se expone al visitante.
    }
    if (!upstream.ok || result.success !== true) {
      return json(502, { success: false, message: 'Web3Forms no confirmó el envío. Revisa los datos e inténtalo de nuevo.' }, origin);
    }
    const { error: limitError } = await client.from('lead_submission_limits').insert({ client_ip: clientIp });
    if (limitError) return json(503, { success: false, message: 'El servicio de envío no está disponible todavía.' }, origin);
    return json(200, { success: true, message: 'Envío confirmado.' }, origin);
  } catch {
    return json(502, { success: false, message: 'No se pudo completar el envío. Inténtalo de nuevo.' }, origin);
  } finally {
    clearTimeout(timeout);
  }
});
