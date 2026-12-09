# Envío de leads

- La clave de Web3Forms nunca debe estar en código del cliente; solo se lee como secreto desde la Edge Function.
- El formulario de resultados solo muestra éxito cuando Web3Forms confirma el envío.
- Envíos públicos deben validar y limitarse en el servidor, con protección contra bots; los datos de leads no se guardan en una tabla pública.
