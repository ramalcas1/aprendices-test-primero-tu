// Registro de leads en Supabase; el envío de audios está pausado.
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
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return { success: false, message: 'El registro todavía no está disponible. Inténtalo más tarde.' };
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/submit-lead`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${supabaseAnonKey}`,
      apikey: supabaseAnonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      station: input.station,
      stationName: input.stationName,
      diagnosis: input.diagnosis,
      whatsapp: input.whatsapp ?? '',
      consent: input.consent,
      website: '',
    }),
  });

  let result: { success?: boolean; message?: string };
  try {
    result = await response.json();
  } catch {
    return { success: false, message: 'El servicio no devolvió una respuesta válida. Inténtalo más tarde.' };
  }

  if (!response.ok || result.success !== true) {
    return { success: false, message: result.message || 'No se pudo guardar tu registro. Inténtalo más tarde.' };
  }
  return { success: true, message: 'Tu registro se guardó correctamente.' };
}
