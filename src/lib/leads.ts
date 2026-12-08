// Envía el registro de lead al Web App de Google Apps Script vinculado a Google Sheets.

/**
 * Web App de Google Apps Script que guarda los leads en su hoja de cálculo.
 * Está publicado con acceso para cualquiera que tenga el enlace.
 */
const APPS_SCRIPT_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwtXXoj9qLkPJWIL9pLTGcSUkeZhgg8Jnq3iiivOAqzxFMAyi3XayEPWPa4IuMz645H/exec';

export interface LeadInput {
  name: string;
  email: string;
  station: string;
  /** Nombre de la estación tal como lo ve la persona, sin el prefijo "Estación 1 ·". */
  stationName?: string;
  /** Texto del diagnóstico personalizado que se mostró en pantalla. */
  diagnosis?: string;
  /** Reto de hoy de la estación, para incluirlo en el correo automático. */
  reto?: string;
  /** WhatsApp que dejó la persona, si quiso compartirlo. */
  whatsapp?: string;
}

/**
 * Envía el lead al Web App de Google Apps Script.
 *
 * Apps Script puede responder con CORS opaco; el navegador no puede confirmar si Google
 * guardó el registro ni envió el correo. Un fallo de red se propaga para no mostrar éxito falso.
 */
async function sendToAppsScript(input: LeadInput): Promise<void> {
  const body = new URLSearchParams({
    nombre: input.name,
    correo: input.email,
    estacion: input.stationName ?? input.station,
    diagnostico: input.diagnosis ?? '',
    reto: input.reto ?? '',
    whatsapp: input.whatsapp ?? '',
  });

  // El cuerpo URL-encoded evita el preflight CORS; no agregues headers personalizados.
  // Apps Script recibe el POST aun si el navegador externo no permite leer su respuesta.
  await fetch(APPS_SCRIPT_ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    body,
    keepalive: true,
  });
}

/**
 * Envía el lead a Google Sheets y espera a que termine el intento de red.
 * La respuesta opaca de no-cors no confirma el éxito en Google.
 */
export async function submitLead(input: LeadInput): Promise<void> {
  await sendToAppsScript(input);
}
