# FABOLOUS — cierre integral y criterios de entrega

## Rama de trabajo
- Rama: `feat/fabolous-full-release-v1`
- Base funcional: `feat/jaguar-level-up-ritual-v174` (descendiente de main, incluye evolución Jaguar y ritual de misión).
- Entorno de destino: Preview aislado; producción y PR #12 permanecen intactos.
- No hacer merge a `main` ni cambiar tráfico de producción sin autorización.

## Estado de auditoría (2026-12-03)
La aplicación existente es un Cloudflare Worker monolítico con módulos de cuenta, hábitos, misión diaria, rutinas, desafíos, objetivos, planes semanales, seguimiento, progresión adaptativa, XP/niveles, recompensas, aprendizaje de estrategias, alertas tempranas, recordatorios, notificaciones push, exportación y eliminación de cuenta.

Workers observados:
- `hdp-mvp-preview`: Preview principal, con D1 aislada `b576da32-62eb-4b1c-b659-cd851e8817d0`.
- `hdp-jaguar-preview-v174`: Preview Jaguar, con D1 aislada diferente.
- `fabolous-personal-cinematic-prototype`: prototipo humano independiente sin persistencia.
No asumir que los tres entornos comparten datos o despliegues.

## Jaguar
- Mantener su lógica como módulo legado independiente, sin protagonismo en la experiencia principal.
- Ocultarlo de la pantalla principal mientras el avatar humano sea el centro de la experiencia.
- No permitir que sus hitos alteren la progresión, la anatomía ni las celebraciones del avatar humano.
- Verificar su progresión y ritual con pruebas de regresión antes de consolidar.
- No afirmar validación visual del modelo en Android hasta comprobarlo en el dispositivo.

## Avatar humano — arquitectura aprobada
Separar:
- `lifeStage`: etapa narrativa (niñez, adolescencia, adultez, adultez atlética).
- `developmentProfile`: capacidades elegidas (condición física, conocimiento, disciplina, bienestar, liderazgo, relaciones).
- El recorrido del avatar comienza al elegir niño o niña; el perfil guarda una línea base para que misiones anteriores no salten la etapa infantil.
- Umbrales desde esa elección: 0–2 misiones = niñez; 3–8 = adolescencia; 9–29 = adultez; 30 o más y al menos 8 misiones de condición física = adultez atlética.
- El hito de 18 misiones representa consolidación del adulto; 30 misiones abre la evaluación de especialización atlética.
Reglas:
- El progreso intelectual o social no modifica la musculatura.
- La etapa atlética es opcional y depende de metas físicas sostenidas.
- Fallar o pausar no envejece hacia atrás ni degrada el cuerpo.
- Avatar infantil vestido, neutral y no sexualizado.
- No cámara, fotos, reconocimiento facial ni biometría.

## Evaluación de motor 3D
Ara 3D Gen (`olatunde85/3d-gen`) es la primera opción técnica a validar:
- Código MIT; datos de personaje MakeHuman CC0 1.0, según sus archivos de licencia.
- El parámetro `age` cubre aproximadamente 1–90 años; los puntos de referencia del proyecto son 11 años (0.1875), 25 años (0.5) y 90 años (1.0).
- El motor mezcla morph targets de infancia/juventud/adultez y permite controlar musculatura por separado.
- Exporta GLB riggeado con un único ciclo de reposo de 3,2 segundos (Idle), para mantener movimiento sutil sin descargar las 261 animaciones del generador.
- El comentario del propio motor advierte que algunos morph targets de bebé no están distribuidos; no utilizar edades inferiores a 11 sin comprobar el resultado.
- Validar el modelo a 11 años como inicio infantil, 16–17 como adolescencia y 25–30 como adultez.
- Generar las etapas con la misma semilla y parámetros de identidad (piel, ojos, cabello y rasgos) para mantener continuidad.
- La generación high-detail v3 produjo 8 GLB (masculino/femenino × niñez/adolescencia/adultez/adultez atlética), con tamaños publicados de aproximadamente 10,54–10,56 MB por modelo. La pipeline verificó estructura GLB 2.0, rig, ciclo Idle, geometría y límite de hasta 130.000 triángulos; el manifiesto contiene los valores exactos por modelo.
- Cada GLB conserva rig, 20 morph targets y un ciclo Idle ligero de 3,2 segundos; se evita cargar las 261 animaciones del generador.
- La etapa atlética v3 aumenta la musculatura y utiliza ropa deportiva sin desnudar al personaje; se conserva vestuario casual en niñez, adolescencia y adultez.
- La carga es por etapa actual: el dispositivo descarga un solo GLB, no los ocho.

