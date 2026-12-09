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
  /** Texto del test personalizado que se mostró en pantalla. */
  diagnosis?: string;
  /** Reto de hoy de la estación, para incluirlo en el correo automático. */
  reto?: string;
  /** WhatsApp que dejó la persona, si quiso compartirlo. */
  whatsapp?: string;
}

/** Envía el lead con sendBeacon y usa fetch opaco como respaldo si no puede encolarlo. */
function sendToAppsScript(input: LeadInput): void {
  const payload = {
    nombre: input.name,
    correo: input.email,
    estacion: input.stationName ?? input.station,
    test: input.diagnosis ?? '',
    reto: input.reto ?? '',
    whatsapp: input.whatsapp ?? '',
  };
  const body = new URLSearchParams(payload);

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const queued = navigator.sendBeacon(APPS_SCRIPT_ENDPOINT, body);
      if (queued) return;
    }
  } catch {
    // Si el navegador no permite encolar el beacon, se intenta el envío alternativo.
  }

  void fetch(APPS_SCRIPT_ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    body,
    keepalive: true,
  }).catch(() => {
    // La app no puede leer la respuesta opaca; el formulario no se bloquea por ello.
  });
}

/** Dispara el envío en segundo plano; no confirma el guardado ni la entrega del correo. */
export async function submitLead(input: LeadInput): Promise<void> {
  sendToAppsScript(input);
}
