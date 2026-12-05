# FABOLOUS — entrega de Preview final
Fecha: 2026-12-04

## Acceso
- Preview: https://fabolous-final-preview.hdp-experience.workers.dev/
- Worker: `fabolous-final-preview`
- Deployment inicial: `8422bb84038c4fd8adacc72b89d32616`\n- Deployment optimizado: `9315a29f5eed47cc9dcf4c307a67732e`
- Version tag: `acac60dfc3fd46a689afe6862184810d`
- Código fuente: rama `feat/fabolous-final-preview-v1`
- Commit de la última versión de Worker desplegada: `f9a024732a41f09ee8a31002c7f6cc90159eaf59`\n- Commit de pruebas de regresión adicionales: `18cc6b937af6ac855ae2295900700e46282c38cf`

## Aislamiento de datos
- D1: `fabolous-final-preview-db`
- UUID: `9fb54043-b785-4edf-a95a-e2f5fa09b17f`
- Base nueva, sin datos de usuarios copiados.
- Se copiaron únicamente las definiciones de esquema desde `hdp-development`.
- Verificación: 35 tablas totales (incluida tabla interna de Cloudflare) y 21 índices.
- El primer registro debe realizarse con una cuenta nueva de prueba.

## Cambios entregados
- Navegación principal reducida a cinco destinos: Hoy, Compromisos, Bitácora, Mi camino y Más.
- Recuperación, Rutinas, Desafíos y Recordatorios siguen disponibles desde Más.
- Las alertas inteligentes y seguimientos del proceso se convierten en recordatorios pendientes y pasan por la cola de entregas Push; ya no llaman al envío directo desde el handler programado.
- Se añadieron pruebas estáticas específicas de navegación y outbox.\n- Se corrigió la estructura del documento HTML: los estilos de navegación y herramientas secundarias ahora permanecen dentro del encabezado, no después del cierre de `html`.\n- Se reforzaron los objetivos táctiles y el ajuste de texto de la barra móvil de cinco destinos.\n- Se añadieron pruebas de regresión para estructura HTML, navegación móvil, herramientas secundarias, etapas/modelos del avatar y puente comercial del libro.
- Worker desplegado con handlers `fetch` y `scheduled`.
- Cron configurado cada cinco minutos.

## Limitaciones conocidas antes de validar Push real
- Las claves `VAPID_PUBLIC_KEY` y `VAPID_PRIVATE_PKCS8` no se pudieron configurar mediante la conexión actual. No se generaron ni expusieron claves.
- Por tanto, las tareas programadas pueden procesar recordatorios y crear notificaciones internas, pero la entrega Push a Android todavía no está certificada y permanecerá pendiente hasta configurar ambas claves como secretos del Worker.
- La ejecución de GitHub Actions de esta rama no quedó disponible para consulta. Cloudflare aceptó el módulo Worker y registró los handlers `fetch` y `scheduled`, pero esto no sustituye la suite de regresión ni la prueba manual en Android.
- La inspección visual en un teléfono Android físico sigue pendiente.\n- La comprobación HTTP automatizada desde el entorno de herramientas recibió una respuesta 403; no se tomó como prueba de disponibilidad visual ni de funcionamiento del navegador del usuario. La validación directa desde Chrome Android sigue siendo obligatoria.

## Cómo validar
1. Abrir el Preview desde Android Chrome.
2. Crear una cuenta nueva de prueba; no hay datos personales migrados.
3. Completar la elección de personaje y el onboarding.
4. Probar Hoy, Compromisos, Bitácora y Mi camino.
5. Abrir Más y comprobar Retomar, Rutinas, Desafíos y Recordatorios.
6. Completar una misión, recargar y comprobar persistencia y progresión.
7. Instalar desde el menú de Chrome si se desea probar la PWA.

## Protección
- No se modificó `main`.
- PR #13 permanece abierto y en borrador.
- PR #15 permanece abierto y en borrador.
- No se cambió el tráfico de producción.
- Los Previews históricos y sus bases originales se conservaron.
- Este Preview final usa un Worker y una D1 nuevos.
