/**
 * Integración de leads de «Aprendices · Primero Tú» (Google Apps Script).
 * La miniapp envía los leads a este Web App: cada envío del formulario final llega aquí
 * con nombre, correo, whatsapp, estacion, test, reto y fecha.
 *
 * Este código NO se ejecuta desde la miniapp: se pega en el editor de Apps Script
 * vinculado a tu hoja de cálculo de leads. La miniapp solo le envía los datos por POST
 * al Web App publicado (la URL vive en APPS_SCRIPT_ENDPOINT de /src/lib/leads.ts).
 *
 * Qué hace:
 *   1. Agrega una fila a la hoja con el lead y su estación.
 *   2. Omite registros repetidos cuando el correo ya aparece en la columna «correo».
 *
 * Cómo dejarlo funcionando:
 *   1. Abre la hoja de leads → Extensiones → Apps Script y pega este archivo completo.
 *   2. Si es la primera vez, ejecuta una vez la función «iniciarEncabezados» para
 *      crear la fila de títulos.
 *   3. En Implementar → Administrar implementaciones, edita el Web App activo y crea una nueva versión.
 *      Conserva la URL /exec que ya usa la miniapp; evita crear otra implementación con URL distinta.
 *      · Ejecutar como: yo
 *      · Quién tiene acceso: cualquier persona
 *   4. El filtro de duplicados empieza a funcionar una vez que esta versión esté publicada.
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

/** Normaliza el correo para evitar duplicados por mayúsculas o espacios. */
function normalizarCorreo(correo) {
  return String(correo || '').trim().toLowerCase();
}

/** Busca el correo en la columna B (encabezado en la fila 1). */
function correoYaRegistrado(hoja, correoNormalizado) {
  var ultimaFila = hoja.getLastRow();
  if (ultimaFila < 2) return false;
  var correos = hoja.getRange(2, 2, ultimaFila - 1, 1).getDisplayValues();
  for (var i = 0; i < correos.length; i++) {
    if (normalizarCorreo(correos[i][0]) === correoNormalizado) return true;
  }
  return false;
}

/** Recibe el envío del formulario de la miniapp. */
function doPost(e) {
  var datos = (e && e.parameter) || {};
  var nombre = (datos.nombre || '').toString().trim();
  var correo = (datos.correo || datos.email || '').toString().trim();
  var correoNormalizado = normalizarCorreo(correo);
  var estacion = (datos.estacion || '').toString().trim();
  var test = (datos.test || datos.diagnostico || '').toString();
  var reto = (datos.reto || '').toString();
  var whatsapp = (datos.whatsapp || '').toString();

  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(10000);
  try {
    if (correoNormalizado && correoYaRegistrado(hoja, correoNormalizado)) {
      return ContentService.createTextOutput(JSON.stringify({ ok: true, duplicate: true })).setMimeType(
        ContentService.MimeType.JSON,
      );
    }

    hoja.appendRow([nombre, correo, estacion, test, reto, whatsapp, new Date()]);
  } finally {
    bloqueo.releaseLock();
  }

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
