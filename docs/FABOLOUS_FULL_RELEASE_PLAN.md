# FABOLOUS — plan de cierre y validación

## Objetivo
Preparar una versión integral en Preview, verificable desde móvil, sin afectar producción ni datos de usuarios.

## Punto de partida auditado (2026-12-03)
- Repositorio: `anunezg103/hombre-del-proceso-app`.
- Rama de partida: `main`.
- Aplicación: Cloudflare Worker monolítico `worker.js` (~322 KB).
- Preview principal observado: `hdp-mvp-preview`, vinculado a una D1 aislada distinta de la D1 del Preview Jaguar.
- Preview Jaguar: `hdp-jaguar-preview-v174`, Worker separado.
- Prototipo de avatar humano: `fabolous-personal-cinematic-prototype`, Worker separado y sin persistencia.
- PR #12 sigue abierto como borrador; no representa una integración integral.
- La rama de restablecimiento por correo existe, pero requiere secretos MAILJET_API_KEY, MAILJET_SECRET_KEY y MAILJET_SENDER_EMAIL. No se han confirmado configurados en el Worker principal.

## Inventario funcional identificado
- Registro, inicio y cierre de sesión con cookie same-origin.
- Recuperación mediante código generado desde una sesión activa.
- Hábitos, cumplimiento y misión diaria.
- Rutinas y desafíos.
- Progreso, XP, niveles, rachas y actividad.
- Progresión adaptativa de hábitos.
- Objetivos, seguimiento, revisión semanal y mensual.
- Recompensas y canje de puntos.
- Recuperación de continuidad, aprendizaje estratégico y alertas tempranas.
- Notificaciones push y recordatorios.
- Exportación y eliminación de cuenta.
- Experiencia Jaguar/guardián en rama de evolución; requiere regresión y validación visual Android.

## Decisiones de producto — avatar personal
- Mantener separados el avatar humano y el Jaguar.
- El perfil humano distingue `lifeStage` de `developmentProfile`.
- La edad narrativa avanza por hitos; la constitución física solo responde a metas físicas y de bienestar sostenidas.
- Misiones de conocimiento, liderazgo, disciplina y relaciones no aumentan musculatura.
- No degradar apariencia por fallos, rachas perdidas o pausas.
- Avatar infantil siempre vestido, en postura neutral y sin sexualización.
- No solicitar fotografías, cámara, reconocimiento facial ni medidas biométricas.
- No integrar modelos 3D hasta validar continuidad de identidad, rig, rendimiento móvil y licencia.

## Bloqueos y dependencias
1. **Avatar 3D humano:** aún no existe una familia validada que cubra niñez, adolescencia y adultez manteniendo identidad. El prototipo CSS no es el entregable final.
2. **Recuperación por correo:** necesita configurar y verificar un proveedor de envío. No cambiar contraseñas sin un flujo comprobado.
3. **Pruebas Android:** no declarar validación visual en el teléfono del usuario sin una sesión real de prueba.
4. **Datos de prueba:** utilizar únicamente D1 de Preview; no modificar datos de cuentas reales ni producción.

## Secuencia de cierre
- P0: consolidar rama de trabajo y congelar referencia de Preview.
- P1: auditar rutas API, permisos, validación de entradas, consultas D1 y límites.
- P2: ejecutar y ampliar pruebas automatizadas de autenticación, hábitos, misión, XP, progresión, recompensas, exportación y eliminación.
- P3: integrar perfil y progresión humana detrás de feature flag, con persistencia aislada y migración aditiva.
- P4: integrar assets 3D solo tras prueba de identidad, licencia, tamaño, rig y rendimiento; conservar fallback 2D.
- P5: corregir interfaz móvil, accesibilidad, errores y estados vacíos.
- P6: desplegar únicamente a Preview, ejecutar smoke tests y regresión.
- P7: entregar URL, alcance comprobado, incidencias abiertas y pasos de validación.

## Criterios de aceptación
- Registro e inicio de sesión comprobados con cuenta de prueba.
- Los datos de una cuenta no pueden consultarse desde otra.
- Hábitos, misión, rutinas, progreso y XP conservan consistencia tras recargar.
- La evolución del avatar no altera XP, misiones ni progreso anterior.
- Fallback usable si WebGL o el modelo 3D no carga.
- Recuperación informa claramente si el correo está o no configurado.
- Sin cambios en producción ni en cuentas reales.
- Entrega con lista de pruebas ejecutadas y limitaciones no resueltas.

## Regla de despliegue
Esta rama y sus Preview son de trabajo. No fusionar a `main`, no cambiar tráfico de producción y no ejecutar operaciones destructivas sobre D1 sin autorización expresa.
