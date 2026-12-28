// Envía el registro del lead a Google Sheets mediante Apps Script.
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

/**
 * Envía el lead a Google Sheets con un POST JSON en modo no-cors.
 * La respuesta es opaca y no se puede comprobar desde el navegador.
 */
export async function submitLead(input: LeadInput): Promise<void> {
  const payload = {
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
    await fetch(APPS_SCRIPT_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch (error) {
    console.error('Error enviando lead:', error);
    throw error;
  }
}
