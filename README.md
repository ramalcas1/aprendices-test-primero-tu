# Diagnóstico Primero Tú

## Descripción

Mini app web de la marca «Aprendices · Primero Tú» para padres jóvenes, basada en el e-book «¡Primero Tú!» (11 estaciones + audiolibro). Test interactivo que deriva a la compra en Hotmart. Estética minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA

El formulario volvió temporalmente al envío anterior con Google Apps Script. La integración de servidor queda en pausa mientras se investiga el problema.

## Rutas y acceso

El recorrido público del test no requiere inicio de sesión: `/`, `/quiz`, `/resultado/:perfil`, `/ventas` y `/privacidad` son rutas públicas por diseño. La única pantalla privada es `/admin` y sus subrutas; exige sesión válida y autorización de administrador. `/iniciar-sesion` es pública y permite acceder al panel. El chequeo automático puede alertar que `/` y `/quiz` eran privadas en el plan; no deben protegerse por ese aviso, pues su acceso público es intencional.

| Ruta | Acceso | Pantalla |
| --- | --- | --- |
| `/` | Pública | Bienvenida e inicio del test |
| `/quiz` | Pública | Las 5 preguntas del test, una por pantalla |
| `/resultado/:perfil` | Pública | Resultado personalizado, reto, oferta y formulario |
| `/ventas` | Pública | Resultado con Estación 10 por defecto y oferta |
| `/privacidad` | Pública | Política de Privacidad |
| `/iniciar-sesion` | Pública | Acceso del administrador |
| `/admin` y `/admin/*` | Privada; sesión válida y autorización de administrador | Panel de registros |

## Envío del formulario

El frontend envía los campos del lead, incluido el enlace a la ilustración de su estación, a la URL `/exec` de Google Apps Script mediante un formulario HTML nativo dirigido a un iframe oculto. La interfaz confirma que la solicitud se inició; como el navegador no puede leer la respuesta de otro origen, esto no garantiza que Google Apps Script haya guardado la fila o enviado el correo/audio. Este es un retorno temporal a la modalidad anterior mientras se investiga la integración de servidor.

## Seguridad

Las rutas públicas del test no requieren inicio de sesión. Las credenciales de servicios externos no deben incluirse en el código del navegador.

## Hotmart

El checkout se configura en `/src/components/ResultScreen.tsx` mediante `ENLACE_HOTMART`.
