// Envío de leads a Web3Forms.
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
export const WEB3FORMS_ACCESS_KEY = '93a9f248-e436-409a-8d61-94306e72e41c';
export const WEB3FORMS_SUBJECT = 'Nuevo lead y resultado del Test - Primero Tú';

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
}

/** Construye campos extra para incluir el diagnóstico, reto e ilustración en el correo. */
export function buildLeadFields(input: LeadInput): Record<string, string> {
  const imageSection = input.imageUrl
    ? `\n\nImagen de la estación: ${input.imageAlt ?? 'Ilustración de la estación correspondiente al reto'}\n${input.imageUrl}`
    : '';

  return {
    station_id: input.station,
    test_result: input.diagnosis ?? '',
    reto: input.reto ?? '',
    message: `Resultado del test\nEstación: ${input.stationName ?? input.station}\n\n${input.diagnosis ?? ''}\n\nReto de hoy:\n${input.reto ?? ''}${imageSection}`,
    ...(input.imageUrl
      ? {
          image_url: input.imageUrl,
          image_alt: input.imageAlt ?? 'Ilustración de la estación correspondiente al reto',
        }
      : {}),
  };
}

export async function sendLead(
  input: LeadInput,
): Promise<{ success: boolean; message: string }> {
  const fields = buildLeadFields(input);
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: WEB3FORMS_SUBJECT,
    name: input.name,
    email: input.email,
    whatsapp: input.whatsapp ?? '',
    estacion: input.stationName ?? input.station,
    ...fields,
  };

  let response: Response;
  try {
    // CORS no es evitable desde código de navegador: si el host de la app bloquea el dominio,
    // este POST no puede completarse de forma directa. Se mantiene JSON para respuesta legible.
    response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `No se pudo conectar con Web3Forms: ${error.message}`
        : 'No se pudo conectar con Web3Forms. Revisa la conexión e inténtalo de nuevo.',
    );
  }

  let result: { success?: boolean; message?: string };
  try {
    result = (await response.json()) as { success?: boolean; message?: string };
  } catch {
    throw new Error(`Web3Forms respondió con HTTP ${response.status}, pero no se pudo leer su respuesta.`);
  }

  if (!response.ok || result.success !== true) {
    throw new Error(result.message || `Web3Forms respondió con HTTP ${response.status}.`);
  }
  return { success: true, message: result.message ?? 'Envío confirmado.' };
}
