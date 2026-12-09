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
| `/admin` | Panel privado protegido; redirige a inicio de sesión si no hay sesión |
| `/admin/iniciar-sesion` | Inicio de sesión del área privada |
| `/admin/registros` | Panel protegido con sesión y autorización explícita |
| `*` | «No encontramos lo que buscas» |

Las rutas `/`, `/quiz`, `/resultado/:perfil`, `/ventas` y `/privacidad` son públicas y no requieren inicio de sesión. `/admin/registros` exige una sesión activa y una autorización en `public.lead_admins`; iniciar sesión por sí solo no concede acceso.

## Estructura

- `/src/App.tsx` — rutas públicas y rutas del área privada.
- `/src/components/WelcomeScreen.tsx` — portada e inicio del test.
- `/src/components/QuizScreen.tsx` — cinco preguntas, progreso, ilustraciones y selección de estación.
- `/src/components/ResultScreen.tsx` — resultado, reto, formulario con consentimiento, imagen de estación y ofertas.
- `/src/components/PrivacyScreen.tsx` — política de privacidad.
- `/src/components/AdminScreen.tsx` — formulario de inicio de sesión.
- `/src/components/AdminPanel.tsx` — panel privado de registros con control de autorización.
- `/src/components/ProtectedAdmin.tsx` — verificación de sesión para la ruta del panel.
- `/src/lib/leads.ts` — envío del formulario a la función de servidor.
- `/supabase/functions/submit-lead/index.ts` — valida y procesa el formulario desde el servidor.
- `/supabase/migrations/001_lead_submission_limits.sql` — control de frecuencia.
- `/supabase/migrations/002_leads.sql` — almacenamiento de registros y control de frecuencia.
- `/supabase/migrations/003_admin_lead_access.sql` — autorización del panel y lectura restringida de registros.

## Envío del formulario

La función de servidor valida el consentimiento, la estación y los campos, guarda el registro y lo remite al servicio de correo configurado. El navegador recibe `{ success: true }` solo cuando el procesamiento termina correctamente.

El formulario se procesa en el servidor con validación y límites de frecuencia. Las rutas públicas del test no exigen inicio de sesión.

## Acceso al panel privado

`/admin` y `/admin/registros` están protegidas por sesión; al visitar `/admin` sin sesión, se redirige a `/admin/iniciar-sesion`. Los registros se muestran en `/admin/registros`, protegido por sesión y por una fila de autorización en `public.lead_admins`. La política de la base de datos limita la consulta de `public.leads` a cuentas autorizadas. La autorización debe asignarse desde el backend de forma controlada; crear una cuenta no concede acceso automáticamente.

## Configuración del backend

Conecta el proyecto de Supabase de esta app en «Conectores», aplica las migraciones pendientes y configura el inicio de sesión después de publicar la app. Las credenciales de servidor se configuran únicamente en el panel de Supabase; nunca las incluyas en el código del navegador.

## Hotmart

El checkout se configura en `/src/components/ResultScreen.tsx` mediante `ENLACE_HOTMART`.

## Desarrollo exportado

```bash
npm install
npm run dev
npm run build
```
