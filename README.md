# UmayuxLabs

Edita el diseño en `src/index.html` y los textos en `src/locales/es.json` y `src/locales/en.json`. Usa la misma clave en ambos idiomas. Los marcadores `{{clave}}` insertan texto escapado y `{{js.clave}}` inserta una cadena en JavaScript.

Ejecuta `node test.mjs` desde la raíz con Node 20 o superior para regenerar las páginas y probar la navegación. Para generar solamente, usa `node build.mjs`. No se requieren paquetes. Incluye ambos HTML generados en los cambios.

Publica `index.html`, `en/index.html` `imagenes/`, `Videos/FutureUmySpanish.mp4` y `Videos/FutureUmyEnglish.mp4` conservando las rutas. El dominio de canonical y hreflang se configura al generar, por ejemplo con `SITE_URL=https://umayuxlabs.com/ node test.mjs`.

La raíz consulta primero la preferencia manual en `umy.language` y después el primer idioma compatible del navegador. Sin coincidencias usa inglés. La ruta `/en/` abre siempre inglés. Para probar sin preferencia, usa una ventana privada nueva.
