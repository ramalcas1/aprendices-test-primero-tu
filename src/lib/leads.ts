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

  try {
    await fetch(APPS_SCRIPT_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      // keepalive: la solicitud termina aunque la persona abra Hotmart o cambie de pantalla.
      keepalive: true,
      body: cuerpo,
    });
  } catch (error) {
    // Algunos navegadores o redes bloquean el fetch hacia script.google.com.
    // En ese caso reintentamos una sola vez con un formulario nativo en un iframe oculto,
    // que no depende de fetch ni de CORS.
    console.warn('El fetch hacia Apps Script falló; se reintenta con un formulario nativo.', error);
    enviarConFormulario(cuerpo);
  }
}

/** Respaldo: POST form-encoded con un <form> oculto cuyo destino es un iframe oculto. */
function enviarConFormulario(cuerpo: URLSearchParams): void {
  if (typeof document === 'undefined') return;
  const nombreIframe = `lead-destino-${Date.now()}`;

  const iframe = document.createElement('iframe');
  iframe.name = nombreIframe;
  iframe.title = 'Registro de resultado';
  iframe.setAttribute('aria-hidden', 'true');
  iframe.tabIndex = -1;
  iframe.style.display = 'none';

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = APPS_SCRIPT_ENDPOINT;
  form.target = nombreIframe;
  form.acceptCharset = 'UTF-8';
  form.style.display = 'none';

  cuerpo.forEach((valor, clave) => {
    const campo = document.createElement('input');
    campo.type = 'hidden';
    campo.name = clave;
    campo.value = valor;
    form.appendChild(campo);
  });

  document.body.appendChild(iframe);
  document.body.appendChild(form);
  form.submit();

  // Se limpia tras darle tiempo a la solicitud de salir.
  window.setTimeout(() => {
    form.remove();
    iframe.remove();
  }, 15000);
}
