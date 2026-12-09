// Envía el registro del lead a Web3Forms y valida la respuesta real del servidor.
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '93a9f248-e436-409a-8d61-94306e72e41c';
const WEB3FORMS_SUBJECT = 'Nuevo lead y resultado del Test - Primero Tú';

export interface LeadInput {
  name: string;
  email: string;
  station: string;
  /** Nombre de la estación tal como lo ve la persona, sin el prefijo "Estación 1 ·". */
  stationName?: string;
  /** Texto del test personalizado que se mostró en pantalla. */
  diagnosis?: string;
  /** Reto de hoy de la estación, para incluirlo en el correo automático. */
  reto?: string;
  /** WhatsApp que dejó la persona, si quiso compartirlo. */
  whatsapp?: string;
}

/** Envía los datos a Web3Forms y solo resuelve si el servicio confirma success: true. */
export async function submitLead(input: LeadInput): Promise<void> {
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: WEB3FORMS_SUBJECT,
    name: input.name,
    email: input.email,
    station: input.stationName ?? input.station,
    station_id: input.station,
    test_result: input.diagnosis ?? '',
    reto: input.reto ?? '',
    whatsapp: input.whatsapp ?? '',
  };

  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  let result: { success?: boolean; message?: string };
  try {
    result = await response.json();
  } catch {
    throw new Error('Web3Forms devolvió una respuesta que no se pudo leer.');
  }

  if (!response.ok || result.success !== true) {
    throw new Error(result.message || 'Web3Forms no confirmó el envío.');
  }
}
