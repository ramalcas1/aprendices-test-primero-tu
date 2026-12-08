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

/** Envía el lead mediante un formulario HTML a un iframe oculto, sin leer respuesta CORS. */
function sendToAppsScript(input: LeadInput): void {
  const iframeName = 'hidden_iframe';
  let iframe = document.querySelector<HTMLIFrameElement>(`iframe[name="${iframeName}"]`);

  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.name = iframeName;
    iframe.title = 'Envío de formulario';
    iframe.setAttribute('aria-hidden', 'true');
    iframe.tabIndex = -1;
    iframe.style.position = 'absolute';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = '0';
    iframe.style.left = '-9999px';
    document.body.appendChild(iframe);
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = APPS_SCRIPT_ENDPOINT;
  form.target = iframeName;
  form.acceptCharset = 'UTF-8';
  form.style.display = 'none';

  const fields: Record<string, string> = {
    nombre: input.name,
    correo: input.email,
    estacion: input.stationName ?? input.station,
    test: input.diagnosis ?? '',
    reto: input.reto ?? '',
    whatsapp: input.whatsapp ?? '',
  };

  for (const [name, value] of Object.entries(fields)) {
    const field = document.createElement('input');
    field.type = 'hidden';
    field.name = name;
    field.value = value;
    form.appendChild(field);
  }

  document.body.appendChild(form);
  form.submit();
  form.remove();
}

/** Dispara el envío en segundo plano; no confirma el guardado ni la entrega del correo. */
export async function submitLead(input: LeadInput): Promise<void> {
  sendToAppsScript(input);
}
