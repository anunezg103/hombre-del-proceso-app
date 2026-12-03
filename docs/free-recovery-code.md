# Recuperación de acceso sin costo

## Decisión
La recuperación de contraseña usa exclusivamente funciones propias del Worker y D1. No requiere dominio, proveedor de correo, licencia ni suscripción. Costo adicional previsto: **USD 0.00**.

## Flujo
- Al registrarse, la aplicación genera un código de recuperación mediante el endpoint autenticado existente y lo muestra en un panel obligatorio, adaptado a móvil, con acción de copiar y confirmación antes de continuar.
- El usuario debe copiarlo y guardarlo fuera de la aplicación.
- Si pierde la contraseña, introduce correo, código y una nueva contraseña.
- El servidor compara el hash y, dentro de una operación D1 por lotes, condiciona el cambio de contraseña al código vigente, consume ese código e invalida las sesiones activas. La condición evita que dos solicitudes concurrentes reutilicen el mismo código.
- Después de iniciar sesión, el usuario puede generar un código nuevo desde Configuración. El nuevo código invalida el anterior.

## Seguridad y límites
- El código se genera con `crypto.getRandomValues` y se almacena como SHA-256; no se guarda en texto plano.
- La recuperación requiere correo de cuenta + código secreto.
- La contraseña nueva debe tener entre 10 y 128 caracteres.
- Los intentos se limitan por correo.
- No se envían correos ni se depende de proveedores externos.
- Un código es de un solo uso; después de recuperarlo debe generarse otro desde Configuración.

## Cuentas ya existentes
Las cuentas existentes no reciben retroactivamente un código. El titular debe iniciar sesión y generarlo desde Configuración. Si ya perdió la contraseña y nunca guardó un código, no existe una recuperación automática segura y gratuita con la información actual. No se deben alterar cuentas ni restablecer contraseñas manualmente sin verificar al titular.

## Estado de despliegue
Esta mejora vive en una rama aislada basada en `baseline/cloudflare-v174-2026-12-02`. CI y compilación del Worker temporal aprobadas. El Worker temporal está desplegado; falta la prueba funcional real desde Android. Producción y D1 productiva permanecen intactas.
