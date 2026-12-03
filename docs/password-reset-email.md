# Recuperación de contraseña por correo

## Estado
Implementación aislada en `feature/password-reset-email-v174` y desplegada únicamente en el Worker de PREVIEW `hdp-jaguar-preview-v174` el 3 de diciembre de 2026. No está fusionada con la línea base ni desplegada en producción.

La versión desplegada mantiene el código V174 de referencia y añade el flujo de recuperación por correo. El código desplegado coincide exactamente con el archivo `worker.js` de esta rama.

## Proveedor de piloto gratuito
Se utiliza Mailjet Free:
- 6.000 emails al mes.
- 200 emails por día.
- Hasta 1.000 contactos.
- No requiere tarjeta para registrarse en el plan gratuito.

Mailjet permite verificar una dirección de remitente individual mediante un enlace enviado a esa dirección; no es obligatorio tener un dominio propio para la prueba inicial.

**Limitación de entregabilidad:** Mailjet desaconseja usar remitentes de Gmail, Yahoo, Outlook u otros servicios gratuitos. Los mensajes pueden caer en spam o no entregarse. Este modo solo sirve para un piloto controlado; no debe considerarse una solución de producción fiable.

Para un lanzamiento público, utilizar un dominio propio y configurar SPF, DKIM y DMARC. La cuenta Cloudflare conectada actualmente no muestra zonas DNS administradas; si el dominio se administra en otro proveedor, los registros deberán configurarse allí.

## Configuración pendiente en PREVIEW
1. Crear una cuenta gratuita en Mailjet.
2. En Mailjet, abrir Ajustes de la cuenta → Remitentes y dominios → Añadir una dirección de remitente.
3. Introducir una dirección de correo que controles y confirmar el enlace recibido.
4. Obtener la API Key y Secret Key.
5. En el Worker de PREVIEW, añadir como secretos:
   - `MAILJET_API_KEY`
   - `MAILJET_SECRET_KEY`
6. Añadir como variables:
   - `MAILJET_SENDER_EMAIL`: exactamente la dirección verificada.
   - `MAILJET_SENDER_NAME`: `HOMBRE DEL PROCESO`.

No colocar claves en el repositorio ni compartirlas por chat. No configurar todavía en producción.

## Seguridad implementada
- Token aleatorio de 256 bits; solo se almacena SHA-256.
- Expiración de 15 minutos.
- Consumo de un solo uso.
- Respuesta genérica para evitar enumeración de cuentas.
- Límite de solicitudes por IP y correo.
- Al cambiar contraseña, se invalidan las sesiones existentes.
- Los tokens vencidos no pueden cerrar sesiones activas.
- El token se elimina de la barra de direcciones después de capturarse y se aplica `Referrer-Policy: no-referrer`.
- Si el proveedor no está configurado o rechaza el envío, no se modifica la cuenta ni la contraseña.

## Validación
- Sintaxis JavaScript del Worker: correcta en GitHub Actions.
- 10 pruebas de regresión: aprobadas en el workflow `Password reset validation`, ejecución `47184200483`.
- Despliegue de preview: correcto, versión `83c1fd63-8dc1-4472-993c-f8ec3eaa7215`, 100% del tráfico del Worker de preview.
- Verificación de coincidencia: el código descargado del Worker coincide exactamente con el `worker.js` de esta rama.

## Pruebas todavía pendientes
1. Configurar Mailjet y los secretos únicamente en PREVIEW.
2. Solicitar recuperación desde Android con una cuenta de prueba propia.
3. Confirmar llegada a bandeja principal/spam.
4. Verificar expiración, reutilización del token y sesiones revocadas.
5. Probar límites de solicitudes y correos no registrados.
6. No promover a producción hasta superar estas pruebas y disponer de un remitente autenticado con dominio propio.
