# H.D.P. — Producción del jaguar 3D

Estado: especificación de producción; no es una aprobación del personaje ni un cambio publicado en producción.

## Objetivo visual

Crear un jaguar (Panthera onca) original, reconocible y de calidad de videojuego, con una progresión de cachorro a adulto. No reutilizar personajes comerciales ni presentar un gato doméstico, un leopardo genérico o un adulto escalado como cachorro.

## Dirección de arte y anatomía

- Cachorro temprano: cráneo proporcionalmente grande, hocico corto y ancho, frente redondeada, orejas pequeñas redondeadas, ojos separados y expresivos, cuello corto, tronco compacto, patas cortas y robustas, cola relativamente corta.
- Rasgos de especie: cabeza ancha y poderosa, mandíbula y maseteros definidos sin exageración, cuerpo compacto y musculoso, patas fuertes, cola gruesa; rosetas cerradas e irregulares con puntos interiores cuando corresponda.
- Pelaje: base ocre/dorada, vientre y zonas ventrales crema, rosetas oscuras integradas a la textura; variación natural de tamaño y densidad. Evitar círculos uniformes pegados a la superficie.
- Accesorios de etapa inicial: pañal y biberón como elementos separados, removibles y discretos. No deformar la anatomía para acomodarlos.
- Expresión: curiosidad y confianza; evitar ojos sobredimensionados de caricatura, hocico de ratón y proporciones de peluche.

## Progresión de etapas

1. Nacimiento: cachorro pequeño, pañal y biberón; idle de respiración y mirada.
2. Explorador: cachorro mayor; sin biberón ni pañal; caminar y jugar.
3. Aprendiz: juvenil; cuerpo y extremidades más largos; caminar, sentarse y observar.
4. Guardián: subadulto; musculatura y volumen crecientes; locomoción segura.
5. Jaguar: adulto; anatomía completa y presencia serena.

La evolución debe ser una transición de proporciones entre activos de la misma familia visual. No usar una simple escala uniforme para simular crecimiento.

## Entregable técnico

- Un GLB por etapa o un GLB con mallas/armatures por etapa claramente separadas.
- glTF 2.0 estándar, sin extensiones de compresión obligatorias ni dependencias propietarias.
- Malla deformable con topología limpia; UV sin solapamientos involuntarios.
- Texturas PBR: baseColor, normal y ORM empaquetadas cuando sea posible.
- Esqueleto cuadrúpedo con pesos limpios: pelvis, columna, cuello, cabeza, cuatro extremidades, cola segmentada y mandíbula si el rostro lo requiere.
- Clips mínimos: idle, blink/look, walk, sit, sleep y playful. No simular locomoción con rotación rígida de todo el personaje.
- Accesorios separados del cuerpo, activables por etapa.
- Objetivo móvil: 15k–35k triángulos por personaje visible; texturas 1K–2K; GLB idealmente menor de 8 MB por etapa. Priorizar rendimiento real sobre cifras máximas.
- Cámara y encuadre: personaje completo visible en móvil, sin recortes de orejas o cola; luz suave con sombras y suelo de contacto.

## Integración en H.D.P.

- Cargar el GLB con GLTFLoader desde un recurso versionado del propio proyecto/CDN controlado, no depender de un host de terceros en tiempo de ejecución.
- Mantener Three.js en la versión ya fijada por el proyecto hasta validar compatibilidad.
- Cambiar la política CSP de forma mínima y explícita solo si el recurso lo exige; preferir servir el GLB desde el mismo origen.
- Precargar el activo de la etapa actual; cargar etapas futuras bajo demanda y liberar geometrías/materiales al sustituirlas.
- Respetar prefers-reduced-motion, visibilidad de pestaña y límites de memoria móvil.
- Fallback accesible si WebGL o la carga GLB falla; no ocultar el error ni mostrar una imagen rota.
- El estado de evolución procede del progreso guardado del usuario; el cliente no debe poder conceder etapas arbitrariamente.

## Puerta de aceptación (obligatoria antes de publicar)

1. Silueta identificable como jaguar cachorro en vista frontal, lateral y tres cuartos.
2. Rostro felino ancho: no ratón, gato doméstico ni leopardo genérico.
3. Rosetas con lectura natural y patrón compatible con jaguar.
4. Malla y texturas revisadas en iluminación neutra y en la escena final.
5. Rig probado en idle, caminar, sentarse y dormir sin colapsos ni deslizamiento evidente de patas.
6. Etapas coherentes entre sí y accesorios solo en la primera.
7. GLB validado en visor glTF y en Android físico, en orientación vertical.
8. Medición de peso, tiempo de carga, FPS y memoria en dispositivo de gama media.
9. Licencia del activo y de cada textura documentada en el repositorio.

Si cualquiera de estos puntos falla, el activo no se publica.

## Auditoría de recursos revisados (2 de diciembre de 2026)

- Mint Jaguar: CC0 1.0, 19.002 triángulos, 3.1 MB, una malla y tres texturas. Es estático y representa un adulto. Puede servir como referencia de calidad de superficie o candidato para la etapa adulta tras revisión, pero no resuelve el cachorro ni la animación. https://mint.gg/free-3d-models/jaguar
- Vinish.Dev Big Cats: modelos de grandes felinos riggeados y animados, CC BY 4.0, aproximadamente 61k–69k triángulos y 2.4–2.8 MB. El jaguar disponible es adulto; requiere atribución y optimización para móvil. https://vinish.dev/free-3d-models/big-cats
- Animundo Jaguar: CC BY 4.0, 1.400 triángulos y cinco animaciones, pero su estilo low-poly no alcanza el estándar visual solicitado. https://animundo.app/animals/jaguar/
- Baby Black Jaguar Cub de CGTrader/Superhive: riggeado y animado, 5.786 triángulos y 4K PBR, pero cuesta aproximadamente USD 40. No cumple el requisito de coste cero y queda descartado. https://www.cgtrader.com/3d-models/animal/mammal/baby-black-jaguar-cub

## Decisión

No se autoriza sustituir el personaje actual por uno de estos activos como si cumpliera todos los requisitos. No se ha encontrado, en esta revisión, un cachorro de jaguar gratuito, realista, riggeado y con licencia comercial verificable que satisfaga el estándar. Se mantiene la versión estable previa y no se despliega ningún cambio visual hasta disponer del activo completo y validarlo en Android.
