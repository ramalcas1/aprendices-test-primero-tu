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
 * Envía el lead a Google Sheets con un POST form-encoded.
 * Se usa mode: 'no-cors' porque el Web App de Apps Script no responde cabeceras CORS;
 * por eso no se puede leer la respuesta y la confirmación solo indica que la solicitud salió.
 * El cuerpo va en un solo envío, sin esperas encadenadas: si el navegador no puede
 * completarlo, el resultado del test igual se muestra.
 */
export async function submitLead(input: LeadInput): Promise<void> {
  const cuerpo = new URLSearchParams({
    nombre: input.name,
    // La hoja de cálculo lee la columna «correo»; «email» se mantiene por compatibilidad.
    correo: input.email,
    email: input.email,
    whatsapp: input.whatsapp ?? '',
    test: 'Primero Tú',
    estacion: String(input.station),
    estacionNombre: input.stationName || '',
    reto: input.reto || '',
    // Fecha y hora del envío, en formato ISO (UTC) para que la hoja la registre tal cual.
    fecha: new Date().toISOString(),
  });

  await fetch(APPS_SCRIPT_ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    body: cuerpo,
  });
}
