# Diagnóstico Primero Tú

## Descripción

Mini app web (lead magnet) de la marca "Aprendices" para padres jóvenes, basada en el e-book "¡Primero Tú!" (11 estaciones + audiolibro). Test interactivo que deriva a la compra en Hotmart. Estética: minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA

Sin backend propio: la app no usa Supabase ni ninguna base de datos. Los leads se envían a Google Sheets.

## Rutas

| Ruta | Pantalla | Acceso |
| --- | --- | --- |
| `/` | Bienvenida e inicio del test | Pública |
| `/quiz` | Las 5 preguntas del test, una por pantalla | Pública |
| `/resultado/:perfil` | Resultado personalizado + oferta + formulario de lead | Pública |
| `/ventas` | Página de ventas (mismo resultado, con la Estación 10 por defecto) | Pública |
| `/privacidad` | Política de Privacidad (texto genérico de la marca) | Pública |
| `*` | "No encontramos lo que buscas" | Pública |

No hay rutas privadas. Todas las rutas son públicas: no hay inicio de sesión, ninguna ruta es privada y no existe un panel `/admin`. Los leads se consultan en la hoja de Google Sheets «Leads Aprendices».

## Estructura

- `/src/App.tsx` — punto de entrada: rutas públicas del recorrido y pantalla para direcciones desconocidas.
- `/src/components/WelcomeScreen.tsx` — presenta la marca, la promesa del test gratuito, la ilustración de portada y el inicio del test.
- `/src/components/QuizScreen.tsx` — las cinco preguntas del test, una por pantalla, con progreso, tema, ilustración propia y respuestas puntuables. Las opciones de cada pregunta van mezcladas (la opción "ideal" no queda siempre en la misma posición). Si una ilustración no carga, entra su respaldo y, por debajo, la acuarela dibujada.
- `/src/components/ResultScreen.tsx` — calcula la categoría ganadora (desempate: la primera categoría en alcanzar el máximo) y muestra, en este orden: el resultado de la estación (11 en total, cada una con su frase ancla cuando la tiene), el reto de hoy tomado del audiolibro, el formulario de correo (nombre, correo, WhatsApp opcional y consentimiento obligatorio, con enlace a la Política de Privacidad) con el pie de identificación de la empresa (tuobog-Aprendices · tuobog@gmail.com) y, al final, la tarjeta oscura de oferta con el botón a Hotmart.
- `/src/components/PrivacyScreen.tsx` — Política de Privacidad: qué datos se recogen, para qué se usan, con quién se comparten y cómo darse de baja.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
- `/docs/apps-script-leads.gs` — script de Google Apps Script que se pega en la hoja de leads; es el destino del envío. Su URL `/exec` vive en `/src/lib/leads.ts`.
- `/src/lib/leads.ts` — registro del lead: envía nombre, correo, WhatsApp opcional, estación, nombre de la estación, reto y fecha/hora al Web App de Apps Script con un POST form-encoded y `mode: 'no-cors'`.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
## Leads en Google Sheets (Apps Script)

Cada envío válido del formulario final hace un POST form-encoded a la URL `/exec` del Web App de Apps Script con nombre, correo, WhatsApp opcional, número de estación, nombre de la estación, reto y fecha/hora del envío. Como el Web App no responde cabeceras CORS, el envío usa `mode: 'no-cors'`: el navegador no puede leer la respuesta, así que la confirmación en pantalla significa que la solicitud salió, no que Google haya registrado la fila o enviado el correo.

El formulario siempre avanza hacia la oferta, aunque el envío falle: un error de red no bloquea ni el resultado ni la experiencia. La fila que se espera en la hoja es `nombre`, `correo`, `estacion`, `test`, `reto`, `whatsapp`, `fecha`.

## Función `lead-proxy` (Supabase)

`/supabase/functions/lead-proxy/index.ts` recibe el lead desde el navegador y lo reenvía, de servidor a servidor, a la URL `/exec` de Apps Script (form-encoded). Así el sitio publicado solo habla con Supabase y no choca con la política de seguridad de contenido. Valida el cuerpo con zod, rechaza cuerpos de más de 8 KB (413 `too_large`) y espera como máximo 20 s a Apps Script.

- Despliegue: se publica con la verificación JWT desactivada (`verifyJwt: false`), porque es un formulario público y la clave pública `sb_publishable_…` no es un JWT. La defensa son la validación, el tope de tamaño y los límites de cada campo.
- No guarda nada en la base de datos ni usa secretos.
- Apps Script debe estar publicado con «Quién tiene acceso: Cualquier persona» y con la versión de `/docs/apps-script-leads.gs` que lee `e.parameter`; si no, la función responde 502.

## Configuración Hotmart

El enlace de compra vive en la constante `ENLACE_HOTMART` de `/src/components/ResultScreen.tsx` y apunta al checkout real del producto: `https://pay.hotmart.com/F108620230F`. Para cambiarlo, usa la URL que da Hotmart (Hotmart → Producto → Enlaces de venta); no construyas la URL a mano.

## Variables de entorno

Ninguna. La app no lee credenciales ni secretos: no hay archivo `.env` ni hace falta configurar nada para publicarla.

## Instalación (solo si exportas el repositorio)

```bash
npm install
npm run dev    # desarrollo (Vite)
npm run build  # build de producción → dist/
```

## Deploy en Vercel

1. Importa el repositorio en [vercel.com](https://vercel.com) (framework: Vite).
2. Build command `npm run build`, output `dist/`.
3. No hay variables de entorno que cargar.

## Navegación

SPA con React Router y fallback de navegación para publicación (`/vercel.json`).

---

_Generado con Cosmos Code_