## Recuperación de contraseña
Existe una rama separada con flujo Mailjet:
- `/api/forgot-password` y `/api/reset-password`.
- Tokens de un solo uso, hash, expiración de 15 minutos y cierre de sesiones después del cambio.
- Depende de `MAILJET_API_KEY`, `MAILJET_SECRET_KEY` y `MAILJET_SENDER_EMAIL`.
- No se han confirmado secretos en el Worker principal; sin ellos el endpoint devuelve 503 y no modifica la cuenta.
- Portar el código de forma quirúrgica solo después de revisión y probar el flujo en D1 Preview.
- No alterar contraseñas ni cuentas reales durante pruebas.

## Estado de implementación en la rama de cierre
- Recuperación por correo incorporada, con dependencia Mailjet pendiente de configuración.
- Cola de notificaciones push integrada con reintentos y protección de endpoint; pruebas SQLite aprobadas.
- Perfil de avatar humano persistente, categorías de misión fitness/conocimiento/liderazgo y contadores monotónicos integrados.
- Tablas `avatar_profiles` y `password_reset_tokens` creadas en la D1 aislada de Preview; ambas sin registros nuevos. `avatar_profiles` ya incluye los siete contadores de línea base.
- Ocho modelos humanos publicados en el prerelease `fabolous-avatar-models-v3`; cada GLB tiene rig, 20 morph targets y un ciclo Idle de 3,2 segundos. El modelo atlético usa una silueta y vestuario diferenciados. El Worker sirve los GLB desde ese bundle con caché de un año.
- El modelo del Jaguar queda fuera de la experiencia principal y se conserva solo como módulo legado oculto; el avatar humano es el único protagonista visual. La carga del modelo humano se realiza por etapa.
- El Preview completo ya está desplegado en `https://fabolous-full-preview.hdp-experience.workers.dev/`; incluye UI humana, ocho modelos GLB v3 y el Jaguar adulto CC0. No se ha validado visualmente en Android físico.

## Plan de cierre
1. Congelar el estado de la rama base y comparar los despliegues de Preview.
2. Auditar rutas, autenticación, autorización por usuario, CSRF/origen, límites de entrada y consultas D1.
3. Integrar y ejecutar pruebas automatizadas de módulos principales y seguridad.
4. Portar recuperación por correo con manejo explícito de proveedor no configurado.
5. Producir y revisar ocho modelos humanos con continuidad de identidad; confirmar la diferencia visual de la etapa atlética.
6. Integrar perfil y progresión del avatar con feature flag y migración D1 aditiva.
7. Optimizar carga móvil, accesibilidad, fallback sin WebGL y movimiento reducido.
8. Desplegar solo a Preview, ejecutar smoke tests y regresión.
9. Entregar URL de Preview, versión/commit, matriz de pruebas y pendientes.

## Criterios de aceptación para el Preview final
- Registro, login, logout y recuperación probados con cuenta de prueba.
- Aislamiento entre usuarios confirmado en las rutas protegidas.
- Hábitos, misión, rutinas, progreso, XP, recompensas y exportación consistentes tras recarga.
- No duplicar XP por reintentos o llamadas repetidas.
- La experiencia principal muestra al avatar humano como protagonista; el módulo Jaguar no compite visualmente ni altera sus hitos.
- La identidad humana es reconocible entre etapas; metas no físicas no alteran el cuerpo.
- Fallback usable si el GLB/WebGL falla o el dispositivo tiene recursos limitados.
- UI usable en Android móvil, sin desbordamientos ni controles inaccesibles.
- Ninguna escritura sobre producción ni modificación destructiva de datos.
- Cada afirmación de validación respaldada por prueba ejecutada; las pruebas manuales pendientes se identifican expresamente.


