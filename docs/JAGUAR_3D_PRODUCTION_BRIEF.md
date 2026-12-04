# H.D.P. — Producción del jaguar 3D

Estado: especificación de producción; no es una aprobación del personaje ni un cambio publicado en producción.

## Objetivo visual vigente

El Guardián de FABOLOUS debe ser un **jaguar adulto** (*Panthera onca*), reconocible por su cabeza ancha, mandíbula poderosa, cuerpo compacto y musculoso, patas fuertes y rosetas propias de la especie. No debe parecer cachorro, gato doméstico, peluche ni caricatura.

La evolución humana niño/niña → adolescente → adulto → adulto atlético es una función independiente. El Jaguar permanece adulto en todas las etapas; su progresión representa vínculo, constancia y avance del usuario mediante iluminación, encuadre y ambiente, no reduciendo o deformando su anatomía.

## Modelo seleccionado para Preview

- Fuente: Vinish.Dev Big Cats, modelo Jaguar adulto.
- Licencia: CC BY 4.0; el crédito visible en la app identifica a vinish.dev y enlaza la colección.
- Colección: modelos riggeados y animados; aproximadamente 61k–69k triángulos y 2.4–2.8 MB por modelo.
- Integración: `/assets/jaguar.glb` responde con redirección del navegador al GLB público en `vinish-models.pages.dev`. La carga directa del servidor devolvió 403 durante la auditoría; se evita depender de ese fetch server-side.
- La página permite CORS al host del modelo y utiliza `crossorigin="anonymous"`; el poster del mismo origen de recursos muestra el jaguar adulto mientras carga.
- Reproducción: ciclo `Idle` y giro lento de cámara, 2 grados por segundo. El usuario puede interactuar con el modelo.
- Encuadre inicial: cámara de tres cuartos, personaje completo, luz y sombra moderadas. Los ajustes por etapa no alteran la anatomía.

## Criterios de aceptación del Jaguar en Preview

1. El modelo cargado debe ser el Jaguar adulto, no el fallback CSS ni una figura con proporciones de cachorro.
2. Deben verse cuerpo completo, patas, cabeza y cola en móvil vertical.
3. El ciclo Idle debe reproducirse sin deformaciones visibles; el giro de cámara debe ser lento y detenerse al interactuar.
4. Si el GLB no carga, el poster debe conservar una referencia adulta y el resto de la app debe seguir funcionando.
5. La atribución CC BY 4.0 debe permanecer visible.
6. La carga externa debe verificarse desde Android físico; la redirección y CORS todavía requieren validación del dispositivo.

## Restricción de producción

La solución de Preview conserva el recurso en un host externo. Antes de producción, conviene obtener una copia autorizada del GLB y alojarla en un recurso controlado por el proyecto (Cloudflare R2/Assets o release versionado), para eliminar la dependencia externa. No se publicará en producción hasta validar carga, licencia, encuadre y rendimiento en Android.

## Auditoría de recursos revisados (2 de diciembre de 2026)

- Mint Jaguar: CC0 1.0, 19.002 triángulos, 3.1 MB, estático y adulto. Se descartó para esta integración porque el CDN devolvió 403 a las solicitudes de auditoría y no se pudo alojar localmente. https://mint.gg/free-3d-models/jaguar
- Vinish.Dev Big Cats: modelos de grandes felinos riggeados y animados, CC BY 4.0, aproximadamente 61k–69k triángulos y 2.4–2.8 MB. El jaguar disponible es adulto; requiere atribución y optimización para móvil. https://vinish.dev/free-3d-models/big-cats
- 3DAssets.dev Realistic Jaguar: CC0, 23.7k triángulos, pero la vista previa muestra cabeza y cuerpo demasiado redondeados; descartado por no cumplir la dirección anatómica solicitada.
- Animundo Jaguar: CC BY 4.0, 1.400 triángulos y cinco animaciones, pero su estilo low-poly no alcanza el estándar visual solicitado. https://animundo.app/animals/jaguar/
- Baby Black Jaguar Cub de CGTrader/Superhive: riggeado y animado, 5.786 triángulos y 4K PBR, pero cuesta aproximadamente USD 40. No cumple el requisito de coste cero y queda descartado. https://www.cgtrader.com/3d-models/animal/mammal/baby-black-jaguar-cub

## Decisión

El Preview utiliza el Jaguar adulto riggeado de Vinish.Dev. La validación visual final queda a cargo de la prueba en Android del usuario; no se afirma que el encuadre o la carga externa estén ya validados en ese dispositivo. Producción permanece intacta.
