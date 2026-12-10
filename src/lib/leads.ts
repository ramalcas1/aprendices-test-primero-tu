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
  });

  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: payload,
    });
    // no-cors devuelve una respuesta opaca; solo se confirma que el navegador
    // pudo iniciar la solicitud, no que Apps Script haya guardado los datos.
    return { success: true, message: 'Solicitud enviada.' };
  } catch (error) {
    console.error('Error al iniciar el envío del formulario:', error);
    throw new Error('No se pudo iniciar el envío. Revisa tu conexión e inténtalo de nuevo.');
  }
}
