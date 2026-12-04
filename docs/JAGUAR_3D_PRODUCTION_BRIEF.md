# H.D.P. — Producción del jaguar 3D

Estado: especificación de producción; no es una aprobación del personaje ni un cambio publicado en producción.

## Objetivo visual vigente

El Guardián de FABOLOUS debe ser un **jaguar adulto** (*Panthera onca*), reconocible por su cabeza ancha, mandíbula poderosa, cuerpo compacto y musculoso, patas fuertes y rosetas propias de la especie. No debe parecer cachorro, gato doméstico, peluche ni caricatura.

La evolución humana niño/niña → adolescente → adulto → adulto atlético es una función independiente. El Jaguar permanece adulto en todas las etapas; su progresión representa vínculo, constancia y avance del usuario mediante iluminación, encuadre y ambiente, no reduciendo o deformando su anatomía.

## Modelo seleccionado para Preview

- Fuente: Mint, Jaguar 3D Model.
- Licencia: CC0 1.0 Universal; permite uso comercial, modificación y redistribución sin atribución obligatoria. La app mantiene un crédito de cortesía.
- Geometría verificada en la ficha: 19.002 triángulos, una malla, un material y tres texturas embebidas; 3,1 MB.
- Dimensiones del archivo: 0,62 × 1,23 × 1,9 m (X × Y × Z, Y arriba). La escala de escena se ajustará uniformemente.
- Anatomía descrita por la ficha: jaguar adulto sobre cuatro patas, cabeza ancha, pelaje dorado con rosetas, hocico y pecho claros, constitución compacta y musculosa.
- El GLB es estático, sin rig ni clips. La escena usa giro lento de cámara (2°/s) y controles táctiles; no se simula una caminata falsa ni se rota rígidamente el cuerpo.
- Integración: `/assets/jaguar.glb` redirige el navegador al GLB público de Mint. El modelo se carga con CORS anónimo; el poster se obtiene de la ficha del modelo.
- La descarga server-side devolvió 403 durante la auditoría. Por eso el Preview usa carga directa en navegador, no un proxy que copie el archivo. Esta ruta y CORS deben validarse en Android físico.

## Criterios de aceptación del Jaguar en Preview

1. El modelo cargado debe ser el Jaguar adulto, no el fallback CSS ni una figura con proporciones de cachorro.
2. Deben verse cuerpo completo, patas, cabeza y cola en móvil vertical.
3. El ciclo Idle debe reproducirse sin deformaciones visibles; el giro de cámara debe ser lento y detenerse al interactuar.
4. Si el GLB no carga, el poster debe conservar una referencia adulta y el resto de la app debe seguir funcionando.
5. El crédito de cortesía a Mint puede permanecer visible; CC0 1.0 no exige atribución.
6. La carga externa debe verificarse desde Android físico; la redirección y CORS todavía requieren validación del dispositivo.

## Restricción de producción

La solución de Preview conserva el recurso en un host externo. Antes de producción, conviene obtener una copia autorizada del GLB y alojarla en un recurso controlado por el proyecto (Cloudflare R2/Assets o release versionado), para eliminar la dependencia externa. No se publicará en producción hasta validar carga, licencia, encuadre y rendimiento en Android.

## Auditoría de recursos revisados (2 de diciembre de 2026)

- Vinish.Dev Big Cats: CC BY 4.0, riggeado y animado, pero la imagen de referencia presenta una cabeza grande, cuerpo redondeado y patas cortas, rasgos que coinciden con el aspecto que el usuario rechazó. Se descarta como modelo visible. https://vinish.dev/free-3d-models/big-cats
- Mint Jaguar: CC0 1.0, 19.002 triángulos, 3.1 MB, estático y adulto. Seleccionado para Preview; su CDN devuelve 403 a las solicitudes server-side de auditoría, por lo que se usa carga directa del navegador. https://mint.gg/free-3d-models/jaguar
- Vinish.Dev Big Cats: modelos de grandes felinos riggeados y animados, CC BY 4.0, aproximadamente 61k–69k triángulos y 2.4–2.8 MB. El jaguar disponible es adulto; requiere atribución y optimización para móvil. https://vinish.dev/free-3d-models/big-cats
- 3DAssets.dev Realistic Jaguar: CC0, 23.7k triángulos, pero la vista previa muestra cabeza y cuerpo demasiado redondeados; descartado por no cumplir la dirección anatómica solicitada.
- Animundo Jaguar: CC BY 4.0, 1.400 triángulos y cinco animaciones, pero su estilo low-poly no alcanza el estándar visual solicitado. https://animundo.app/animals/jaguar/
- Baby Black Jaguar Cub de CGTrader/Superhive: riggeado y animado, 5.786 triángulos y 4K PBR, pero cuesta aproximadamente USD 40. No cumple el requisito de coste cero y queda descartado. https://www.cgtrader.com/3d-models/animal/mammal/baby-black-jaguar-cub

## Decisión

El Preview utiliza el Jaguar adulto estático de Mint (CC0 1.0), con cámara de giro lento. La principal limitación es que no incluye animación corporal. La validación visual final y CORS quedan a cargo de la prueba en Android del usuario; no se afirma que la carga externa esté ya validada en ese dispositivo. Producción permanece intacta.
