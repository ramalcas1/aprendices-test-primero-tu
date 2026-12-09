/**
 * Integración de leads de «Aprendices · Primero Tú» (Google Apps Script).
 *
 * Este código NO se ejecuta desde la miniapp ni desde el navegador: lo llama la Edge Function
 * «submit-lead» de Supabase, por POST con un JSON (name, email, whatsapp, estacion,
 * test_result, reto), después de guardar el lead en Supabase. La URL /exec del Web App vive
 * únicamente como secreto APPS_SCRIPT_WEBHOOK_URL de esa función.
 * Se pega en el editor de Apps Script vinculado a tu hoja de cálculo de leads.
 *
 * Compatibilidad: si llegan parámetros de formulario anteriores (nombre, correo, test),
 * también se aceptan.
 *
 * Qué hace:
 *   1. Agrega una fila a la hoja con el lead y su estación.
 *   2. Envía a la persona un correo con su estación, el reto de hoy y el enlace
 *      individual al audio de esa estación (un enlace distinto por estación).
 *
 * Cómo dejarlo funcionando:
 *   1. Abre la hoja de leads → Extensiones → Apps Script y pega este archivo completo.
 *   2. Si es la primera vez, ejecuta una vez la función «iniciarEncabezados» para
 *      crear la fila de títulos.
 *   3. En Implementar → Administrar implementaciones, edita el Web App activo y crea una nueva versión.
 *      Conserva la URL /exec que ya tiene el secreto APPS_SCRIPT_WEBHOOK_URL; evita crear otra
 *      implementación con URL distinta.
 *      · Ejecutar como: yo
 *      · Quién tiene acceso: cualquier persona
 */

// Enlace individual del audio de cada estación: la clave es el número (1 a 11)
// y el valor, la URL exacta del audio que le corresponde.
var AUDIOS_ESTACION = {
  1: 'https://drive.google.com/file/d/1wSwCU9EH6IeKOOF9a-ezl9Nu40q6-snk/view?usp=sharing',
  2: 'https://drive.google.com/file/d/1__Yd6qm6i7OUnzj65JeOQ8_lwfo4EWBr/view?usp=sharing',
  3: 'https://drive.google.com/file/d/1dZu2_MRw7j9N9FhD3CctCdDhCYa3ev3O/view?usp=sharing',
  4: 'https://drive.google.com/file/d/1vLK0sknJHcFRIbaiXgS_R8JwyzowK943/view?usp=sharing',
  5: 'https://drive.google.com/file/d/16YbBI9vdUtF1J4Raxqo6u6KxI65QMLIx/view?usp=sharing',
  6: 'https://drive.google.com/file/d/18Tl8QvSkjEg3ppWtjy5jlioVrdhPsUsF/view?usp=sharing',
  7: 'https://drive.google.com/file/d/1QPUNe1aNjHMi1KdFkA1UN7gQV6WcmoBm/view?usp=sharing',
  8: 'https://drive.google.com/file/d/1ruJIpGi2rHasOSEaJm3EIndqBmYLU_sl/view?usp=sharing',
  9: 'https://drive.google.com/file/d/1gxGkarYUyWZKMCeF7cX1o3gQlO6FLmR_/view?usp=sharing',
  10: 'https://drive.google.com/file/d/1WYk7CIYKLqvj_r6r-Woxn2ys9wOB-bub/view?usp=sharing',
  11: 'https://drive.google.com/file/d/1nfko4Wj-Wu9lia8mob-MvPFZfkn_u3xt/view?usp=sharing',
};

// Enlace de compra del recorrido completo, para el cierre del correo.
var ENLACE_HOTMART = 'https://pay.hotmart.com/F108620230F';

// Remitente del correo automático (debe ser la cuenta dueña del script o un alias autorizado).
var CORREO_REMITENTE = 'info.tuobog@gmail.com';

// Las 11 estaciones, en el mismo orden que usa la miniapp: ese orden define el número
// (1 a 11) con el que se elige el enlace del audio en AUDIOS_ESTACION.
var ESTACIONES = [
  'Sanación del Niño Interior',
  'Comprendiendo las Emociones',
  'Recordando las Heridas',
  'Confiando en el Proceso de la Vida',
  'Creando un Espacio de Abundancia',
  'Reconociendo las Bendiciones Ocultas',
  'El Poder de la Intuición',
  'Cultivando la Compasión Hacia Uno Mismo',
  'Conectando con el Momento Presente',
  'Tú y Yo del Futuro',
  'Cuando Todo Explota: Pausa y Reparación',
];

