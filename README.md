# IMPETU

Sitio institucional en español con una portada 3D, cuatro áreas de servicio, cinco etapas de trabajo y cinco ejemplos interactivos por sector. Los ejemplos usan datos ficticios.

## Desarrollo local

El sitio usa [Astro](https://astro.build) y se compila como páginas estáticas. Necesitás Node.js 22.23.4 o posterior. Desde la raíz del repositorio, instalá las dependencias, ejecutá el servidor de desarrollo y abrí [localhost:4321](http://localhost:4321).

```sh
npm install
npm run dev
```

## Compilar y publicar

`npm run build` genera el sitio en `dist/`. `npm run preview` sirve esa carpeta en [localhost:4321](http://localhost:4321) para revisarla antes de publicar. Para publicar, usá `dist/` como directorio estático. La carpeta se vuelve a generar en cada compilación y no se guarda en el repositorio.

Para comprobar que una compilación conserva el marcado y los estilos de una versión anterior, compilá y compará contra una copia de esa versión. `node tools/parity/compare.mjs <copia>/index.html` compara el `<head>` y el `<body>` de `dist/index.html`. `node tools/parity/css.mjs <copia>/style.css` compara la hoja compilada regla por regla. Ambos muestran las diferencias y terminan con error si encuentran alguna.

| Ruta | Contenido |
| --- | --- |
| `src/pages/index.astro` | Portada: reúne las secciones en orden |
| `src/layouts/Base.astro` | `<head>`, íconos SVG, encabezado y pie, compartidos por todas las páginas |
| `src/components/` | Encabezado y pie del sitio |
| `src/components/home/` | Secciones de la portada: textos, servicios, ejemplos y formulario |
| `src/styles/style.css` | Diseño adaptable, tipografía y animaciones |
| `src/scripts/app.js` | Navegación, interacciones y preparación de consultas |
| `src/scripts/sculpture.js` | Geometría, materiales WebGL 2 y alternativa en Canvas |
| `public/media/` | Imágenes, íconos, fuentes, licencia de Inter y 41 vistas para el giro sin WebGL. Se publican sin cambios en `/media/` |
| `originals/` | Imagen original del estudio, generada para esta maqueta |
| `tools/` | Generadores opcionales de recursos y comprobación de paridad |

## Contacto

El formulario en modo de prueba prepara un borrador local. Para habilitar los enlaces, completá las propiedades `wa` y `mail` de `contact` en `src/scripts/app.js`. Usá el número de WhatsApp con código de país, solo dígitos. El visitante revisa el mensaje y decide si lo envía desde su aplicación. El sitio no tiene un servidor de correo ni almacena consultas.

## Regenerar los recursos

Los archivos finales ya están incluidos. Estos comandos opcionales reemplazan los recursos correspondientes. Ejecutalos desde la raíz.

- `bash tools/icons/render.sh` genera nueve íconos con Blender 4.3, Cycles e ImageMagick.
- `bash tools/hero/render.sh` genera las capas y las vistas alternativas del objeto 3D en Linux. Usa Node.js, g++, EGL, OpenGL ES 3, ImageMagick, Python y Pillow.
- `INTER_DIR=/ruta/absoluta/inter bash tools/fonts/build.sh` prepara las fuentes con FontTools. La carpeta de origen debe contener `Inter_400Regular.ttf`, `Inter_700Bold.ttf` y `OFL.txt`. La licencia está en `public/media/inter-license.txt`.
- `convert originals/estudio.png -quality 87 public/media/estudio.webp` optimiza la imagen del estudio.
