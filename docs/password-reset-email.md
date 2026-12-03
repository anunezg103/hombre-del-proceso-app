# Recuperación de contraseña por correo

## Estado
La función está implementada en la rama aislada `feature/password-reset-email-v174`. No está fusionada ni desplegada en producción. El envío real requiere configurar Mailjet y completar una prueba de entrega.

## Proveedor de piloto sin dominio propio
Se usa Mailjet porque permite validar una dirección de remitente individual mediante un enlace de confirmación y su plan gratuito publica una cuota de 6.000 correos mensuales / 200 diarios. Esto permite una prueba inicial sin comprar dominio.

**Limitación crítica:** Mailjet advierte que los remitentes de Gmail, Yahoo y otros servicios gratuitos tienen mayor probabilidad de caer en spam o no llegar. Por ello, este modo es solo para piloto y no debe considerarse recuperación de producción fiable. Para lanzamiento público, usar un dominio propio autenticado con SPF/DKIM/DMARC.

## Configuración en el Worker de PREVIEW
Crear cuenta en Mailjet, validar la dirección remitente y obtener API Key y Secret Key. Configurar como secretos:
- `MAILJET_API_KEY`
- `MAILJET_SECRET_KEY`

Configurar como variable:
- `MAILJET_SENDER_EMAIL` (exactamente la dirección remitente validada)
- `MAILJET_SENDER_NAME` (opcional; valor sugerido: HOMBRE DEL PROCESO)

No colocar claves en el repositorio ni compartirlas por chat. No configurar todavía en producción.

## Seguridad
- Token aleatorio de 256 bits; solo se almacena SHA-256.
- Expiración de 15 minutos.
- Consumo atómico de un solo uso.
- Respuesta genérica para evitar enumeración de cuentas.
- Limitación por IP y correo.
- Al cambiar contraseña, se invalidan las sesiones existentes.
- Si el proveedor no está configurado o rechaza el envío, no se modifica la cuenta ni la contraseña.

## Pruebas pendientes
1. Configurar credenciales solo en Worker preview.
2. Enviar solicitud a una cuenta de prueba propia.
3. Confirmar llegada a bandeja principal/spam.
4. Verificar expiración, reutilización del token y sesiones revocadas.
5. Probar desde Android.
6. No promover a producción hasta superar todo lo anterior y disponer de remitente autenticado de dominio propio.
