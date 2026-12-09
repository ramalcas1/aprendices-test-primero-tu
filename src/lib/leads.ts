// Configuración y campos del formulario nativo de Web3Forms.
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
