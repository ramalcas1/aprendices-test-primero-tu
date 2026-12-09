# Diagnóstico Primero Tú

## Descripción

Mini app web (lead magnet) de la marca "Aprendices" para padres jóvenes, basada en el e-book "¡Primero Tú!" (11 estaciones + audiolibro). Test interactivo que deriva a la compra en Hotmart. Estética: minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA

Sin backend propio: la app no usa Supabase ni ninguna base de datos. Los leads se envían a Web3Forms.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/` | Bienvenida e inicio del test |
| `/quiz` | Las 5 preguntas del test, una por pantalla |
| `/resultado/:perfil` | Resultado personalizado + oferta + formulario de lead |
| `/ventas` | Página de ventas (mismo resultado, con la Estación 10 por defecto) |
| `/privacidad` | Política de Privacidad (texto genérico de la marca) |
| `*` | "No encontramos lo que buscas" |

Todas las rutas son públicas: no hay inicio de sesión.

## Estructura

- `/src/App.tsx` — punto de entrada: rutas públicas del recorrido y pantalla para direcciones desconocidas.
- `/src/components/WelcomeScreen.tsx` — presenta la marca, la promesa del test gratuito, la ilustración de portada y el inicio del test.
- `/src/components/QuizScreen.tsx` — las cinco preguntas del test, una por pantalla, con progreso, tema, ilustración propia y respuestas puntuables. Las opciones de cada pregunta van mezcladas (la opción "ideal" no queda siempre en la misma posición). Si una ilustración no carga, entra su respaldo y, por debajo, la acuarela dibujada.
- `/src/components/ResultScreen.tsx` — calcula la categoría ganadora (desempate: la primera categoría en alcanzar el máximo) y muestra, en este orden: el resultado de la estación (11 en total, cada una con su frase ancla cuando la tiene), el reto de hoy tomado del audiolibro, el formulario de correo (nombre, correo, WhatsApp opcional y consentimiento obligatorio, con enlace a la Política de Privacidad) con el pie de identificación de la empresa (tuobog-Aprendices · tuobog@gmail.com) y, al final, la tarjeta oscura de oferta con el botón a Hotmart.
- `/src/components/PrivacyScreen.tsx` — Política de Privacidad: qué datos se recogen, para qué se usan, con quién se comparten y cómo darse de baja.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
- `/docs/apps-script-leads.gs` — integración anterior de Google Apps Script, conservada como referencia; no la usa el flujo actual de leads.
- `/src/lib/leads.ts` — registro del lead: envía nombre, correo, estación, resultado del test, reto, WhatsApp y un enlace legible a la ilustración de esa estación a Web3Forms mediante POST JSON. La miniapp solo confirma cuando el servidor responde `success: true` y luego muestra la ilustración en la confirmación.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
## Leads en Google Sheets (Apps Script)

Cada envío válido del formulario final hace un POST JSON a `https://api.web3forms.com/submit` con nombre, correo, estación asignada, identificador de estación, resultado del test, reto y WhatsApp opcional. La app solo muestra la confirmación cuando Web3Forms responde con `success: true`; si la respuesta indica error o no se puede leer, conserva los datos del formulario y permite reintentar. La solicitud desde el navegador depende de que el hosting y Web3Forms permitan la conexión entre dominios (CORS).

El asunto configurado es `Nuevo lead y resultado del Test - Primero Tú`. La clave de acceso de Web3Forms está en `/src/lib/leads.ts` y se envía desde el cliente. Esta integración reemplaza el envío activo a Google Apps Script.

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
