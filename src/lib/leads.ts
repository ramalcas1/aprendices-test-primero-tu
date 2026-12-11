// Envía el registro del lead a Google Sheets mediante Apps Script.
const APPS_SCRIPT_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwtXXoj9qLkPJWIL9pLTGcSUkeZhgg8Jnq3iiivOAqzxFMAyi3XayEPWPa4IuMz645H/exec';

export interface LeadInput {
  name: string;
  email: string;
  station: string;
  /** Nombre de la estación tal como lo ve la persona. */
  stationName?: string;
  /** Texto del resultado mostrado en pantalla. */
  diagnosis?: string;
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
  const payload = {
    nombre: input.name,
    email: input.email,
    whatsapp: input.whatsapp ?? '',
    test: input.diagnosis ?? '',
    estacion: input.station,
    estacionNombre: input.stationName ?? input.station,
    audioUrl: '',
  };

  // En no-cors la respuesta es opaca; no se puede verificar si Apps Script guardó la fila.
  // La confirmación de la interfaz indica que el navegador inició el intento de envío.
  try {
    void fetch(APPS_SCRIPT_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    }).catch(() => undefined);
  } catch {
    // Algunos navegadores pueden lanzar sincrónicamente: no mostrar como error CORS.
  }
}
