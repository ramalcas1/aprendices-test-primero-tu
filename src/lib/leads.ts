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

/** Envía el lead; no-cors impide leer una respuesta de Apps Script. */
export async function submitLead(input: LeadInput): Promise<void> {
  const payload = new URLSearchParams({
    nombre: input.name,
    email: input.email,
    whatsapp: input.whatsapp ?? '',
    test: 'Primero Tú',
    estacion: String(input.station),
    estacionNombre: input.stationName ?? input.station,
    reto: input.reto ?? '',
  });

  // En no-cors la respuesta es opaca; esperamos a que termine la solicitud del navegador.
  await fetch(APPS_SCRIPT_ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    body: payload,
  });
}
