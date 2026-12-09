# Diagnóstico Primero Tú

## Descripción

Mini app web de la marca «Aprendices · Primero Tú» para padres jóvenes, basada en el e-book «¡Primero Tú!» (11 estaciones + audiolibro). Test interactivo que deriva a la compra en Hotmart. Estética minimalista, cálida, acuarela/editorial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · PWA · Supabase Edge Functions

El formulario procesa los datos mediante una función de servidor.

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
- `/src/lib/leads.ts` — envío del formulario a la función de servidor.
- `/supabase/functions/submit-lead/index.ts` — valida y procesa el formulario desde el servidor.
- `/supabase/migrations/001_lead_submission_limits.sql` — control de frecuencia.
- `/supabase/migrations/002_leads.sql` — almacenamiento de registros y control de frecuencia.

## Envío del formulario

La función de servidor valida el consentimiento, la estación y los campos, guarda el registro y lo remite al servicio de correo configurado. El navegador recibe `{ success: true }` solo cuando el procesamiento termina correctamente.

Las rutas `/` y `/quiz` son públicas y no requieren inicio de sesión. El formulario se procesa en el servidor con validación y límites de frecuencia.

## Configuración del backend

Conecta el proyecto de Supabase de esta app en «Conectores», aplica las migraciones pendientes y despliega la función de servidor mediante un plan aprobado. Las credenciales de servidor se configuran únicamente en el panel de Supabase; nunca las incluyas en el código del navegador.

## Hotmart

El checkout se configura en `/src/components/ResultScreen.tsx` mediante `ENLACE_HOTMART`.

## Desarrollo exportado

```bash
npm install
npm run dev
npm run build
```
