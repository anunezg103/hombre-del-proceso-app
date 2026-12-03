# Auditoría de línea base — HOMBRE DEL PROCESO (V174)

Fecha: 2026-12-02 / revisión técnica: 2026-12-03  
Estado: diagnóstico estático y lectura de metadatos; sin cambios al Worker ni a la base de datos.

## 1. Identidad de la referencia protegida

- Worker: `hdp-mvp-preview`
- Versión Cloudflare activa y verificada: **174**
- ID: `8901d970-3f46-44aa-8aad-e6c196acefca`
- Deployment activo: `07f61026-4ae4-43cf-b9ef-60e10fcf10e9`
- Distribución verificada: **100 %** a la versión 174.
- Fuente GitHub: `baseline/cloudflare-v174-2026-12-02`
- SHA del blob `worker.js`: `d7bcdc1f8e05236894899dfc7c252a22fd18e81d`
- Tamaño del archivo: 322,539 caracteres.
- Bindings verificados: D1 `DB` y secret `VAPID_PUBLIC_KEY`.

**Regla:** esta rama y esta versión son referencia de solo lectura. Ningún cambio de producto debe escribirse sobre ellas.

## 2. Validaciones realizadas

| Control | Resultado |
|---|---|
| Sintaxis del Worker | Correcta al compilar el archivo en el parser JavaScript |
| Extracción del HTML principal | Correcta |
| Scripts inline de la página | 4 encontrados; scripts no vacíos pasan análisis sintáctico |
| Versión activa Cloudflare | Confirmada como 174 |
| Distribución | 100 % a V174 |
| Binding D1 y clave pública VAPID | Presentes |
| Lectura del esquema D1 | Correcta, solo lectura |
| Prueba visual en Android | No ejecutada |
| Prueba real de registro/login y flujos | No ejecutada |
| Prueba de rendimiento WebGL/GPU | No ejecutada |
| Prueba integral de notificaciones push | No ejecutada |

La compilación y el análisis sintáctico no equivalen a una prueba funcional o visual.

## 3. Arquitectura observada

- Aplicación servida desde un Cloudflare Worker.
- Frontend HTML/CSS/JavaScript integrado en la constante `PAGE` de `worker.js`.
- API bajo el prefijo `/api`.
- Persistencia en Cloudflare D1.
- Autenticación mediante cookie de sesión `HttpOnly; Secure; SameSite=Strict`, con token aleatorio y hash almacenado.
- Web Push con endpoints de suscripción y procesamiento programado.
- PWA con manifest, icono SVG y service worker.
- Jaguar procedural con Three.js; geometría construida en JavaScript, materiales físicos/estándar, textura de pelaje generada en canvas y 1,250 instancias de pelo.

## 4. Superficie funcional identificada

Se detectaron rutas para:
- Cuenta, registro, login, logout, recuperación y exportación.
- Hábitos, rutinas, progreso y estadísticas.
- Misión diaria y finalización.
- Objetivos, hitos y acciones.
- Retos y desafíos.
- Plan semanal, revisiones semanales y mensuales.
- Diario, continuidad, recuperación y seguimiento.
- Alertas tempranas, recordatorios y notificaciones.
- Preferencias, insights, evolución, recompensas y primera semana.

La presencia de una ruta no certifica que su flujo esté libre de errores. Cada flujo requiere pruebas funcionales.

## 5. Base de datos observada

La consulta de solo lectura a D1 identificó **32 tablas de aplicación** y **20 índices explícitos**, además de índices automáticos de SQLite.

Entidades relevantes:
- usuarios, sesiones, intentos de autenticación y códigos de recuperación;
- hábitos, completamientos, rutinas y misiones diarias;
- objetivos, hitos y acciones;
- revisiones semanales y mensuales, diario y continuidad;
- retos, recompensas y preferencias;
- recordatorios, bandeja de notificaciones, suscripciones y entregas push;
- alertas tempranas y revisiones de progresión.

No se modificaron filas ni esquema durante esta auditoría.

## 6. Jaguar 3D: comportamiento real de V174

El modelo es procedural y se construye mediante geometría Three.js. Incluye:
- torso, grupa, tórax, cuatro extremidades, cabeza, hocico, orejas y cola;
- materiales de pelaje dorado, crema y oscuro;
- textura generada proceduralmente con variación y manchas;
- 1,250 instancias de pelo;
- animación continua de respiración, cabeza, cola y patas;
- accesorios de pañal y biberón definidos en la geometría.

**Hallazgo clave:** V174 es la referencia del jaguar adulto. El método `setStage(n)` actual solo limita la etapa, restablece escalas fijas y oculta pañal y biberón. No existe todavía una transformación anatómica real de cachorro a adulto. El cálculo de `renderGuardian` determina etapas de progreso, pero no produce por sí mismo modelos anatómicos diferentes.

Por tanto, el objetivo futuro de cachorro no debe implementarse alterando ni reemplazando el adulto de V174. Requiere un diseño anatómico separado y una transición validada contra la referencia original.

## 7. Seguridad: controles presentes y asuntos por verificar

