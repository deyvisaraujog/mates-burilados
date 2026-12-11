# Mates Burilados — Web de Concienciación Cultural y Biblioteca Digital

Sitio web estático, modular y totalmente responsivo diseñado para la campaña de concienciación de marca cultural sobre los **Mates Burilados** del Perú (Ciencias de la Comunicación).

## Fidelidad al Manual de Identidad Visual v2.0

- **Identidad nominal exclusiva:** *Mates Burilados*, sin marcas comerciales ni logotipos inventados.
- **Primitivas escultóricas:** cortes de buril biselados a 45° (`--mb-cut-bevel` y `--mb-cut-btn`), chips punta de trazo (`--mb-cut-spear`), ventanas orgánicas de calabaza (`--mb-gourd-radius` con `object-position: 50% 18%` en retratos) y divisores de tapa estrellada de 8 puntas con remates en inglete.
- **Superficies y texturas reales:** alternancia en vivo entre *Corteza Natural* (`#F6EFE2` / `#A93F18`) y *Fondo Negro de Ichu* (`#110D0A` / `#D45E2E`) con contraste verificado WCAG AA/AAA (27/27 pares), acompañada por texturas artesanales optimizadas en WebP y tipografías `Cormorant Garamond`, `Archivo` e `IBM Plex Mono`.
- **Atribución obligatoria:** los **129 recursos verificados** del repositorio (72 fotografías, 26 videos de YouTube, 14 modelos 3D en Sketchfab, 13 exposiciones/directorios y 4 publicaciones PDF oficiales) muestran su código, autor/fotógrafo, institución y licencia.

## Estructura del Proyecto

```text
mates-burilados-web/
├── index.html               # Documento HTML5 semántico (8 fajas narrativas + dock móvil)
├── README.md                # Esta guía de uso y despliegue
├── styles/
│   ├── fonts.css            # Fuentes Cormorant Garamond, Archivo e IBM Plex Mono embebidas (WOFF2)
│   ├── tokens.css           # Tokens CSS W3C del Manual de Identidad Visual v2.0
│   └── main.css             # Arquitectura visual, animaciones de buril y breakpoints móviles
├── scripts/
│   ├── catalog-data.js      # Base de datos normalizada con los 129 recursos verificados
│   └── app.js               # Lógica de rueda 360°, filtros, lightbox 2×, mapa, videoteca y trivia
└── assets/
    ├── textures/            # 7 texturas y láminas del oficio en WebP (01_..07_)
    └── photos/              # 72 fotografías documentales curadas en WebP (FOT-01..FOT-72)
```

## Despliegue

Al tratarse de un sitio 100% estático sin dependencias de servidor o CDN externos, puede abrirse o publicarse directamente en **GitHub Pages**, **Netlify**, **Vercel** o **Cloudflare Pages** subiendo la carpeta completa `mates-burilados-web/`. Para pruebas locales:

```bash
python3 -m http.server 8080 --directory /home/antigravity/mates-burilados-web
```
