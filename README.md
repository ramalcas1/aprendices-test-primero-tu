# Diagnóstico Primero Tú

## Descripción

Mini app web (lead magnet) de la marca «Aprendices · Primero Tú» para padres jóvenes, basada en el e-book «¡Primero Tú!» (11 estaciones + audiolibro). Test interactivo que deriva a la compra en Hotmart. Estética minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA · Supabase Edge Functions

El envío de leads guarda los datos en Supabase y reenvía los campos necesarios al Google Apps Script configurado mediante el secreto `APPS_SCRIPT_WEBHOOK_URL`.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/` | Bienvenida e inicio del test |
| `/quiz` | Las 5 preguntas del test, una por pantalla |
| `/resultado/:perfil` | Resultado personalizado + oferta + formulario de lead |
| `/ventas` | Página de ventas (mismo resultado, con la Estación 10 por defecto) |
| `/privacidad` | Política de Privacidad |
| `*` | «No encontramos lo que buscas» |

Todas las rutas son públicas: no hay inicio de sesión.

## Estructura

- `/src/App.tsx` — rutas públicas del recorrido y pantalla para direcciones desconocidas.
- `/src/components/WelcomeScreen.tsx` — portada e inicio del test.
- `/src/components/QuizScreen.tsx` — cinco preguntas, progreso, ilustraciones y selección de estación.
- `/src/components/ResultScreen.tsx` — resultado, reto, formulario con consentimiento, imagen de estación y ofertas.
- `/src/components/PrivacyScreen.tsx` — política de privacidad.
- `/src/lib/leads.ts` — llamada a la Edge Function `submit-lead`.
- `/supabase/functions/submit-lead/index.ts` — valida el envío, guarda el lead y remite los campos de contacto y resultado al webhook privado de Apps Script.
- `/supabase/migrations/001_lead_submission_limits.sql` — tabla privada para limitar envíos.
- `/supabase/migrations/002_leads.sql` — tabla privada de leads y tabla privada de límites por IP.
- `/docs/apps-script-leads.gs` — Apps Script que recibe el POST JSON (`name`, `email`, `whatsapp`, `estacion`, `test_result`, `reto`) de `submit-lead`, escribe la fila y envía el correo con el audio. Pégalo en Google y crea una nueva versión de la implementación.

## Envío de leads

La Edge Function `submit-lead` valida el consentimiento, la estación y los campos, registra el lead en `public.leads` y hace POST JSON desde el servidor a la URL leída únicamente mediante `Deno.env.get('APPS_SCRIPT_WEBHOOK_URL')`. Web3Forms y Resend no forman parte de este flujo. El navegador recibe `{ success: true }` solo después de que la función complete el registro y la respuesta HTTP del webhook sea exitosa.

Flujo actual: navegador → Edge Function `submit-lead` (Supabase, sin JWT, con validación, campo trampa, origen y límite por IP) → Google Apps Script. Las tablas mantienen RLS activado y no conceden acceso a `anon` ni `authenticated`; solo la función escribe en ellas con la clave de servicio. Las rutas `/` y `/quiz` son públicas y no requieren inicio de sesión.

## Configuración del backend

Conecta el proyecto de Supabase de esta app en «Conectores». Aplica las migraciones pendientes en orden y despliega `submit-lead` mediante un plan aprobado. Configura `APPS_SCRIPT_WEBHOOK_URL` y `SUPABASE_SERVICE_ROLE_KEY` como secretos de la Edge Function desde el panel de Supabase. La función no exige sesión (la app es pública) y usa la clave privilegiada solo en el servidor para insertar en las tablas con RLS; nunca la incluyas en el cliente ni en el chat.

## Hotmart

El checkout se configura en `/src/components/ResultScreen.tsx` mediante `ENLACE_HOTMART`.

## Desarrollo exportado

```bash
npm install
npm run dev
npm run build
```
