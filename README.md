# Talentcare

Sitio institucional en español con una portada 3D, cuatro áreas de servicio, cinco etapas de trabajo y cinco ejemplos interactivos por sector. Los ejemplos usan datos ficticios.

## Desarrollo local

Todo el código que usa el navegador está en `dist/`. Desde la raíz del repositorio, ejecutá el siguiente comando y abrí [localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Para publicar, usá `dist/` como directorio estático. Los recursos están incluidos y el sitio funciona sin instalar paquetes de JavaScript ni ejecutar un paso de compilación.

| Ruta | Contenido |
| --- | --- |
| `dist/index.html` | Secciones, textos, servicios, ejemplos y formulario |
| `dist/style.css` | Diseño adaptable, tipografía y animaciones |
| `dist/app.js` | Navegación, interacciones y preparación de consultas |
| `dist/sculpture.js` | Geometría, materiales WebGL 2 y alternativa en Canvas |
| `dist/media/` | Imágenes, íconos, fuentes, licencia de Inter y 41 vistas para el giro sin WebGL |
| `originals/` | Imagen original del estudio, generada para esta maqueta |
| `tools/` | Generadores opcionales de recursos |

## Contacto

El formulario en modo de prueba prepara un borrador local. Para habilitar los enlaces, completá las propiedades `wa` y `mail` de `contact` en `dist/app.js`. Usá el número de WhatsApp con código de país, solo dígitos. El visitante revisa el mensaje y decide si lo envía desde su aplicación. El sitio no tiene un servidor de correo ni almacena consultas.

## Regenerar los recursos

Los archivos finales ya están incluidos. Estos comandos opcionales reemplazan los recursos correspondientes. Ejecutalos desde la raíz.

- `bash tools/icons/render.sh` genera nueve íconos con Blender 4.3, Cycles e ImageMagick.
- `bash tools/hero/render.sh` genera las capas y las vistas alternativas del objeto 3D en Linux. Usa Node.js, g++, EGL, OpenGL ES 3, ImageMagick, Python y Pillow.
- `INTER_DIR=/ruta/absoluta/inter bash tools/fonts/build.sh` prepara las fuentes con FontTools. La carpeta de origen debe contener `Inter_400Regular.ttf`, `Inter_700Bold.ttf` y `OFL.txt`. La licencia está en `dist/media/inter-license.txt`.
- `convert originals/estudio.png -quality 87 dist/media/estudio.webp` optimiza la imagen del estudio.
