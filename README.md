# Diagnóstico Primero Tú

## Descripción

Mini app web (lead magnet) de la marca "Aprendices" para padres jóvenes, basada en el e-book "¡Primero Tú!" (11 estaciones + audiolibro). Test interactivo de diagnóstico emocional que deriva a la compra en Hotmart. Estética: minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA

Sin backend propio: la app no usa Supabase ni ninguna base de datos. Los leads se envían a Google Sheets.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/` | Bienvenida e inicio del test |
| `/quiz` | Las 5 preguntas del diagnóstico, una por pantalla |
| `/resultado/:perfil` | Resultado personalizado + oferta + formulario de lead |
| `/ventas` | Página de ventas (mismo resultado, con la Estación 10 por defecto) |
| `/privacidad` | Política de Privacidad (texto genérico de la marca) |
| `*` | "No encontramos lo que buscas" |

Todas las rutas son públicas: no hay inicio de sesión.

## Estructura

- `/src/App.tsx` — punto de entrada: rutas públicas del recorrido y pantalla para direcciones desconocidas.
- `/src/components/WelcomeScreen.tsx` — presenta la marca, la promesa del test gratuito, la ilustración de portada y el inicio del test.
- `/src/components/QuizScreen.tsx` — las cinco preguntas, una por pantalla, con progreso, tema, ilustración propia y respuestas puntuables. Las opciones de cada pregunta van mezcladas (la opción "ideal" no queda siempre en la misma posición). Si una ilustración no carga, entra su respaldo y, por debajo, la acuarela dibujada.
- `/src/components/ResultScreen.tsx` — calcula la categoría ganadora (desempate: la primera categoría en alcanzar el máximo) y muestra, en este orden: el resultado de la estación (11 en total, cada una con su frase ancla cuando la tiene), el reto de hoy tomado del audiolibro, el formulario de correo (nombre, correo, WhatsApp opcional y consentimiento obligatorio, con enlace a la Política de Privacidad) con el pie de identificación de la empresa (tuobog-Aprendices · tuobog@gmail.com) y, al final, la tarjeta oscura de oferta con el botón a Hotmart.
- `/src/components/PrivacyScreen.tsx` — Política de Privacidad: qué datos se recogen, para qué se usan, con quién se comparten y cómo darse de baja.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
- `/docs/apps-script-leads.gs` — código del Web App de Google Apps Script: guarda el lead en la hoja y envía el correo con la estación, el reto de hoy y el enlace individual al audio de esa estación (objeto `AUDIOS_ESTACION`, con el número 1 a 11 como clave).
- `/src/lib/leads.ts` — registro del lead: envía nombre, correo, estación y diagnóstico al Web App de Google Apps Script (Google Sheets), en segundo plano.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
## Leads en Google Sheets (Apps Script)

Cada envío del formulario final hace un POST, en segundo plano, al Web App de Google Apps Script publicado por el dueño de la app. El Web App guarda en su hoja de cálculo:

- `nombre`, `correo`, `estacion` (nombre de la estación, sin el prefijo "Estación 1 ·"), `diagnostico` (el texto mostrado en pantalla), `reto` (el reto de hoy de esa estación) y `whatsapp` (opcional).

La petición usa `mode: 'no-cors'` con cuerpo `application/x-www-form-urlencoded`: un Web App de Apps Script no devuelve cabeceras CORS legibles, así que la respuesta llega opaca y el envío se da por hecho. Si el envío falla, la persona pasa igualmente a la oferta: nunca ve un error técnico.

El enlace del Web App vive en la constante `APPS_SCRIPT_ENDPOINT` de `/src/lib/leads.ts`; para cambiarlo, publica de nuevo el Web App y sustituye esa constante.

El correo automático (estación, reto de hoy y enlace individual al audio de esa estación) lo envía el propio Apps Script. El código listo para pegar está en `/docs/apps-script-leads.gs`; si tu Web App todavía no lo incluye, pégalo y vuelve a implementar.

Los 11 enlaces de audio viven en el objeto `AUDIOS_ESTACION` de `/docs/apps-script-leads.gs`, con el número de la estación (1 a 11) como clave. Para cambiar un audio, sustituye solo su URL y vuelve a implementar el Web App.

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
