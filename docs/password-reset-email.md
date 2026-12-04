# Recuperación de contraseña por correo

## Estado en esta rama
El flujo está integrado en `worker.js` dentro de `feat/fabolous-full-release-v1`. No está desplegado en el Worker principal ni en producción.

La pantalla de acceso ofrece dos caminos:
- Restablecimiento por correo (nuevo).
- Código de recuperación guardado previamente (respaldo existente).

## Dependencia externa pendiente
El envío utiliza Mailjet y requiere configurar en el Worker de Preview:
- Secret: `MAILJET_API_KEY`
- Secret: `MAILJET_SECRET_KEY`
- Variable: `MAILJET_SENDER_EMAIL` (remitente verificado en Mailjet)
- Variable opcional: `MAILJET_SENDER_NAME` (por defecto HOMBRE DEL PROCESO)

La auditoría de bindings del Worker principal `hdp-mvp-preview` no encontró credenciales Mailjet configuradas. Sin los tres valores obligatorios, el endpoint devuelve HTTP 503 con un mensaje explícito y no cambia la contraseña. No se deben compartir claves en el chat ni guardarlas en el repositorio.

La disponibilidad y límites de cualquier plan gratuito de Mailjet deben confirmarse directamente con el proveedor. No se presupone entrega de correo hasta superar una prueba real.

## Seguridad implementada
- Token criptográficamente aleatorio de 256 bits.
- Solo se almacena SHA-256 del token.
- Caducidad a los 15 minutos y uso único.
- Respuesta genérica para no revelar si el correo está registrado.
- Límite de solicitudes por correo e IP.
- La contraseña nueva se valida entre 10 y 128 caracteres.
- Los tokens expirados se depuran al solicitar una recuperación nueva.
- La tabla usa relación con la cuenta y el flujo de eliminación también borra los tokens.
- Los tokens no se incluyen en la exportación de datos por ser credenciales temporales.
- El cambio invalida las sesiones activas.
- El token se retira inmediatamente de la barra de direcciones.
- `Referrer-Policy: no-referrer` para evitar filtración del token.
- Si falta la configuración o falla el envío, se elimina el token pendiente y la cuenta permanece intacta.

## Validación automatizada
Workflow: **FABOLOUS Preview regression validation**.

Incluye:
- Sintaxis del Worker.
- Token aleatorio y almacenamiento hash.
- Caducidad, uso único y revocación de sesiones.
- Respuesta genérica y control de configuración.
- UI de recuperación y protección del token en URL.
- Verificación de origen y tamaño de solicitud.

Las pruebas son regresiones estáticas/de invariantes. No demuestran recepción de un correo real ni un cambio de contraseña completado en Android.

## Prueba funcional pendiente
1. Configurar el proveedor y secretos solo en Preview.
2. Desplegar la rama a un Worker de Preview aislado.
3. Solicitar recuperación desde una cuenta de prueba.
4. Confirmar la recepción del correo y la validez del enlace.
5. Cambiar contraseña y verificar que la anterior deje de funcionar.
6. Verificar que las sesiones previas queden revocadas.
7. Probar token expirado, reutilizado y solicitudes repetidas.

No probar este flujo con cuentas reales del usuario ni tocar producción.
