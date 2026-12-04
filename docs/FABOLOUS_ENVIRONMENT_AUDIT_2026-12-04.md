# FABOLOUS — auditoría de estabilización de entornos
Fecha: 2026-12-04
Rama de auditoría: `audit/fabolous-stabilization-2026-12-04`
Base de trabajo: HEAD de PR #13 (`9672cfea4c4b08a7784228ab9f4f09869bd92462`)

## Alcance y protección
Auditoría de solo lectura sobre GitHub y Cloudflare. No se modificaron `main`, el PR #13, Workers desplegados, bases D1, secretos, Cron ni datos de usuarios. Esta rama contiene únicamente esta documentación de auditoría.

## Estado GitHub verificado
- Repositorio: `anunezg103/hombre-del-proceso-app`.
- Visibilidad: pública.
- Rama predeterminada: `main`.
- PR #13: abierto, draft, no fusionado.
- Head: `feat/fabolous-full-release-v1` en `9672cfea4c4b08a7784228ab9f4f09869bd92462`.
- Base: `feat/jaguar-level-up-ritual-v174` en `63c201158015653509cfb57c8699004a3151f007`.
- PR #13 registra 106 commits, 22 archivos, 1.431 adiciones y 87 eliminaciones.
- GitHub Actions run #131 del HEAD indicado está completado con resultado `success`; los pasos de sintaxis y suite de regresión aparecen aprobados. El PR documenta 57/57 pruebas. No se inició una nueva ejecución.
- La configuración de protección de `main` no se ha cambiado ni certificado en esta intervención.

## Workers y bindings observados
| Worker | D1 binding | Cron | Secret bindings |
|---|---|---|---|
| `fabolous-full-preview` | `hdp-development` (`b576da32-62eb-4b1c-b659-cd851e8817d0`) | Ninguno | Ninguno |
| `hdp-mvp-preview` | `hdp-development` (`b576da32-62eb-4b1c-b659-cd851e8817d0`) | `*/5 * * * *` | `VAPID_PUBLIC_KEY` |
| `hdp-jaguar-preview-v174` | `hdp-jaguar-preview-v174` (`2b062b5d-083f-4486-9957-a59ba6341cf5`) | Ninguno | Ninguno |
| `hombre-del-proceso-experience` | Ninguno | Ninguno | Ninguno |
| `fabolous-personal-cinematic-prototype` | Ninguno | Ninguno | Ninguno |

### Hallazgo P0 — D1 compartida entre Previews
`fabolous-full-preview` y `hdp-mvp-preview` están enlazados a la misma D1 `hdp-development`. Esto contradice la afirmación de aislamiento completo en la documentación de PR #13. La D1 contiene el esquema de la aplicación, incluyendo cuentas, sesiones, diarios, hábitos, misiones, recuperación y entregas Push. No se consultaron valores personales ni contenido de usuarios.

Acción requerida: decidir qué Worker conserva la D1 actual; crear una D1 nueva para el otro entorno; aplicar migraciones y verificar el esquema antes de cambiar bindings. No clonar datos personales de una base compartida a un Preview nuevo. Validar con cuentas sintéticas y comprobar aislamiento.

### Hallazgo P0 — Push no está listo en el Preview integral
- `fabolous-full-preview` no tiene Cron.
- No tiene bindings secretos VAPID.
- `hdp-mvp-preview` tiene Cron cada cinco minutos y solo el secreto `VAPID_PUBLIC_KEY`; no se observó la clave privada.
- El Preview integral tiene `VAPID_SUBJECT` como texto plano, que no sustituye las claves criptográficas.
- No se leyeron ni expusieron valores secretos.
- El handler `scheduled()` del HEAD `9672cfea` materializa recordatorios y procesa `push_deliveries`, pero también conserva llamadas directas a `dispatchPush` para alertas y seguimientos. Conviene unificar estas rutas bajo la outbox para aplicar idempotencia y reintentos de manera uniforme.

Acción requerida: generar o aportar un par VAPID válido, configurar claves únicamente como secretos, configurar Cron solo después de confirmar el handler programado y probar entrega real en suscripciones de prueba. Verificar que el handler sea idempotente y que los trabajos fallidos no generen duplicados.

### Hallazgo P1 — Recuperación de contraseña
El código y la documentación del PR describen dependencia Mailjet (`MAILJET_API_KEY`, `MAILJET_SECRET_KEY`, `MAILJET_SENDER_EMAIL`). No se verificó configuración de esos secretos en el Worker integral. La recuperación por correo no debe anunciarse como funcional hasta probar entrega y consumo de token. Mantener disponible el mecanismo gratuito de códigos de recuperación ya implementado; no introducir gasto recurrente sin aprobación.

### Hallazgo P1 — Producción y repositorio
- La visibilidad del repositorio es pública.
- El Worker `hombre-del-proceso-experience` no presenta bindings D1 en la configuración consultada; su rol de producción no queda confirmado por este dato aislado.
- No se modificó la visibilidad del repositorio ni configuración de seguridad de cuenta.
- Se requiere identificar dominio, Worker, base D1 y deployment de producción antes de cualquier acción sobre producción.

## Plan de remediación aprobado para trabajo en Preview
1. Confirmar propietario y uso actual de cada entorno; conservar `hdp-jaguar-preview-v174` como referencia protegida.
2. Separar D1 de los dos Previews que hoy comparten `hdp-development`; cambio de binding solo tras validar esquema y plan de datos sintéticos.
3. Revisar handler `scheduled()`, colas/outbox, deduplicación y política de reintentos antes de configurar Cron.
4. Configurar VAPID como secretos y probar suscripción, envío, expiración y reintentos en Android.
5. Mantener recuperación gratuita; probar el flujo de códigos. Evaluar correo solo con proveedor y costo aprobados.
6. Ejecutar regresión automatizada desde el HEAD exacto y pruebas E2E con usuarios sintéticos.
7. Auditar seguridad de autenticación, autorización por usuario, exportación, eliminación, límites y CSRF/origen.
8. Optimizar GLB y medir FPS, memoria y tiempo de carga en Android real antes de aprobar la experiencia visual.
9. No fusionar PR #13 ni desplegar a producción hasta cerrar criterios de aceptación y obtener autorización específica.

## Criterio de cierre
Cada remediación debe acompañarse de evidencia: configuración observada, commit exacto, prueba ejecutada y resultado. Los estados deben distinguirse como implementado, probado automáticamente, probado manualmente y pendiente.
