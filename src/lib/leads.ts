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
  /** URL pública de la ilustración correspondiente a la estación y al reto. */
  imageUrl?: string;
  imageAlt?: string;
}

/** Envía los datos a Web3Forms y solo resuelve si el servicio confirma success: true. */
export async function submitLead(input: LeadInput): Promise<void> {
  const formData = new FormData();
  formData.append('access_key', WEB3FORMS_ACCESS_KEY);
  formData.append('subject', WEB3FORMS_SUBJECT);
  formData.append('name', input.name);
  formData.append('email', input.email);
  formData.append('whatsapp', input.whatsapp ?? '');
  formData.append('estacion', input.stationName ?? input.station);
  formData.append('station_id', input.station);
  formData.append('test_result', input.diagnosis ?? '');
  formData.append('reto', input.reto ?? '');
  if (input.imageUrl) {
    const imageMarkup = `<p><strong>Imagen del reto resuelto:</strong></p><p><img src="${input.imageUrl}" alt="${input.imageAlt ?? 'Ilustración de la estación correspondiente al reto resuelto'}" style="max-width:100%;height:auto"></p>`;
    formData.append('image_url', input.imageUrl);
    formData.append('image_alt', input.imageAlt ?? 'Ilustración de la estación correspondiente al reto resuelto');
    formData.append('message', imageMarkup);
  }

  let response: Response;
  try {
    response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    });
  } catch (error) {
    console.error('Error de red al enviar a Web3Forms:', error);
    throw error instanceof Error ? error : new Error(String(error));
  }

  let result: { success?: boolean; message?: string };
  try {
    result = await response.json();
  } catch (error) {
    console.error('No se pudo leer la respuesta de Web3Forms:', error);
    throw new Error('No se pudo leer la respuesta del servidor.');
  }

  if (!response.ok || result.success !== true) {
    const error = new Error(result.message || `Web3Forms respondió con HTTP ${response.status}.`);
    console.error('Web3Forms no confirmó el envío:', error, result);
    throw error;
  }
}