Controles observados:
- PBKDF2-SHA-256 con 100,000 iteraciones para contraseñas.
- Token de sesión aleatorio de 32 bytes; se almacena su hash.
- Cookie HttpOnly, Secure y SameSite=Strict, con expiración de 14 días.
- Límite de intentos de login por correo y de registros por IP.
- Validación de origen para API; límite de tamaño de cuerpo de 16 KiB.
- Respuestas JSON con no-store, nosniff, referrer-policy, frame-options y permissions-policy.
- CSP para la app con default-src self, scripts inline y jsdelivr, imágenes propias/data/Wikimedia, conexión self y worker self.

Puntos que requieren una auditoría específica antes de cambios de seguridad:
1. Política CSP permite scripts inline y carga de scripts desde CDN; no se observó nonce/hash de scripts.
2. La validación de origen permite solicitudes sin encabezado Origin; debe evaluarse con el modelo de amenazas y la protección SameSite existente.
3. El bloqueo de login se basa en correo; probar resistencia a abuso de bloqueo de cuentas y considerar límites adicionales.
4. Confirmar pinning/actualización controlada de Three.js y dependencias CDN.
5. Revisar manejo de errores, retención y limpieza de sesiones, intentos de autenticación y entregas push.
6. Verificar los permisos reales y rotación de secretos; no se inspeccionaron valores secretos.

Estos puntos son tareas de revisión, no afirmaciones de vulnerabilidad explotada.

## 8. Riesgos y prioridades

### P0 — proteger la referencia
- No editar V174 ni su rama.
- No desplegar cambios sobre el Worker sin pruebas y aprobación.
- Mantener recuperación inmediata a la versión 174.

### P1 — validar funcionamiento base
- Probar en Android: acceso, registro, navegación, persistencia, misión diaria y cierre de sesión.
- Probar WebGL y carga del jaguar en dispositivos móviles.
- Comprobar PWA, instalación, caché y actualización del service worker.
- Probar recordatorios y Web Push en un dispositivo real.

### P2 — documentar el producto
- Inventariar pantallas, rutas, estados vacíos, errores y reglas de negocio.
- Asociar cada función con una prueba reproducible.
- Identificar duplicaciones y acoplamientos en el Worker monolítico antes de modularizar.

### P3 — evolución del jaguar
- Congelar capturas de referencia del adulto V174 desde Android.
- Crear un brief anatómico para el cachorro.
- Prototipar en una rama aislada, sin tocar el modelo adulto original.
- Comparar cachorro y adulto en la misma cámara, iluminación, materiales y encuadre.
- Rechazar cambios que solo reduzcan o deformen el adulto.

## 9. Decisión del comité

**Estado de V174: protegida y técnicamente parseable; no certificada funcionalmente en Android.**

No se recomienda iniciar una reescritura general ni modificar el jaguar todavía. La siguiente actividad correcta es ejecutar pruebas funcionales guiadas de V174 y registrar evidencia reproducible. Una vez cerrada esa línea base, se priorizará un módulo por vez.

## 10. Evidencia y límites

Fuentes revisadas:
- `worker.js` en `baseline/cloudflare-v174-2026-12-02`.
- Metadatos de la versión y deployment de Cloudflare.
- Esquema SQLite de D1 consultado en modo lectura.

No se realizaron capturas de pantalla, automatización de navegador, interacción real con Android ni transacciones de usuario. No se afirma que esas pruebas hayan pasado.


## 11. Hallazgo adicional: rutas duplicadas de recuperación

La inspección completa del router encontró dos bloques `GET /api/recovery` y dos bloques `POST /api/recovery` dentro del mismo manejador. El primer bloque de cada método responde antes de que la ejecución alcance al segundo; por tanto, el segundo bloque queda inalcanzable.

Impacto:
- Hay dos implementaciones distintas de la misma funcionalidad.
- La primera implementación de POST selecciona estrategia usando historial de evaluaciones y crea una revisión a tres días.
- La segunda implementación de POST registra una recomendación fija y no crea esa revisión.
- La primera implementación es la que actualmente prevalece por orden del router.
- La duplicación aumenta el riesgo de que una futura corrección se aplique al bloque equivocado.

Clasificación: **P1 — deuda técnica y riesgo de comportamiento inconsistente**, no evidencia por sí sola de caída del servicio.

Acción recomendada:
1. No modificar V174.
2. En una rama de corrección separada, consolidar GET y POST en un único bloque por método.
3. Definir un contrato JSON único y comprobar que coincide con lo que consume el frontend.
4. Añadir pruebas de regresión para los siete obstáculos, registro del evento y programación de revisión.
5. Desplegar únicamente a preview tras aprobación y pruebas.

La búsqueda estática encontró 60 rutas API declaradas, con 58 combinaciones únicas de ruta/método debido a estos dos pares duplicados.

## 12. Estado de auditoría actualizado

La auditoría de código estático ya identificó una corrección prioritaria concreta. No se realizó todavía una prueba de ejecución de la ruta de recuperación ni se cambió su comportamiento. La versión 174 continúa protegida e intacta.
