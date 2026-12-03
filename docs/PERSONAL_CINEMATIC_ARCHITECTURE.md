# FABOLOUS — Evolución personal cinematográfica
## Concepto revisado: de la infancia a la madurez elegida

### Principio de producto
El usuario elige comenzar con una representación de niño o niña. La misma identidad visual evoluciona gradualmente por infancia, adolescencia, adultez y, si sus metas lo justifican, una constitución adulta atlética. La edad narrativa y el desarrollo físico son dos ejes diferentes: completar misiones de lectura, liderazgo o disciplina no hace crecer músculos. Solo metas de entrenamiento y bienestar pueden influir en la constitución física representada.

### Reglas de diseño
- Continuidad de identidad: mantener rasgos reconocibles, tono de piel, cabello y estilo a través de las edades.
- Etapas narrativas ilustrativas: infancia, adolescencia, adultez, adultez atlética. Los umbrales definitivos no se fijan hasta analizar la economía de misiones y XP.
- No hacer que la apariencia sea una medida de valor personal. No hay cuerpos degradados por fallar, faltar o perder rachas.
- La opción niño/niña es una preferencia visual, no una limitación de metas o capacidades. En fase posterior ofrecer opciones adicionales de presentación y personalización.
- El desarrollo muscular debe ser gradual, realista, anatómicamente creíble y opcional. Incluir representación atlética femenina y masculina, sin estereotipos.
- La progresión debe reconocer capacidades invisibles: conocimiento, disciplina, bienestar, liderazgo, responsabilidad y fuerza/condición física.
- No se obliga al usuario a compartir fotografías ni datos biométricos.

### Prototipo V2
- Archivo: prototype/personal-cinematic.html
- Demo estática e independiente, sin autenticación, API ni persistencia.
- Selector niño/niña.
- Control de etapa narrativa para probar cuatro fases.
- Misiones simuladas por dimensión para comprobar que cada elección impacta una capacidad distinta.
- Solo la combinación de etapa adulta/atlética con progreso de fuerza y bienestar cambia la silueta a una constitución más atlética.
- La demo usa CSS como marcador de composición; no representa el acabado del modelo 3D final.

### Arquitectura técnica
1. **Datos existentes:** conservar misiones, XP, hábitos, rachas, logros y tablas actuales. No migrar ni renombrar columnas en el prototipo.
2. **Módulo de evolución:** separar lifeStage (edad narrativa) de developmentProfile (capacidades). No inferir la constitución corporal desde XP global.
3. **Taxonomía de misiones:** cada misión debe tener domain y weight: physical, knowledge, discipline, wellbeing, leadership, relationships u otros dominios definidos por producto. Evitar que el usuario pueda explotar una misión repetitiva para forzar una transformación.
4. **Motor de progreso:** sumar señales verificables con límites, diversidad y consistencia. La edad narrativa avanza por hitos globales; la apariencia atlética depende de objetivos físicos específicos y sostenidos, no de rachas aisladas.
5. **Perfil de representación:** guardar presentation (boy/girl/neutral cuando se amplíe), skinTone opcional, hairStyle, clothingStyle, motionPreference. Son preferencias visuales; no datos biométricos.
6. **Avatar 3D:** seleccionar una familia de modelos base riggeados con versiones de edad compatibles o crear una identidad consistente a partir de modelos con topología/estilo compatibles. Validar licencia, continuidad visual y calidad antes de descargar/integrar.
7. **Escena cinematográfica:** cámara, luz, entorno y animación cambian gradualmente con hitos. Evitar confeti, armaduras, poderes o estética infantil de videojuego.
8. **Renderer:** interfaz con fallback CSS inmediato y carga diferida de GLB. Nunca bloquear misiones ni navegación por la carga del avatar.
9. **Privacidad:** no cámara, reconocimiento facial ni subida de fotos en el MVP.
10. **Accesibilidad y rendimiento:** prefers-reduced-motion, carga móvil optimizada, texturas comprimidas, modelo bajo demanda y fallback sin WebGL.

### Reglas de integridad
- La edad representada no debe cambiar por un solo día ni por acumular XP sin sentido; usar hitos y progreso acumulado diversificado.
- Un usuario adulto que inicia la experiencia puede escoger el inicio infantil como metáfora autobiográfica. Explicar que es una línea de vida simbólica, no una representación literal de su edad actual.
- Las metas físicas deben ser elegidas por el usuario. Nunca sugerir que todos deben terminar musculosos.
- El avatar infantil se representa siempre vestido, en postura neutral, sin sexualización ni anatomía adulta.
- No usar el peso corporal, fotos o medidas físicas para decidir valor, rango o estatus.
- Fallar una misión no reduce edad, no envejece hacia atrás y no degrada el cuerpo.

### Implementación por fases con presupuesto cero
**P0 — concepto:** validar el prototipo V2 con controles locales.  
**P1 — inventario:** auditar assets CC0 riggeados, tamaños, variantes por edad y compatibilidad de animaciones.  
**P2 — sistema de identidad:** definir el perfil visual y las reglas de continuidad.  
**P3 — integración en Preview:** feature flag; consumir /progress sin alterar la lógica existente.  
**P4 — prueba móvil:** Android gama media, velocidad de carga, fallback, legibilidad y accesibilidad.  
**P5 — producción:** solo tras aprobación explícita y regresión completa.

### Criterios de aceptación
- Niño/niña se puede seleccionar y la preferencia se conserva al evolucionar.
- La misma identidad se reconoce entre etapas.
- Misiones intelectuales/sociales no cambian el tamaño muscular.
- Metas físicas sostenidas pueden reflejarse en una constitución atlética opcional.
- El progreso general no se reinicia ni se fragmenta.
- Sin cambios a producción, autenticación o D1 durante prototipo.