/** Crea la fila de títulos. Ejecútala una sola vez. */
function iniciarEncabezados() {
  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  hoja.getRange(1, 1, 1, 7).setValues([
    ['nombre', 'correo', 'estacion', 'test', 'reto', 'whatsapp', 'fecha'],
  ]);
}

/** Devuelve el número (1 a 11) de la estación recibida, o 0 si no la reconoce. */
function numeroDeEstacion(estacion) {
  var buscada = (estacion || '').toString().trim().toLowerCase();
  for (var i = 0; i < ESTACIONES.length; i++) {
    if (ESTACIONES[i].toLowerCase() === buscada) return i + 1;
  }
  // Si el nombre llegó con el prefijo «Estación 10 · Tú y Yo del Futuro», buscamos por coincidencia.
  for (var j = 0; j < ESTACIONES.length; j++) {
    if (buscada.indexOf(ESTACIONES[j].toLowerCase()) !== -1) return j + 1;
  }
  return 0;
}

/** Correo para la persona: su estación, su reto de hoy y el enlace directo a su audio. */
function enviarCorreo(nombre, correo, estacion, reto) {
  var numero = numeroDeEstacion(estacion);
  var audio = AUDIOS_ESTACION[numero] || '';
  var bloqueAudio = audio
    ? 'Escucha el audio de tu estación aquí: ' + audio
    : 'Muy pronto te enviaremos el audio de tu estación.';

  var saludo = nombre ? 'Hola, ' + nombre + ':' : 'Hola:';

  var cuerpo =
    saludo +
    '\n\nGracias por hacer el test de ¡Primero Tú!.\n\n' +
    'Tu estación es: ' +
    estacion +
    '\n\n' +
    'Tu reto de hoy:\n' +
    reto +
    '\n\n' +
    bloqueAudio +
    '\n\n' +
    '¿Quieres recorrer las 11 estaciones, con ejercicios prácticos y audios cortos para llevar en el bolsillo?\n' +
    ENLACE_HOTMART +
    '\n\n' +
    'No vienes a ser perfecto. Vienes a ser aprendiz.\n\n' +
    'Aprendices · Primero Tú\n' +
    'Si quieres darte de baja, responde a este correo escribiendo BAJA.';

  MailApp.sendEmail({
    to: correo,
    subject: 'Tu estación de ¡Primero Tú! y el audio para escucharla',
    body: cuerpo,
    name: 'Aprendices · Primero Tú',
    replyTo: CORREO_REMITENTE,
  });
}

/** Lee el cuerpo JSON de la petición; si no es JSON válido, devuelve un objeto vacío. */
function leerJson(e) {
  try {
    if (e && e.postData && e.postData.contents) {
      var obj = JSON.parse(e.postData.contents);
      if (obj && typeof obj === 'object') return obj;
    }
  } catch (error) {
    console.error('Cuerpo JSON no válido: ' + error);
  }
  return {};
}

/** Recibe el envío que reenvía la función submit-lead de Supabase. */
function doPost(e) {
  var json = leerJson(e);
  var params = (e && e.parameter) || {};
  var nombre = (json.name || params.nombre || '').toString().trim();
  var correo = (json.email || params.correo || '').toString().trim();
  var estacion = (json.estacion || params.estacion || '').toString().trim();
  var test = (json.test_result || params.test || params.diagnostico || '').toString();
  var reto = (json.reto || params.reto || '').toString();
  var whatsapp = (json.whatsapp || params.whatsapp || '').toString();

  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  hoja.appendRow([nombre, correo, estacion, test, reto, whatsapp, new Date()]);

  // El correo es un extra: si falla, el lead ya quedó guardado y no se interrumpe nada.
  if (correo) {
    try {
      enviarCorreo(nombre, correo, estacion, reto);
    } catch (error) {
      console.error('No se pudo enviar el correo a ' + correo + ': ' + error);
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON,
  );
}
