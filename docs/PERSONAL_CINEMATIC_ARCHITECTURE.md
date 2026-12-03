# FABOLOUS — Personal / Cinematic
## Arquitectura propuesta con presupuesto cero

### Decisión de producto
Sustituir la mascota como centro emocional por una representación humana personal y adulta. El protagonista es una misma identidad visual que cambia gradualmente. No crear cinco cuerpos ni un árbol de desbloqueos de cosméticos. La progresión actual del backend se conserva como dato; su traducción visual se calcula en una capa de presentación continua.

### Prototipo
- Archivo: `prototype/personal-cinematic.html`
- Demo independiente, responsive, sin login, sin llamadas API y sin escritura en D1.
- Silueta CSS provisional para probar jerarquía, encuadre, iluminación, texto y respuesta a progreso. No es el modelo 3D final ni una representación fotorrealista.
- Control de progreso y acción simulada permiten revisar estados visuales sin alterar cuentas.

### Arquitectura técnica objetivo
1. **Dominio / datos (sin cambios iniciales):** mantener misiones, XP, hábitos, rachas, logros, niveles y progresión Jaguar existentes. No migrar ni borrar columnas.
2. **Adaptador de progreso:** normaliza `/progress` a un contrato UI: `completedActions`, `progressRatio`, `consistency`, `lastActivity`, `momentum`. No duplica estado persistente.
3. **Personalization profile (fase posterior):** preferencias visuales no sensibles: tipo de avatar, tono de piel aproximado opcional, cabello/ropa, presentación, contraste y movimiento reducido. No exigir fotografía ni reconocimiento facial.
4. **Avatar renderer:** interfaz `AvatarRenderer` con implementaciones `CssFallback` y `GltfRenderer` (model-viewer). La UI nunca depende de que el GLB cargue.
5. **Scene director:** traduce progreso a variables continuas: postura/pose, cámara, intensidad y dirección de luz, profundidad del escenario, vestuario y microanimación. Evitar saltos rígidos por etapas.
6. **Asset manifest:** catálogo local versionado con URL, autor, licencia, versión, tamaño, formato, rig y atribución. Solo usar assets con licencia compatible y redistribución permitida.
7. **Performance:** GLB comprimido (Draco/Meshopt si procede), texturas KTX2/WEBP, carga diferida, poster CSS inmediato, calidad adaptativa y fallback para móviles modestos.
8. **Accesibilidad:** respetar `prefers-reduced-motion`, contraste, texto alternativo y controles que no dependan solo del color.

### Recursos gratuitos y política de licencias
- Preferir modelos CC0 con descarga/redistribución explícita. Verificar licencia del archivo exacto, no solo del sitio.
- Registrar atribución cuando corresponda (por ejemplo CC BY 4.0).
- No basar el producto en URLs remotas inestables ni assets con términos ambiguos.
- No generar gasto de API, suscripciones ni almacenamiento externo. Mantener el primer prototipo en un único HTML estático.

### Etapas de implementación
**P0 — validación visual:** prototipo aislado; validar móvil, lectura y respuesta visual.  
**P1 — integración sin datos nuevos:** sustituir solo el bloque visual del Guardián por el componente personal, leyendo el progreso ya disponible. Feature flag para revertir.  
**P2 — avatar 3D gratuito:** elegir modelo riggeado, revisar licencia, tamaño, animaciones y rendimiento en Android.  
**P3 — personalización opcional:** guardar preferencias de apariencia no sensibles; nunca exigir foto.  
**P4 — optimización:** pruebas de rendimiento, accesibilidad y regresión del flujo de misiones.

### Guardas de seguridad
- No tocar producción, autenticación, D1 ni el sistema de misiones durante P0.
- No eliminar la implementación del jaguar hasta que el nuevo componente pase pruebas y exista rollback.
- Feature flag `personal_avatar_enabled`; fallback automático al visual anterior.
- No usar cámara, biometría ni subir fotografías en el prototipo.
- No usar la evolución visual para avergonzar al usuario ni penalizar días sin actividad.

### Criterios de aceptación antes de integrar
- Android móvil: primer render inmediato, sin desbordes horizontales.
- Avatar visible incluso sin WebGL o GLB.
- Menos de 3 MB de descarga inicial del módulo visual; modelo 3D diferido y objetivo inferior a 8 MB comprimido.
- Sin cambios en payloads, XP, misiones, autenticación o tablas.
- Validar al menos móvil Android de gama media y escritorio.
