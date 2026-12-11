// Envío de leads mediante Google Apps Script, versión previa al flujo de Supabase.
export interface LeadInput {
  name: string;
  email: string;
  station: string;
  /** Nombre de la estación tal como lo ve la persona, sin el prefijo de estación. */
  stationName?: string;
  /** Texto del resultado personalizado que se mostró en pantalla. */
  diagnosis?: string;
  /** Reto de hoy de la estación. */
  reto?: string;
  /** WhatsApp opcional. */
  whatsapp?: string;
  /** URL pública de la ilustración de la estación. */
  imageUrl?: string;
  imageAlt?: string;
  consent: boolean;
}

export async function sendLead(
  input: LeadInput,
): Promise<{ success: boolean; message: string }> {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwtXXoj9qLkPJWIL9pLTGcSUkeZhgg8Jnq3iiivOAqzxFMAyi3XayEPWPa4IuMz645H/exec';
  const payload = new URLSearchParams({
    nombre: input.name,
    correo: input.email,
    whatsapp: input.whatsapp ?? '',
    estacion: input.stationName || input.station,
    test: input.diagnosis ?? '',
    reto: input.reto ?? '',
    imagen: input.imageUrl ?? '',
    imagen_alt: input.imageAlt ?? '',
  });

  if (typeof document === 'undefined') {
    throw new Error('El formulario solo se puede enviar desde la aplicación.');
  }

  const iframeName = `lead-submit-${Math.random().toString(36).slice(2)}`;
  const iframe = document.createElement('iframe');
  iframe.name = iframeName;
  iframe.title = 'Envío del formulario';
  iframe.tabIndex = -1;
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.display = 'none';

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = endpoint;
  form.target = iframeName;
  form.style.display = 'none';

  for (const [name, value] of payload.entries()) {
    const field = document.createElement('input');
    field.type = 'hidden';
    field.name = name;
    field.value = value;
    form.appendChild(field);
  }

  document.body.append(iframe, form);
  form.submit();
  window.setTimeout(() => {
    form.remove();
    iframe.remove();
  }, 15000);

  // El navegador no permite leer la respuesta de Google Apps Script en otro origen.
  return { success: true, message: 'Solicitud iniciada; la recepción no se puede confirmar desde el navegador.' };
}
