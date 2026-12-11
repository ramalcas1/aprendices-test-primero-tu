# Seguridad y verificación de rutas

- Las rutas `/`, `/quiz`, `/resultado/:perfil`, `/ventas` y `/privacidad` son públicas por diseño: no requieren sesión ni deben marcarse como privadas en el plan o en la verificación de publicación.
- La única pantalla privada es `/admin` y sus subrutas; debe exigir una sesión válida y autorización de administrador. `/iniciar-sesion` es la pantalla pública de acceso al administrador.
- Al revisar o modificar rutas, conservar explícitamente esta separación. No proteger las rutas públicas ni interpretar que se abren sin inicio de sesión como un fallo de seguridad.
- El chequeo automático puede mostrar una alerta de “pantalla privada en el plan” para `/` y `/quiz`. Esas rutas son públicas a propósito; no se deben proteger para silenciar la alerta. Mantener la clasificación definida arriba y verificar que `/admin` sí redirige a `/iniciar-sesion` sin sesión.
