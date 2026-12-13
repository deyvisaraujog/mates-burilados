# Mates Burilados de Cochas — Web Multipágina de Concienciación Cultural

Sitio web estático, multipágina (7 páginas HTML), modular y totalmente responsivo diseñado exclusivamente para la campaña de concienciación de marca cultural sobre los **Mates Burilados de Cochas (Cochas Chico y Cochas Grande, distrito de El Tambo, provincia de Huancayo, Junín)** (Ciencias de la Comunicación).

## Fidelidad al Manual de Identidad Visual v2.0

- **Identidad nominal exclusiva:** *Mates Burilados*, enfocado íntegramente en Cochas Chico y Cochas Grande, sin marcas comerciales ni logotipos inventados.
- **Primitivas escultóricas:** cortes de buril biselados a 45° (`--mb-cut-bevel` y `--mb-cut-btn`), chips punta de trazo (`--mb-cut-spear`), ventanas orgánicas de calabaza (`--mb-gourd-radius` con `object-position: 50% 18%` en retratos) y divisores de tapa estrellada de 8 puntas con remates en inglete.
- **Superficies y texturas reales:** alternancia persistente en vivo entre *Corteza Natural* (`#F6EFE2` / `#A93F18`) y *Fondo Negro de Ichu* (`#110D0A` / `#D45E2E`) con contraste verificado WCAG AA/AAA, acompañada por texturas artesanales optimizadas en WebP y tipografías `Cormorant Garamond`, `Archivo` e `IBM Plex Mono`.
- **Reproducción integrada de videos y modelos 3D:** los **20 videos documentales de YouTube** y los **5 modelos 3D de Sketchfab** se muestran con sus miniaturas locales en proporción 16:9 y se reproducen o rotan directamente dentro de cada tarjeta al pulsar Play.
- **Atribución obligatoria:** los **95 recursos verificados de Cochas** (58 fotografías de Cochas Chico y Cochas Grande, 20 videos de YouTube, 5 modelos 3D, 10 exposiciones/directorios oficiales de talleres de Cochas y 2 documentos PDF oficiales de la declaratoria de 2013) muestran su código, autor/fotógrafo, institución y licencia.

## Estructura del Proyecto (7 Páginas)

```text
mates-burilados-web/
├── index.html               # Portada monumental de Cochas + directorio visual hacia las secciones + 3 ejes
├── historia.html            # Rueda de Tapa 360° (6 bandas) + historia cronológica de Cochas
├── tecnicas.html            # Comparador interactivo de 4 técnicas con textura ampliable + 5 etapas + lámina
├── biblioteca.html          # Archivo visual de 58 fotografías con búsqueda, licencias, lightbox 2× y cita copiable
├── cochas.html              # Familias y maestros portadores + mapa SVG territorial de Cochas
├── audiovisual.html         # 20 videos YouTube y 5 modelos 3D con miniatura y visor embebido + 12 directorios/PDFs
├── concienciacion.html      # 4 señales Auténtico vs Imitación + trivia + kit de mensajes + tabla de licencias y créditos
├── README.md                # Esta guía de uso y despliegue
├── styles/
│   ├── fonts.css            # Fuentes Cormorant Garamond, Archivo e IBM Plex Mono embebidas (WOFF2)
│   ├── tokens.css           # Tokens CSS W3C del Manual de Identidad Visual v2.0
│   └── main.css             # Arquitectura multipágina, visor AV integrado, animaciones de buril y breakpoints móviles
├── scripts/
│   ├── catalog-data.js      # Base de datos normalizada con los 95 recursos verificados y 25 miniaturas WebP
│   └── app.js               # Lógica multipágina, parámetros URL, lightbox 2×, reproductor YouTube/3D, mapa y trivia
└── assets/
    ├── textures/            # 7 texturas y láminas del oficio en WebP (01_..07_)
    ├── media-thumbs/        # 25 miniaturas locales 16:9 (720×405 WebP) para VID-01..20 y 3D-01..05
    └── photos/              # 58 fotografías documentales curadas de Cochas en WebP (FOT-01..FOT-58)
```

## Despliegue

Al tratarse de un sitio 100% estático sin dependencias de servidor externo ni procesos de compilación, puede publicarse directamente en **GitHub Pages**, **Netlify**, **Vercel** o **Cloudflare Pages** subiendo la carpeta completa `mates-burilados-web/`. Para pruebas locales:

```bash
python3 -m http.server 8080 --directory /home/antigravity/mates-burilados-web
```