## Actualización human-first y audio (2026-12-04)
- La pantalla principal oculta el módulo Jaguar para dar prioridad visual al avatar humano; las rutas y datos heredados se conservan sin intervenir en la evolución humana.
- La adultez se consolida entre 9 y 29 misiones. La etapa atlética exige 30 misiones totales y al menos 8 misiones de condición física.
- Efectos originales Web Audio para clic, misión completada y evolución de etapa; el usuario puede silenciarlos y la preferencia queda guardada localmente.
- Los sonidos de misión/evolución se ejecutan después de que el servidor confirma la finalización y se compara el estado del avatar.
- Pendiente: validación automatizada en el HEAD actual, reproducción real en Android, accesibilidad de controles, rendimiento y validación visual de cada GLB.


## Mejora de fiabilidad móvil — temporizador de enfoque (2026-12-04)
- El temporizador ya no descuenta un segundo por cada ejecución de `setInterval`, porque Android y otros navegadores pueden limitar los intervalos cuando la pestaña queda en segundo plano o la pantalla se apaga.
- La sesión calcula una hora límite absoluta y deriva el tiempo restante desde el reloj; al volver a primer plano reconcilia inmediatamente el contador.
- Pausar conserva el tiempo restante calculado; completar y reiniciar limpian el plazo activo.
- Se añadió una prueba de regresión estática para impedir que vuelva el decremento dependiente del intervalo.
- Pendiente: validación manual en Android con pantalla apagada, cambio de app, pausa/reanudación y sesión completada.


## Evolución visual y puente editorial (2026-12-04)
- La marca de producto se presenta como FABOLOUS; HOMBRE DEL PROCESO se mantiene como libro fuente y producto editorial independiente.
- La pantalla principal incorpora un bloque editorial discreto que explica la relación entre el libro y la app y dirige al sitio WordPress conocido: https://hombredelproceso.wordpress.com/.
- No se presenta un botón de compra ni se afirma que exista checkout activo: el enlace conduce a conocer el libro y sus novedades. La preventa/compra directa requiere validar la página comercial y el checkout real.
- La escena del avatar se rediseña con iluminación radial, profundidad, suelo técnico, sombra, encuadre responsive y tratamiento visual consistente con la identidad grafito/dorado.
- El selector de representación, progreso y jerarquía del avatar reciben un tratamiento visual más premium; se mantiene el fallback de error del modelo y el progreso guardado.
- Se eleva la generación de modelos Ara 3D Gen de detalle bajo a alto. La pipeline valida GLB de hasta 24 MB y 130.000 triángulos como límites de aceptación, no como valores garantizados. El bundle solo se publicará si los ocho modelos cumplen rig, Idle, geometría y tamaño.
- La calidad visual final no se considera aprobada hasta revisar render real de las ocho variantes y medir descarga/tiempo de carga en Android de gama media.
- La página de inicio y el manifiesto PWA ahora identifican FABOLOUS como app; HOMBRE DEL PROCESO conserva su identidad editorial.
- Próximo paso comercial: confirmar una sola página oficial de conversión para lista de lanzamiento y venta de formatos físico/eBook, con precios, disponibilidad y checkout. No duplicar formularios ni inventar enlaces de pago.


## Resultado de la generación high-detail v3 (2026-12-04)
- Workflow de assets #8 completado con éxito; se publicaron los ocho modelos high-detail en el prerelease `fabolous-avatar-models-v3`.
- Tamaño por modelo: aproximadamente 10,54–10,56 MB; se descarga solo el GLB correspondiente a la etapa y representación elegidas.
- La pipeline validó los ocho archivos y publicó `avatar-manifest.json` y `LICENSE.txt`.
- GitHub Actions de regresión #120 aprobó 56/56 pruebas en HEAD `0a5600ec936ad6fef245518c8c71b0334e40fcb3`.
- La validación del bundle confirma estructura/rig/animación/tamaño/geometría; no sustituye la revisión visual en navegador Android ni la medición real de GPU y tiempo de carga.
