// Envía el registro del lead a Google Sheets mediante Apps Script.
// El sitio publicado solo permite conexiones (fetch) hacia Supabase, así que la vía principal
// es una Edge Function propia («lead-proxy») que reenvía el lead a Apps Script desde el servidor.
// Si esa vía falla, se intenta un formulario nativo oculto hacia la misma URL /exec (no usa fetch).
const APPS_SCRIPT_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwtXXoj9qLkPJWIL9pLTGcSUkeZhgg8Jnq3iiivOAqzxFMAyi3XayEPWPa4IuMz645H/exec';

export interface LeadInput {
  name: string;
  email: string;
  station: string;
  /** Nombre de la estación tal como lo ve la persona. */
  stationName?: string;
  /** Texto fijo que identifica el test. */
  test?: string;
  /** Reto de hoy de la estación. */
  reto?: string;
  /** WhatsApp que dejó la persona, si quiso compartirlo. */
  whatsapp?: string;
  /** URL pública de la ilustración correspondiente a la estación. */
  imageUrl?: string;
  imageAlt?: string;
}

type LeadPayload = {
  nombre: string;
  correo: string;
  estacion: string;
  test: string;
  reto: string;
  whatsapp: string;
  fecha: string;
};

/** Vía principal: Edge Function de Supabase (permitida por la política de seguridad del sitio). */
async function sendViaProxy(payload: LeadPayload): Promise<void> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!baseUrl || !anonKey) throw new Error('Supabase no disponible');

  const response = await fetch(`${baseUrl}/functions/v1/lead-proxy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`lead-proxy respondió ${response.status}`);
}

/** Respaldo: formulario nativo oculto hacia Apps Script, sin fetch ni CORS. */
function sendViaHiddenForm(payload: LeadPayload): void {
  const frameName = `lead-frame-${Date.now()}`;
  const iframe = document.createElement('iframe');
  iframe.name = frameName;
  iframe.hidden = true;
  iframe.setAttribute('aria-hidden', 'true');
  iframe.tabIndex = -1;

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = APPS_SCRIPT_ENDPOINT;
  form.target = frameName;
  form.hidden = true;

  const fields: Record<string, string> = { ...payload, email: payload.correo };
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(iframe);
  document.body.appendChild(form);
  form.submit();
  window.setTimeout(() => {
    form.remove();
    iframe.remove();
  }, 30000);
}

/**
 * Registra el lead. La respuesta de Apps Script no se puede leer desde el navegador:
 * la vía del proxy sí confirma que Supabase recibió y reenvió el lead.
 */
export async function submitLead(input: LeadInput): Promise<void> {
  const payload: LeadPayload = {
    nombre: input.name,
    correo: input.email.trim(),
    estacion: String(input.station),
    test: input.test || 'Primero Tú',
    reto: input.reto || '',
    whatsapp: input.whatsapp ?? '',
    fecha: new Date().toISOString(),
  };

  console.log('Enviando lead a Apps Script:', payload);
  try {
    await sendViaProxy(payload);
  } catch (error) {
    console.error('Error enviando lead:', error);
    try {
      sendViaHiddenForm(payload);
    } catch (fallbackError) {
      console.error('Error enviando lead:', fallbackError);
      throw fallbackError;
    }
  }
}
