/**
 * Registro de leads de «Aprendices · Primero Tú» (Google Apps Script).
 *
 * Este código NO se ejecuta desde la miniapp: se pega en el editor de Apps Script
 * vinculado a tu hoja de cálculo de leads. La miniapp solo le envía los datos por POST
 * al Web App publicado (la URL vive en APPS_SCRIPT_ENDPOINT de /src/lib/leads.ts).
 *
 * Qué hace:
 *   1. Agrega una fila a la hoja con el lead y su estación.
 *   2. Envía a la persona un correo con su estación, el reto de hoy y el enlace
 *      a la carpeta de Drive con los 11 audios, indicando qué número buscar.
 *
 * Cómo dejarlo funcionando:
 *   1. Abre la hoja de leads → Extensiones → Apps Script y pega este archivo completo.
 *   2. Si es la primera vez, ejecuta una vez la función «iniciarEncabezados» para
 *      crear la fila de títulos.
 *   3. Implementar → Nueva implementación → Aplicación web.
 *      · Ejecutar como: yo
 *      · Quién tiene acceso: cualquier persona
 *   4. Copia la URL que termina en /exec y déjala en APPS_SCRIPT_ENDPOINT de /src/lib/leads.ts.
 */

// Carpeta de Drive con los 11 audios (enlace completo, sin enlaces individuales).
var CARPETA_AUDIOS =
  'https://drive.google.com/drive/folders/1teaXDd26xcb7HPE1cHFj-IMcMF-5pY3f?usp=sharing';

// Remitente del correo automático (debe ser la cuenta dueña del script o un alias autorizado).
var CORREO_REMITENTE = 'info.tuobog@gmail.com';

// Las 11 estaciones, en el mismo orden que usa la miniapp: el número es el que
// la persona debe buscar en la carpeta de audios.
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
    ['nombre', 'correo', 'estacion', 'diagnostico', 'reto', 'whatsapp', 'fecha'],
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

/** Correo para la persona: su estación, su reto de hoy y dónde está su audio. */
function enviarCorreo(nombre, correo, estacion, reto) {
  var numero = numeroDeEstacion(estacion);
  var instruccion = numero
    ? 'Busca el audio marcado como Estación ' + numero + ' dentro de la carpeta.'
    : 'Busca dentro de la carpeta el audio de tu estación.';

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
    'Tu audio:\n' +
    instruccion +
    '\n' +
    CARPETA_AUDIOS +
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

/** Recibe el envío del formulario de la miniapp. */
function doPost(e) {
  var datos = (e && e.parameter) || {};
  var nombre = (datos.nombre || '').toString().trim();
  var correo = (datos.correo || '').toString().trim();
  var estacion = (datos.estacion || '').toString().trim();
  var diagnostico = (datos.diagnostico || '').toString();
  var reto = (datos.reto || '').toString();
  var whatsapp = (datos.whatsapp || '').toString();

  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  hoja.appendRow([nombre, correo, estacion, diagnostico, reto, whatsapp, new Date()]);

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
