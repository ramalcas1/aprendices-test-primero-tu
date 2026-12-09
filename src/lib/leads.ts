// Envío de leads mediante una función de servidor.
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
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    throw new Error('El servicio de envío todavía no está disponible. Inténtalo más tarde.');
  }

  let response: Response;
  try {
    response = await fetch(`${supabaseUrl}/functions/v1/submit-lead`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ ...input, consent: input.consent }),
    });
  } catch {
    throw new Error('No se pudo conectar con el servicio de envío. Revisa tu conexión e inténtalo de nuevo.');
  }

  let result: { success?: boolean; message?: string };
  try {
    result = (await response.json()) as { success?: boolean; message?: string };
  } catch {
    throw new Error(`El servidor respondió con HTTP ${response.status}, pero no se pudo leer su respuesta.`);
  }

  if (!response.ok || result.success !== true) {
    throw new Error(result.message || `El servidor respondió con HTTP ${response.status}.`);
  }
  return { success: true, message: result.message ?? 'Envío confirmado.' };
}
