# Diagnóstico Primero Tú

## Descripción

Mini app web (lead magnet) de la marca "Aprendices" para padres jóvenes, basada en el e-book "¡Primero Tú!" (11 estaciones + audiolibro). Test interactivo que deriva a la compra en Hotmart. Estética: minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA

La app usa una función de Supabase Edge para enviar leads a Web3Forms. La clave de acceso vive como secreto del servidor y no se incluye en el cliente.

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
- `/src/lib/leads.ts` — envía nombre, correo, estación, resultado del test, reto, WhatsApp e ilustración a la Edge Function `submit-lead`; solo confirma si el servidor responde `success: true`.
- `/src/lib/theme.ts` — tema claro/oscuro (sigue al sistema por defecto).
## Envío de leads

El formulario llama a la Edge Function `submit-lead`, que valida los datos y envía un POST multipart a Web3Forms desde el servidor. La clave se lee de `Deno.env.get('WEB3FORMS_ACCESS_KEY')`; no está en el código del cliente. La miniapp solo confirma cuando Web3Forms responde `success: true`.

La función requiere el secreto `WEB3FORMS_ACCESS_KEY` configurado en Supabase Edge Function Secrets y debe desplegarse mediante un plan aprobado. El cliente llama a la función con las credenciales públicas que Cosmos inyecta para el proyecto seleccionado. La migración `001_lead_submission_limits.sql` crea el registro privado de límite de envíos; no almacena datos personales del lead. La integración anterior de Google Apps Script ya no participa en el envío actual.

## Configuración Hotmart

El enlace de compra vive en la constante `ENLACE_HOTMART` de `/src/components/ResultScreen.tsx` y apunta al checkout real del producto: `https://pay.hotmart.com/F108620230F`. Para cambiarlo, usa la URL que da Hotmart (Hotmart → Producto → Enlaces de venta); no construyas la URL a mano.

## Configuración del envío

La miniapp no requiere claves privadas en el cliente. La función de servidor necesita el secreto `WEB3FORMS_ACCESS_KEY` en Supabase Edge Function Secrets. Las credenciales públicas de Supabase las inyecta Cosmos al elegir el proyecto de esta app en Conectores. Si el archivo de migración no se ha aplicado, usa «Crear tablas en Supabase». Para la función, activa «Plan» y aprueba su despliegue.

## Instalación (solo si exportas el repositorio)

```bash
npm install
npm run dev    # desarrollo (Vite)
npm run build  # build de producción → dist/
```

## Deploy en Vercel

1. Importa el repositorio en [vercel.com](https://vercel.com) (framework: Vite).
2. Build command `npm run build`, output `dist/`.
3. Configura el secreto `WEB3FORMS_ACCESS_KEY` en el entorno de Edge Functions de Supabase y despliega la función; para la publicación en Cosmos, sigue el flujo de Conectores.

## Navegación

SPA con React Router y fallback de navegación para publicación (`/vercel.json`).

---

_Generado con Cosmos Code_
