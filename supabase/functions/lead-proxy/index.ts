// Proxy de leads: recibe el registro desde la miniapp y lo reenvía, servidor a servidor,
// al Web App de Google Apps Script. Así el navegador solo habla con Supabase.
import { z } from 'npm:zod@4.4.3';

// URL pública del Web App de Apps Script (no es un secreto: la miniapp ya la conoce).
const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwtXXoj9qLkPJWIL9pLTGcSUkeZhgg8Jnq3iiivOAqzxFMAyi3XayEPWPa4IuMz645H/exec';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Tamaño máximo del cuerpo de la petición (8 KB).
const MAX_BODY_BYTES = 8 * 1024;

const LeadSchema = z.object({
  nombre: z.string().trim().min(1).max(200),
  correo: z.string().trim().email().max(320),
  estacion: z.string().trim().min(1).max(10),
  test: z.string().max(200).optional().default('Primero Tú'),
  reto: z.string().max(3000).optional().default(''),
  whatsapp: z.string().max(60).optional().default(''),
  fecha: z.string().max(60).optional().default(''),
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // Tope de tamaño: se lee el cuerpo como texto y se rechaza si supera ~8 KB.
  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return json({ error: 'too_large' }, 413);
  }
  let text: string;
  try {
    text = await req.text();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    return json({ error: 'too_large' }, 413);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const parsed = LeadSchema.safeParse(raw);
  if (!parsed.success) return json({ error: 'invalid_request' }, 400);
  const lead = parsed.data;

  // Form-encoded: Apps Script lo entrega en e.parameter.
  const body = new URLSearchParams({
    nombre: lead.nombre,
    correo: lead.correo,
    email: lead.correo,
    estacion: lead.estacion,
    test: lead.test,
    reto: lead.reto,
    whatsapp: lead.whatsapp,
    fecha: lead.fecha || new Date().toISOString(),
  });

  try {
    // Apps Script responde con una redirección tras ejecutar doPost; fetch la sigue.
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      console.error('Apps Script respondió', response.status);
      return json({ error: 'upstream_error', status: response.status }, 502);
    }
    return json({ ok: true });
  } catch (error) {
    console.error('No se pudo contactar a Apps Script:', error);
    return json({ error: 'upstream_unreachable' }, 502);
  }
});
