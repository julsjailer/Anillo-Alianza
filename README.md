# Sistema Alianza

Proyecto de fans, no oficial, inspirado en los Anillos Alianza de *Miraculous*. Anillo 3D, holograma y 14 modos. JavaScript puro, sin librerías ni servidor.

## Estructura
```
index.html  styles.css  manifest.webmanifest  sw.js  _headers
audio/tono-desbloqueo.mp3        (reemplazable; si falta suena un acorde sintetizado)
js/main.js      arranque, desbloqueo del anillo, barra superior
js/state.js     datos guardados, validación (clean), idioma (T)
js/ui.js        h(), botones, iconos, avisos, sonidos
js/tono.js      audio de desbloqueo
js/avatar.js    avatares propios
js/router.js    modos y navegación (go, VIEWS)
js/ring3d.js    anillo WebGL + inclinación del holograma
js/assistant.js calculadora, órdenes, voz
js/views/       home, social, sensors, media, perfect
```
Añadir un modo nuevo: crear `VIEWS.minuevo=v=>{...}` en un archivo de `js/views/`, importarlo en `main.js`, añadirlo a `MODES` (router.js) y a la lista de `sw.js`.

## Probar en el ordenador
Los módulos no funcionan abriendo el archivo con doble clic; hace falta un servidor local:
`python3 -m http.server 8000` y abrir http://localhost:8000

## Publicar (GitHub + Cloudflare Pages)
1. Crea un repositorio nuevo en GitHub y sube todo el contenido de esta carpeta.
2. En Cloudflare: Workers y Pages → Crear → Pages → conectar con Git → elige el repositorio.
3. Comando de compilación: vacío. Carpeta de salida: `/`. Guardar y desplegar.
4. Abre la dirección `https` en Chrome del teléfono y usa «Instalar app» / «Añadir a pantalla de inicio».

Cada cambio que subas a GitHub se publica solo. Al cambiar archivos, sube también el número de `C` en `sw.js` (por ejemplo `alianza-v5`) para que los teléfonos actualicen la copia sin conexión.

## Derechos de autor
El audio `audio/tono-desbloqueo.mp3` lo aportó el autor y contiene voz de la serie: reemplázalo por uno propio antes de difundir la app.
