# clr91dev

Portfolio de Samuel y páginas de Omnly, Trackle, Bezly y Zuvly. Sitio estático publicado con GitHub Pages desde la rama `main`, sin dependencias ni proceso de compilación.

## Vista previa

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abre `http://127.0.0.1:4173` en tu navegador.

## Contenido

- `index.html`: portada, las cuatro apps, presentación y contacto.
- `omnly/`, `trackle/`, `bezly/` y `zuvly/`: páginas de producto, cada una con sus páginas legales.
- `privacy/`: índice con la política de privacidad de cada app. `terms/`: términos de uso de Trackle. `privacy.html` y `terms.html` redirigen a ellas.
- `assets/site.css`: diseño compartido, adaptaciones para móvil y movimiento reducido.
- `assets/site.js`: idioma, menú, apariciones al hacer scroll, vídeos, la demo de Omnly y el parallax.
- `assets/media/`: retrato, iconos, capturas y vídeos de cada app, en WebP y MP4.
- `assets/studio-legal.css`, `bezly/legal.css` y `bezly/legal.js`: apariencia de las páginas legales y de soporte de Bezly.

Los textos en inglés y español se editan en los atributos `data-en` y `data-es`. Las descripciones de imágenes usan `data-alt-en` y `data-alt-es`, y las imágenes o vídeos que cambian con el idioma, `data-src-en` y `data-src-es` (y `data-poster-en` y `data-poster-es`). El sitio usa el idioma del navegador y recuerda la selección del visitante.

El diseño usa la fuente del sistema, sin fuentes externas. Los vídeos solo se cargan y reproducen cuando están en pantalla. Con movimiento reducido, todo se muestra sin animación y nada se reproduce solo.

## Dirección pública

https://samuelclr91-del.github.io/clr91dev/

Privacidad de Zuvly (español e inglés): https://samuelclr91-del.github.io/clr91dev/zuvly/privacy/
