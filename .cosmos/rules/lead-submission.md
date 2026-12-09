# Envío del formulario

- Las credenciales de servicios externos nunca van en el código del navegador; se leen solo como secretos en la función del servidor.
- El formulario de resultados solo muestra éxito cuando el servicio confirma el envío.
- Los envíos públicos se validan y limitan en el servidor, con protección contra bots; los datos no se exponen desde el navegador.
