# Mates Burilados de Cochas — Web Multipágina de Concienciación Cultural

Sitio web estático, multipágina (7 páginas HTML), modular y totalmente responsivo diseñado exclusivamente para la campaña de concienciación de marca cultural sobre los **Mates Burilados de Cochas (Cochas Chico y Cochas Grande, distrito de El Tambo, provincia de Huancayo, Junín)** (Ciencias de la Comunicación).

## Criterios Visuales y Editorial del Proyecto

- **Identidad nominal exclusiva:** *Mates Burilados*, enfocado íntegramente en Cochas Chico y Cochas Grande, sin marcas comerciales ni logotipos inventados.
- **Primitivas escultóricas:** cortes de buril biselados a 45° (`--mb-cut-bevel` y `--mb-cut-btn`), chips punta de trazo (`--mb-cut-spear`), ventanas orgánicas de calabaza (`--mb-gourd-radius` con `object-position: 50% 18%` en retratos) y divisores de tapa estrellada de 8 puntas con remates en inglete.
- **Superficies y texturas reales:** alternancia persistente en vivo entre *Corteza Natural* (con pátina y textura pirograbada cálida en modo claro) y *Fondo Negro de Ichu* con contraste accesible WCAG AA/AAA, acompañada por texturas artesanales optimizadas en WebP y tipografías `Cormorant Garamond`, `Archivo` e `IBM Plex Mono`.
- **Reproducción directa de videos y modelos 3D:** los **20 videos documentales de YouTube** y los **5 modelos 3D de Sketchfab** se muestran con sus miniaturas locales en proporción 16:9 y se reproducen o rotan directamente dentro de cada tarjeta al hacer clic sobre la miniatura.
- **Atribución transparente y documentos oficiales:** las **58 fotografías de Cochas Chico y Cochas Grande**, los **20 videos documentales**, los **5 modelos 3D**, las **10 exposiciones/directorios oficiales de Cochas** y los **2 documentos oficiales de la declaratoria de 2013** incluyen su autor, fotógrafo o institución. Los documentos oficiales (`R.V.M. N.° 022-2013` e `Informe Técnico N.° 056-2013`) se consultan directamente en el lector PDF integrado dentro de la web.
- **Crédito académico:** pie de página institucional con la mención *"Proyecto realizado por estudiantes de la Facultad de Ciencias de la Comunicación — UNCP"* y espacio preparado para los logotipos oficiales.

## Estructura del Proyecto (7 Páginas)

```text
mates-burilados-web/
├── index.html               # Portada de Cochas + 2 videos de campaña (instructivo y pieza Cochas) + historiador + visor 3D + 6 secciones + maestros
├── historia.html            # Rueda de Tapa 360° (6 bandas) + historia cronológica de Cochas
├── tecnicas.html            # Comparador interactivo de 4 técnicas con textura ampliable + 5 etapas + lámina
│   ├── biblioteca.html          # Archivo visual de 58 fotografías con filtros desplegables por maestro/localidad y lightbox limpio
│   ├── cochas.html              # Familias y maestros portadores + mapa SVG territorial de Cochas
│   ├── audiovisual.html         # 20 videos YouTube y 5 modelos 3D con reproducción directa al clic + 12 directorios/PDFs
│   ├── concienciacion.html      # 4 señales Auténtico vs Imitación + lector PDF oficial integrado + trivia + mensajes + créditos
│   ├── README.md                # Esta guía de uso y despliegue
│   ├── styles/
│   │   ├── fonts.css            # Fuentes Cormorant Garamond, Archivo e IBM Plex Mono embebidas (WOFF2)
│   │   ├── tokens.css           # Tokens CSS de superficies Corteza Natural y Fondo Negro de Ichu
│   │   └── main.css             # Arquitectura multipágina centrada, visor AV directo, lector PDF y breakpoints móviles
│   ├── scripts/
│   │   ├── catalog-data.js      # Catálogo estructurado de Cochas (58 fotos, 20 videos, 5 modelos 3D, 10 exposiciones y 2 PDFs)
│   │   └── app.js               # Lógica multipágina, filtros desplegables, lightbox, reproductor directo YouTube/3D, lector PDF y trivia
│   └── assets/
│       ├── docs/                # Resoluciones oficiales de 2013 (R.V.M. 022 e Informe Técnico 056) en PDF y láminas WebP
│       ├── logos/               # Logotipos institucionales UNCP y Facultad de Ciencias de la Comunicación en WebP transparente
│       ├── textures/            # 7 texturas y láminas del oficio en WebP (01_..07_)
│       ├── media-thumbs/        # 25 miniaturas locales 16:9 (720×405 WebP) para VID-01..20 y 3D-01..05
│       ├── videos/              # Video instructivo de recorrido web y pieza audiovisual Mates Burilados (MP4 + pósters WebP)
│       └── photos/              # 58 fotografías documentales curadas de Cochas en WebP (FOT-01..FOT-58)
```

## Despliegue

Al tratarse de un sitio 100% estático sin dependencias de servidor externo ni procesos de compilación, puede publicarse directamente en **GitHub Pages**, **Netlify**, **Vercel** o **Cloudflare Pages** subiendo la carpeta completa `mates-burilados-web/`. Para pruebas locales:

```bash
python3 -m http.server 8080 --directory /home/antigravity/mates-burilados-web
```
