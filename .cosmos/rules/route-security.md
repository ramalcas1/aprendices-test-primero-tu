# Seguridad y verificación de rutas

- Las rutas `/`, `/quiz`, `/resultado/:perfil`, `/ventas` y `/privacidad` son públicas por diseño: no requieren sesión ni deben marcarse como privadas en el plan o en la verificación de publicación.
- La única pantalla privada es `/admin` y sus subrutas; debe exigir una sesión válida y autorización de administrador. `/iniciar-sesion` es la pantalla pública de acceso al administrador.
- Al revisar o modificar rutas, conservar explícitamente esta separación. No proteger las rutas públicas ni interpretar que se abren sin inicio de sesión como un fallo de seguridad.
