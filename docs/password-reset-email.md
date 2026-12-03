# Recuperación de contraseña por correo

## Estado
Implementación aislada en `feature/password-reset-email-v174` y desplegada únicamente en el Worker de PREVIEW `hdp-jaguar-preview-v174`. No está fusionada con la línea base `baseline/cloudflare-v174-2026-12-02` ni desplegada en producción.

La rama conserva V174 como referencia. La recuperación por correo requiere un proveedor externo configurado; el código de recuperación de respaldo solo puede generarse desde una sesión autenticada.

## Proveedor del piloto
Se preparó integración con Mailjet. La disponibilidad, límites y condiciones comerciales del plan gratuito deben confirmarse directamente en Mailjet antes de usarlo; no se consideran garantías de entrega.

Para un lanzamiento público, utilizar un dominio propio y configurar SPF, DKIM y DMARC. Una dirección gratuita puede servir para una prueba técnica si Mailjet la acepta, pero no es una configuración recomendable para producción.

## Configuración pendiente en PREVIEW
En Cloudflare Dashboard:
1. Abrir **Workers & Pages** → `hdp-jaguar-preview-v174` → **Settings** → **Variables and Secrets**.
2. Añadir como secretos:
   - `MAILJET_API_KEY`
   - `MAILJET_SECRET_KEY`
3. Añadir como variables:
   - `MAILJET_SENDER_EMAIL`: exactamente la dirección verificada en Mailjet.
   - `MAILJET_SENDER_NAME`: `HOMBRE DEL PROCESO`.
4. Guardar y desplegar los cambios del Worker de PREVIEW.

No colocar claves en el repositorio ni compartirlas por chat. No configurar todavía en producción. Actualmente no hay secretos Mailjet configurados en el Worker de PREVIEW; por tanto, el envío real todavía no está habilitado.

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
- Para nuevas cuentas, se solicita guardar un código de respaldo mostrado una sola vez tras el registro. El código no puede recuperarse retroactivamente si el usuario no lo guardó.

## Validación automatizada
- Workflow **V174 recovery validation**: ejecución `47186990581`, completada correctamente.
- Workflow **Password reset validation**: ejecución `47186990372`, completada correctamente.
- 12 pruebas de regresión aprobadas, incluyendo generación y hash de tokens, expiración, uso único, actualización de contraseña, revocación de sesiones, respuesta genérica, configuración requerida del proveedor, protección de URL y código de respaldo tras el registro.
- Estas pruebas validan el código y sus invariantes; no demuestran que un correo real haya sido entregado ni que el flujo se haya completado desde Android.

## Despliegue y límites
- Worker actualizado: `hdp-jaguar-preview-v174`.
- Deployment ID registrado: `99494221942240bf938dd4bf0ca76654`.
- Entorno: PREVIEW únicamente.
- No se ha promovido a producción.
- La línea base V174 permanece separada y sin modificaciones por esta rama.

## Pruebas funcionales pendientes
1. Configurar Mailjet y los secretos únicamente en PREVIEW.
2. Solicitar recuperación desde Android con una cuenta de prueba controlada.
3. Confirmar recepción en bandeja principal o spam.
4. Completar el cambio de contraseña y comprobar que la contraseña anterior deja de funcionar.
5. Verificar expiración, reutilización del token y revocación de sesiones.
6. Probar límites de solicitudes y respuesta para correos no registrados.
7. No promover a producción hasta superar estas pruebas y disponer de un remitente autenticado con dominio propio.
