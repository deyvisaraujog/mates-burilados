/* ==========================================================================
   Mates Burilados de Cochas — Lógica Interactiva Principal
   Gestiona superficie dual, Rueda 360° de Cochas, comparador de 4 técnicas,
   biblioteca curada de 58 fotografías de Cochas con lightbox, maestros, mapa
   territorial de Cochas Chico y Cochas Grande, videoteca/3D/PDFs (37 recursos)
   y trivia de concienciación.
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.MB_DATA;
  if (!DATA) {
    console.error("No se encontró window.MB_DATA.");
    return;
  }

  const root = document.documentElement;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Map rápido por ID de fotografía
  const PHOTO_BY_ID = Object.create(null);
  DATA.photos.forEach(function (p) {
    PHOTO_BY_ID[p.id] = p;
  });

  function findPhoto(id) {
    return PHOTO_BY_ID[id] || DATA.photos[0];
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripAccents(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  // Toast accesible
  let toastTimer = null;
  const toastEl = document.getElementById("mbToast");
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2800);
  }

  // Copiar texto con fallback para entornos sin HTTPS / sandbox
  function copyTextSafe(text, confirmMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(confirmMsg);
        },
        function () {
          fallbackCopy(text, confirmMsg);
        }
      );
    } else {
      fallbackCopy(text, confirmMsg);
    }
  }

  function fallbackCopy(text, confirmMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(confirmMsg);
    } catch (e) {
      showToast("Copia manual: selecciona el texto");
    }
  }

  // =========================================================================
  // 1. Alternancia de Superficie (Corteza Natural <-> Fondo Negro de Ichu)
  // =========================================================================
  const surfaceToggleBtn = document.getElementById("surfaceToggleBtn");
  const surfaceToggleLabel = document.getElementById("surfaceToggleLabel");

  function setSurface(surface) {
    const val = surface === "fondo-negro" ? "fondo-negro" : "corteza-natural";
    root.dataset.surface = val;
    const isDark = val === "fondo-negro";
    if (surfaceToggleBtn) {
      surfaceToggleBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
    if (surfaceToggleLabel) {
      surfaceToggleLabel.textContent = isDark ? "Corteza Natural" : "Fondo Negro";
    }
    try {
      localStorage.setItem("mb_surface", val);
    } catch (e) {
      // Ignorar en sandboxes sin almacenamiento
    }
  }

  try {
    const saved = localStorage.getItem("mb_surface");
    if (saved === "fondo-negro" || saved === "corteza-natural") {
      setSurface(saved);
    }
  } catch (e) {
    // Ignorar
  }

  if (surfaceToggleBtn) {
    surfaceToggleBtn.addEventListener("click", function () {
      const next = root.dataset.surface === "fondo-negro" ? "corteza-natural" : "fondo-negro";
      setSurface(next);
      showToast(next === "fondo-negro" ? "Superficie: Fondo Negro de Ichu" : "Superficie: Corteza Natural");
    });
  }

  // =========================================================================
  // 2. Cajón de Índice de Fajas y Scroll-Spy
  // =========================================================================
  const fajasDrawer = document.getElementById("fajasDrawer");
  const fajasBackdrop = document.getElementById("fajasBackdrop");
  const openDrawerBtn = document.getElementById("openDrawerBtn");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const mobileTapaBtn = document.getElementById("mobileTapaBtn");

  function setDrawerOpen(open) {
    if (!fajasDrawer || !fajasBackdrop) return;
    fajasDrawer.classList.toggle("open", open);
    fajasBackdrop.classList.toggle("open", open);
    fajasDrawer.setAttribute("aria-hidden", open ? "false" : "true");
    fajasBackdrop.setAttribute("aria-hidden", open ? "false" : "true");
    if (openDrawerBtn) {
      openDrawerBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (open && closeDrawerBtn) {
      setTimeout(function () {
        closeDrawerBtn.focus();
      }, 60);
    }
  }

  if (openDrawerBtn) {
    openDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(true);
    });
  }
  if (mobileTapaBtn) {
    mobileTapaBtn.addEventListener("click", function () {
      setDrawerOpen(!fajasDrawer.classList.contains("open"));
    });
  }
  if (closeDrawerBtn) {
    closeDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(false);
    });
  }
  if (fajasBackdrop) {
    fajasBackdrop.addEventListener("click", function () {
      setDrawerOpen(false);
    });
  }
  document.querySelectorAll(".drawer-link").forEach(function (lnk) {
    lnk.addEventListener("click", function () {
      setDrawerOpen(false);
    });
  });

  // Marcado activo por página actual (Cabecera, Cajón, Footer y Barra Móvil)
  const activePageKey = (document.body && document.body.dataset.page) || "inicio";
  document.querySelectorAll("[data-page-link]").forEach(function (el) {
    const isAct = el.dataset.pageLink === activePageKey;
    el.classList.toggle("active", isAct);
    if (isAct) {
      el.setAttribute("aria-current", "page");
    } else {
      el.removeAttribute("aria-current");
    }
  });

  // Revelado suave por faja
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            entry.target.classList.remove("pre-reveal");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    document.querySelectorAll(".reveal-faja").forEach(function (sec) {
      revObs.observe(sec);
    });
  }

  // =========================================================================
  // 3. Rueda de Tapa 360° de Cochas (Faja II)
  // =========================================================================
  const WHEEL_STATIONS = [
    {
      photoId: "FOT-03",
      tag: "ESTACIÓN 01 · FOT-03 · PARQUE DE LOS MATES (COCHAS CHICO)",
      title: "Comunidad portadora de Cochas Chico",
      text: "En Cochas Chico, cerca del 80% de la población domina el burilado. Maestras, maestros y jóvenes se reúnen frente al arco emblemático del Parque Turístico Artesanal para transmitir la herencia familiar y defender su denominación de origen."
    },
    {
      photoId: "FOT-37",
      tag: "Estación 02 · FOT-37 · Taller Sanabria-Núñez de Cochas",
      title: "Incisión directa sin boceto borrable",
      text: "El maestro de Cochas sostiene la calabaza curada sobre las rodillas y empuja el buril de acero abriendo surcos continuos. Cada trazo exige pulso firme de muñeca, pues en la corteza seca no existe borrador."
    },
    {
      photoId: "FOT-39",
      tag: "ESTACIÓN 03 · FOT-39 · CALENDARIO AGRÍCOLA (COCHAS GRANDE)",
      title: "Lectura mensual de siembra y cosecha",
      text: "En manos de la maestra Irma Luz Poma Canchumani de Cochas Grande, el cuerpo globular del mate se convierte en almanaque comunal: cada banda narra las faenas agrícolas entre junio y octubre con texto e ilustración burilada."
    },
    {
      photoId: "FOT-42",
      tag: "ESTACIÓN 04 · FOT-42 · PIROGRABADO AL QUINUAL (COCHAS GRANDE)",
      title: "Sombreado con tizón en pieza «TATAY»",
      text: "Con ramas encendidas de quinual (Polylepis), la artista de Cochas Grande tuesta suavemente las áreas talladas creando gradaciones sepias y ámbar que dotan de volumen a rostros, vestimentas y paisajes."
    },
    {
      photoId: "FOT-51",
      tag: "ESTACIÓN 05 · FOT-51 · ESTILO PRIMAVERA (COCHAS CHICO)",
      title: "Teñido vibrante y raspado en alto contraste",
      text: "Característico de talleres contemporáneos de Cochas Chico y Cochas Grande: el mate se tiñe en baño caliente y vuelve a abrirse al buril para revelar líneas claras y motivos florales sobre colores intensos."
    },
    {
      photoId: "FOT-53",
      tag: "ESTACIÓN 06 · FOT-53 · FONDO NEGRO DE COCHAS GRANDE",
      title: "Crónica en Fondo Negro «Historia Andina»",
      text: "En el estilo clásico de fondo negro de Cochas Grande, las micro-escenas resaltan en tono marfil contra un manto saturado con ceniza y hollín de ichu bruñido con aceite de linaza."
    }
  ];

  let activeWheelIdx = 0;
  const wheelRotor = document.getElementById("wheelRotor");
  const wheelCenterImg = document.getElementById("wheelCenterImg");
  const wheelStationTag = document.getElementById("wheelStationTag");
  const wheelStationTitle = document.getElementById("wheelStationTitle");
  const wheelStationText = document.getElementById("wheelStationText");
  const wheelStationCredit = document.getElementById("wheelStationCredit");
  const wheelSpokeBtns = Array.prototype.slice.call(document.querySelectorAll(".wheel-spoke-btn"));

  function selectWheelStation(idx) {
    activeWheelIdx = (idx + WHEEL_STATIONS.length) % WHEEL_STATIONS.length;
    const st = WHEEL_STATIONS[activeWheelIdx];
    const photo = findPhoto(st.photoId);

    if (wheelRotor) {
      wheelRotor.style.transform = "rotate(" + (activeWheelIdx * 60) + "deg)";
    }
    if (wheelCenterImg) {
      wheelCenterImg.src = photo.src;
      wheelCenterImg.alt = photo.title;
    }
    if (wheelStationTag) wheelStationTag.textContent = st.tag;
    if (wheelStationTitle) wheelStationTitle.textContent = st.title;
    if (wheelStationText) wheelStationText.textContent = st.text;
    if (wheelStationCredit) {
      wheelStationCredit.innerHTML =
        "<strong>Autor / Fotografía:</strong> " +
        escapeHtml(photo.author) +
        " • " +
        escapeHtml(photo.institution) +
        " • " +
        escapeHtml(photo.license);
    }
    wheelSpokeBtns.forEach(function (btn, i) {
      btn.classList.toggle("active", i === activeWheelIdx);
    });
  }

  wheelSpokeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectWheelStation(parseInt(btn.dataset.wheelIdx, 10) || 0);
    });
  });

  const wheelPrevBtn = document.getElementById("wheelPrevBtn");
  const wheelNextBtn = document.getElementById("wheelNextBtn");
  const wheelOpenModalBtn = document.getElementById("wheelOpenModalBtn");

  if (wheelPrevBtn) {
    wheelPrevBtn.addEventListener("click", function () {
      selectWheelStation(activeWheelIdx - 1);
    });
  }
  if (wheelNextBtn) {
    wheelNextBtn.addEventListener("click", function () {
      selectWheelStation(activeWheelIdx + 1);
    });
  }
  if (wheelOpenModalBtn) {
    wheelOpenModalBtn.addEventListener("click", function () {
      openLightboxById(WHEEL_STATIONS[activeWheelIdx].photoId);
    });
  }

  if (wheelSpokeBtns.length || wheelRotor) {
    selectWheelStation(0);
  }

  // =========================================================================
  // 4. Comparador de 4 Técnicas y Texturas Generadas (Faja III)
  // =========================================================================
  const TECHNIQUES = {
    corteza: {
      meta: "TÉCNICA 01 · CALABAZA CLASIFICADA EN COCHAS",
      title: "Corteza Natural (Lagenaria siceraria)",
      desc: "Los artesanos de Cochas seleccionan calabazas curadas al sol según grosor, forma natural y veta de la piel, definiendo desde el inicio qué técnica e historia cobrará vida en cada fruto.",
      texture: "assets/textures/01_corteza_natural.webp",
      photoId: "FOT-25",
      materials: [
        "Fruto maduro de Lagenaria siceraria secado naturalmente al sol",
        "Apertura con calador y limpieza interior con cuchuco tradicional",
        "Clasificación manual según grosor, forma y veta de la corteza"
      ]
    },
    quinual: {
      meta: "TÉCNICA 02 · FUEGO Y SOMBREADO ORGÁNICO EN COCHAS",
      title: "Pirograbado con Tizón de Quinual",
      desc: "Después de incidir las escenas con el buril, el artesano de Cochas sopla sobre una brasa de madera de quinual (Polylepis racemosa) para tostar zonas concretas desde el ámbar claro hasta el marrón profundo.",
      texture: "assets/textures/03_pirograbado_quinual.webp",
      photoId: "FOT-45",
      materials: [
        "Buril de acero triangular y mango de madera trabajado a mano",
        "Ramas encendidas de quinual (Polylepis racemosa) como brasa natural",
        "Soplado controlado para lograr sombras suaves sin moldes ni láser"
      ]
    },
    negro: {
      meta: "TÉCNICA 03 · CONTRASTE POR CENIZA DE ICHU Y ACEITE",
      title: "Fondo Negro con Ceniza de Ichu",
      desc: "El fondo desbastado con fondeador se impregna con hollín de ichu mezclado con aceite de linaza; luego se limpia y pule para que los trazos finos resalten en marfil puro sobre negro profundo.",
      texture: "assets/textures/02_fondo_negro.webp",
      photoId: "FOT-48",
      materials: [
        "Fondeador para desbastar el fondo alrededor de figuras y textos",
        "Ceniza y hollín natural de ichu mezclado con aceite de linaza",
        "Bruñido y limpieza manual que deja líneas nítidas en tono marfil"
      ]
    },
    primavera: {
      meta: "TÉCNICA 04 · TEÑIDO Y RASPADO DE COCHAS",
      title: "Estilo Primavera Policromado",
      desc: "Innovación característica de Cochas Chico y Cochas Grande: el mate se tiñe en baño caliente y luego el buril vuelve a abrir líneas nítidas que revelan la corteza clara bajo el color.",
      texture: "assets/textures/05_tinte_primavera.webp",
      photoId: "FOT-43",
      materials: [
        "Baño tibio con tintes vegetales y cochinilla andina",
        "Raspado y reabierto directo con buril tras el teñido de color",
        "Tonos vivos de rojo carmín, verde hoja y azul añil en contraste"
      ]
    }
  };

  let activeTechKey = "corteza";
  const techTabBtns = Array.prototype.slice.call(document.querySelectorAll("[data-tech]"));
  const techZoomFrame = document.getElementById("techZoomFrame");
  const techTextureImg = document.getElementById("techTextureImg");
  const techMeta = document.getElementById("techMeta");
  const techTitle = document.getElementById("techTitle");
  const techDesc = document.getElementById("techDesc");
  const techMaterials = document.getElementById("techMaterials");
  const techRealImg = document.getElementById("techRealImg");
  const techRealCaption = document.getElementById("techRealCaption");
  const techOpenLightboxBtn = document.getElementById("techOpenLightboxBtn");

  function selectTechnique(key) {
    const t = TECHNIQUES[key];
    if (!t) return;
    activeTechKey = key;
    const photo = findPhoto(t.photoId);

    if (techZoomFrame) techZoomFrame.classList.remove("zoomed");
    if (techTextureImg) {
      techTextureImg.src = t.texture;
      techTextureImg.alt = "Textura artesanal de " + t.title;
    }
    if (techMeta) techMeta.textContent = t.meta;
    if (techTitle) techTitle.textContent = t.title;
    if (techDesc) techDesc.textContent = t.desc;

    if (techMaterials) {
      techMaterials.innerHTML =
        '<div><strong>Insumos y herramientas tradicionales en Cochas:</strong></div>' +
        t.materials
          .map(function (mat) {
            return "<div>• " + escapeHtml(mat) + "</div>";
          })
          .join("");
    }

    if (techRealImg) {
      techRealImg.src = photo.src;
      techRealImg.alt = photo.title;
    }
    if (techRealCaption) {
      techRealCaption.innerHTML =
        "<strong>" +
        escapeHtml(photo.id) +
        " — " +
        escapeHtml(photo.title) +
        '</strong><div style="color:var(--mb-text-secondary); margin-top:4px;">Foto: ' +
        escapeHtml(photo.author) +
        " • " +
        escapeHtml(photo.institution) +
        " • " +
        escapeHtml(photo.license) +
        "</div>";
    }

    techTabBtns.forEach(function (btn) {
      const isAct = btn.dataset.tech === key;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
  }

  techTabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectTechnique(btn.dataset.tech);
    });
  });

  if (techZoomFrame) {
    function toggleTechZoom() {
      techZoomFrame.classList.toggle("zoomed");
    }
    techZoomFrame.addEventListener("click", toggleTechZoom);
    techZoomFrame.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggleTechZoom();
      }
    });
  }

  if (techOpenLightboxBtn) {
    techOpenLightboxBtn.addEventListener("click", function () {
      openLightboxById(TECHNIQUES[activeTechKey].photoId);
    });
  }

  if (techTabBtns.length || techTextureImg) {
    selectTechnique("corteza");
  }

  // =========================================================================
  // 5. Biblioteca Visual de Cochas (58 Fotos + Desplegables + Lightbox Biselado)
  // =========================================================================
  const catalogMasterSelect = document.getElementById("catalogMasterSelect");
  const catalogLocalitySelect = document.getElementById("catalogLocalitySelect");
  const catalogResetBtn = document.getElementById("catalogResetBtn");
  const catalogCatChipBtns = Array.prototype.slice.call(document.querySelectorAll("#catalogCatChips [data-cat]"));
  const catalogCountLabel = document.getElementById("catalogCountLabel");
  const catalogGrid = document.getElementById("catalogGrid");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const showAllBtn = document.getElementById("showAllBtn");

  // Orden intercalado equilibrado para vista inicial "Todas"
  function buildInterleavedOrder(list) {
    const buckets = { "01": [], "03": [], "02": [], "04": [] };
    list.forEach(function (p) {
      (buckets[p.categoryKey] || buckets["03"]).push(p);
    });
    const keys = ["01", "03", "02", "04"];
    const out = [];
    let added = true;
    while (added) {
      added = false;
      keys.forEach(function (k) {
        if (buckets[k].length) {
          out.push(buckets[k].shift());
          added = true;
        }
      });
    }
    return out;
  }

  const INTERLEAVED_PHOTOS = buildInterleavedOrder(DATA.photos);

  let catalogState = {
    cat: "all",
    master: "all",
    locality: "all",
    limit: 12
  };
  let filteredPhotos = INTERLEAVED_PHOTOS.slice();

  function matchesMasterFilter(p, masterKey) {
    const txt = p.searchText || "";
    if (masterKey === "all") return true;
    if (masterKey === "irma") return txt.indexOf("irma") !== -1;
    if (masterKey === "pedro-veli") return txt.indexOf("pedro veli") !== -1;
    if (masterKey === "lidia-veli") return txt.indexOf("lidia veli") !== -1;
    if (masterKey === "familia-veli") return txt.indexOf("veli") !== -1;
    if (masterKey === "sanabria") return txt.indexOf("sanabria") !== -1;
    if (masterKey === "comunidad") {
      return txt.indexOf("irma") === -1 && txt.indexOf("veli") === -1 && txt.indexOf("sanabria") === -1;
    }
    return true;
  }

  function matchesLocalityFilter(p, locKey) {
    const txt = p.searchText || "";
    if (locKey === "all") return true;
    if (locKey === "cochas-chico") return txt.indexOf("cochas chico") !== -1;
    if (locKey === "cochas-grande") return txt.indexOf("cochas grande") !== -1;
    return true;
  }

  function applyCatalogFilters() {
    const baseList =
      catalogState.cat === "all" && catalogState.master === "all" && catalogState.locality === "all"
        ? INTERLEAVED_PHOTOS
        : DATA.photos;

    filteredPhotos = baseList.filter(function (p) {
      if (catalogState.cat !== "all" && p.categoryKey !== catalogState.cat) return false;
      if (!matchesMasterFilter(p, catalogState.master)) return false;
      if (!matchesLocalityFilter(p, catalogState.locality)) return false;
      return true;
    });

    renderCatalogGrid();
  }

  function renderCatalogGrid() {
    if (!catalogGrid) return;
    const total = filteredPhotos.length;
    const visibleCount = Math.min(total, catalogState.limit);
    const items = filteredPhotos.slice(0, visibleCount);

    if (catalogCountLabel) {
      catalogCountLabel.textContent =
        "Mostrando " + visibleCount + " de " + total + " fotografías (de " + DATA.photos.length + " de Cochas)";
    }

    if (!items.length) {
      catalogGrid.innerHTML =
        '<div class="chamfer-box elevated" style="grid-column: 1 / -1; text-align:center;">' +
        '<span class="mono-code">SIN COINCIDENCIAS</span>' +
        '<h3 class="sub-title" style="margin-top:6px;">No encontramos fotografías con esa combinación</h3>' +
        '<p style="margin:0 0 12px 0; color:var(--mb-text-secondary);">Elige otro maestro o localidad en los listados desplegables o pulsa «Restablecer» para volver a ver las ' +
        DATA.photos.length +
        ' fotografías de Cochas.</p>' +
        "</div>";
    } else {
      catalogGrid.innerHTML = items
        .map(function (p) {
          const frameClass = p.isPortraitFrame ? "gourd" : "bevel";
          const catChipText = p.categoryKey === "04" ? "Casas-Museo y Patrimonio" : p.categoryLabel;
          return (
            '<article class="photo-plate" data-photo-id="' +
            escapeHtml(p.id) +
            '">' +
            '<div class="photo-plate-inner">' +
            '<div class="photo-plate-window ' +
            frameClass +
            '" data-open-id="' +
            escapeHtml(p.id) +
            '" role="button" tabindex="0" aria-label="Abrir ficha de ' +
            escapeHtml(p.id + " " + p.title) +
            '">' +
            '<img src="' +
            escapeHtml(p.src) +
            '" alt="' +
            escapeHtml(p.title) +
            '" loading="lazy" />' +
            "</div>" +
            '<div class="photo-credit-bar">' +
            '<div class="photo-badge-strip">' +
            '<span class="mono-code">' +
            escapeHtml(p.id) +
            " · " +
            escapeHtml(catChipText) +
            "</span>" +
            "</div>" +
            '<h3 class="photo-title">' +
            escapeHtml(p.title) +
            "</h3>" +
            '<div class="photo-attribution">' +
            "<strong>Crédito:</strong> " +
            escapeHtml(p.author) +
            " • " +
            escapeHtml(p.institution) +
            " • " +
            escapeHtml(p.license) +
            "</div>" +
            '<div class="photo-card-footer">' +
            '<button type="button" class="mb-btn-surco mb-btn-sm open-photo-btn" data-open-id="' +
            escapeHtml(p.id) +
            '">Ver ficha</button>' +
            "</div>" +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    if (loadMoreBtn) {
      loadMoreBtn.style.display = visibleCount < total ? "inline-flex" : "none";
    }
    if (showAllBtn) {
      showAllBtn.style.display = visibleCount < total ? "inline-flex" : "none";
      showAllBtn.textContent = "Ver las " + total + " fotografías";
    }
  }

  if (catalogMasterSelect) {
    catalogMasterSelect.addEventListener("change", function () {
      catalogState.master = catalogMasterSelect.value;
      catalogState.limit = 12;
      applyCatalogFilters();
    });
  }

  if (catalogLocalitySelect) {
    catalogLocalitySelect.addEventListener("change", function () {
      catalogState.locality = catalogLocalitySelect.value;
      catalogState.limit = 12;
      applyCatalogFilters();
    });
  }

  catalogCatChipBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      catalogState.cat = btn.dataset.cat;
      catalogState.limit = 12;
      catalogCatChipBtns.forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      applyCatalogFilters();
    });
  });

  function resetCatalogFilters() {
    catalogState.cat = "all";
    catalogState.master = "all";
    catalogState.locality = "all";
    catalogState.limit = 12;
    if (catalogMasterSelect) catalogMasterSelect.value = "all";
    if (catalogLocalitySelect) catalogLocalitySelect.value = "all";
    catalogCatChipBtns.forEach(function (b) {
      b.classList.toggle("active", b.dataset.cat === "all");
    });
    if (window.location.search) {
      try {
        history.replaceState(null, "", window.location.pathname);
      } catch (e) {}
    }
    applyCatalogFilters();
  }

  if (catalogResetBtn) {
    catalogResetBtn.addEventListener("click", resetCatalogFilters);
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", function () {
      catalogState.limit += 12;
      renderCatalogGrid();
    });
  }

  if (showAllBtn) {
    showAllBtn.addEventListener("click", function () {
      catalogState.limit = filteredPhotos.length;
      renderCatalogGrid();
    });
  }

  if (catalogGrid) {
    catalogGrid.addEventListener("click", function (ev) {
      const target = ev.target.closest("[data-open-id]");
      if (target) {
        openLightboxById(target.dataset.openId);
      }
    });
    catalogGrid.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        const target = ev.target.closest(".photo-plate-window[data-open-id]");
        if (target) {
          ev.preventDefault();
          openLightboxById(target.dataset.openId);
        }
      }
    });

    try {
      const params = new URLSearchParams(window.location.search);
      const validMasters = ["all", "irma", "pedro-veli", "lidia-veli", "familia-veli", "sanabria", "comunidad"];
      const validLocalities = ["all", "cochas-chico", "cochas-grande"];
      const mParam = params.get("master");
      const lParam = params.get("locality");
      const qParam = params.get("q");
      const catParam = params.get("cat");
      const photoParam = params.get("photo");

      if (mParam && validMasters.indexOf(mParam) !== -1) {
        catalogState.master = mParam;
        catalogState.limit = 30;
        if (catalogMasterSelect) catalogMasterSelect.value = mParam;
      }
      if (lParam && validLocalities.indexOf(lParam) !== -1) {
        catalogState.locality = lParam;
        catalogState.limit = 30;
        if (catalogLocalitySelect) catalogLocalitySelect.value = lParam;
      }
      if (!mParam && !lParam && qParam) {
        const qNorm = stripAccents(qParam);
        if (qNorm.indexOf("irma") !== -1) catalogState.master = "irma";
        else if (qNorm.indexOf("pedro veli") !== -1) catalogState.master = "pedro-veli";
        else if (qNorm.indexOf("lidia veli") !== -1) catalogState.master = "lidia-veli";
        else if (qNorm.indexOf("veli") !== -1) catalogState.master = "familia-veli";
        else if (qNorm.indexOf("sanabria") !== -1) catalogState.master = "sanabria";
        else if (qNorm.indexOf("cochas chico") !== -1) catalogState.locality = "cochas-chico";
        else if (qNorm.indexOf("cochas grande") !== -1) catalogState.locality = "cochas-grande";
        catalogState.limit = 30;
        if (catalogMasterSelect) catalogMasterSelect.value = catalogState.master;
        if (catalogLocalitySelect) catalogLocalitySelect.value = catalogState.locality;
      }
      if (catParam && ["all", "01", "02", "03", "04"].indexOf(catParam) !== -1) {
        catalogState.cat = catParam;
        catalogCatChipBtns.forEach(function (b) {
          b.classList.toggle("active", b.dataset.cat === catParam);
        });
      }
      applyCatalogFilters();
      if (photoParam) {
        openLightboxById(photoParam);
      }
    } catch (e) {
      applyCatalogFilters();
    }
  }

  // =========================================================================
  // Lightbox Biselado / Bottom Sheet Móvil
  // =========================================================================
  const detailBackdrop = document.getElementById("detailBackdrop");
  const closeSheetBtn = document.getElementById("closeSheetBtn");
  const lightboxStage = document.getElementById("lightboxStage");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxZoomBtn = document.getElementById("lightboxZoomBtn");
  const lightboxCode = document.getElementById("lightboxCode");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxAuthorLine = document.getElementById("lightboxAuthorLine");
  const lightboxRegionLine = document.getElementById("lightboxRegionLine");
  const lightboxSourceLink = document.getElementById("lightboxSourceLink");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");

  let activeLightboxPhoto = null;

  function renderLightbox(photo) {
    activeLightboxPhoto = photo;
    if (!photo) return;

    if (lightboxStage) {
      lightboxStage.classList.remove("zoomed");
      lightboxStage.classList.toggle("portrait", !!photo.isPortraitFrame);
    }
    if (lightboxZoomBtn) {
      lightboxZoomBtn.setAttribute("aria-pressed", "false");
      lightboxZoomBtn.textContent = "Ampliar 2×";
    }
    if (lightboxImg) {
      lightboxImg.src = photo.src;
      lightboxImg.alt = photo.title;
    }
    const catLbl = photo.categoryKey === "04" ? "Casas-Museo y Patrimonio" : photo.categoryLabel;
    if (lightboxCode) lightboxCode.textContent = photo.id + " · " + catLbl;
    if (lightboxTitle) lightboxTitle.textContent = photo.title;
    if (lightboxDesc) {
      lightboxDesc.textContent =
        "Fotografía perteneciente a la categoría «" +
        catLbl +
        "» de Mates Burilados de Cochas.";
    }
    if (lightboxAuthorLine) {
      lightboxAuthorLine.textContent = photo.author + " • " + photo.institution + " • " + photo.license;
    }
    if (lightboxRegionLine) lightboxRegionLine.textContent = photo.regionMaster;
    if (lightboxSourceLink) {
      lightboxSourceLink.href = photo.sourceUrl || "#";
      lightboxSourceLink.style.display = photo.sourceUrl ? "inline-flex" : "none";
    }
  }

  function openLightboxById(id) {
    const photo = findPhoto(id);
    renderLightbox(photo);
    if (detailBackdrop) {
      detailBackdrop.classList.add("open");
      detailBackdrop.setAttribute("aria-hidden", "false");
    }
    if (closeSheetBtn) {
      setTimeout(function () {
        closeSheetBtn.focus();
      }, 60);
    }
  }

  function closeLightbox() {
    if (!detailBackdrop) return;
    detailBackdrop.classList.remove("open");
    detailBackdrop.setAttribute("aria-hidden", "true");
    if (lightboxStage) lightboxStage.classList.remove("zoomed");
  }

  function stepLightbox(delta) {
    if (!activeLightboxPhoto) return;
    const pool = (catalogGrid && filteredPhotos.length) ? filteredPhotos : DATA.photos;
    let idx = pool.findIndex(function (p) {
      return p.id === activeLightboxPhoto.id;
    });
    if (idx === -1) idx = 0;
    const nextIdx = (idx + delta + pool.length) % pool.length;
    renderLightbox(pool[nextIdx]);
  }

  if (closeSheetBtn) closeSheetBtn.addEventListener("click", closeLightbox);
  if (detailBackdrop) {
    detailBackdrop.addEventListener("click", function (ev) {
      if (ev.target === detailBackdrop) closeLightbox();
    });
  }
  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener("click", function () {
      stepLightbox(-1);
    });
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener("click", function () {
      stepLightbox(1);
    });
  }
  if (lightboxZoomBtn && lightboxStage) {
    lightboxZoomBtn.addEventListener("click", function () {
      const z = lightboxStage.classList.toggle("zoomed");
      lightboxZoomBtn.setAttribute("aria-pressed", z ? "true" : "false");
      lightboxZoomBtn.textContent = z ? "Vista normal 1×" : "Ampliar 2×";
    });
  }

  // Teclado global (Escape / Flechas)
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if (detailBackdrop && detailBackdrop.classList.contains("open")) {
        closeLightbox();
      } else if (fajasDrawer && fajasDrawer.classList.contains("open")) {
        setDrawerOpen(false);
      }
    } else if (detailBackdrop && detailBackdrop.classList.contains("open")) {
      if (ev.key === "ArrowLeft") stepLightbox(-1);
      if (ev.key === "ArrowRight") stepLightbox(1);
    }
  });

  // =========================================================================
  // 6. Maestros Portadores y Mapa Exclusivo de Cochas (Faja V)
  // =========================================================================
  document.querySelectorAll(".master-filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const m = btn.dataset.master || "all";
      window.location.href = m === "all" ? "biblioteca.html" : "biblioteca.html?master=" + encodeURIComponent(m);
    });
  });

  const TERRITORIES = {
    "cochas-chico": {
      subtitle: "NODO 01 · CENTRO POBLADO COCHAS CHICO",
      title: "Cochas Chico — Parque de los Mates Burilados",
      desc: "Corazón artesanal del distrito de El Tambo donde cerca del 80% de la población conoce el oficio del burilado. Su parque turístico artesanal reúne arcos escultóricos, demostraciones en vivo y venta directa de piezas únicas.",
      technique: "Pirograbado huanca, Estilo Primavera, Fondo Negro y Teñido",
      motifs: "Familia Veli, Taller Sanabria-Núñez, Osores Núñez, Sumaq Wayta y Clotilde Núñez",
      count: "27 fotografías y 7 documentales de Cochas Chico",
      btnLabel: "Explorar 27 fotos de Cochas Chico",
      action: function () {
        window.location.href = "biblioteca.html?locality=cochas-chico";
      }
    },
    "casas-museo": {
      subtitle: "NODO 02 · CASAS-MUSEO Y TALLERES FAMILIARES",
      title: "Casas-Museo y Talleres Vivos de Cochas",
      desc: "Las familias buriladoras convierten sus propios hogares en espacios de exposición, archivo histórico y enseñanza práctica directa, permitiendo ver herramientas de acero, calabazas vírgenes y piezas de colección.",
      technique: "Incisión de alta filigrana, ceniza de ichu, aceite de linaza y quemado en brasa",
      motifs: "Casa-Museo Pedro Veli Alfaro y Lidia Veli, Taller Osores Núñez, Sumaq Wayta",
      count: "19 fotografías de la Familia Veli + 7 registros de casas-museo",
      btnLabel: "Explorar Casa-Museo y Familia Veli (19)",
      action: function () {
        window.location.href = "biblioteca.html?master=familia-veli";
      }
    },
    "cochas-grande": {
      subtitle: "NODO 03 · CENTRO POBLADO COCHAS GRANDE",
      title: "Cochas Grande — Cuna de Grandes Linajes (3,300 m s. n. m.)",
      desc: "Localidad emblemática en las alturas de El Tambo reconocida desde inicios del siglo XX como cuna de pioneros como Apolonia Dorregaray Veli e Irma Luz Poma Canchumani, célebre por sus crónicas en fondo negro y calendarios agrícolas.",
      technique: "Fondo Negro con hollín de ichu, Pirograbado al quinual y Narrativa en espiral",
      motifs: "Irma Luz Poma Canchumani, Apolonia Dorregaray, Sixto Seguil, Medina y Alfaro Núñez",
      count: "28 fotografías documentales + modelos 3D de Cochas Grande",
      btnLabel: "Explorar 28 fotos de Cochas Grande",
      action: function () {
        window.location.href = "biblioteca.html?locality=cochas-grande";
      }
    },
    "ruta-el-tambo": {
      subtitle: "NODO 04 · ACCESO DESDE EL TAMBO / HUANCAYO",
      title: "Circuito Artesanal a 11 km al noreste de Huancayo",
      desc: "A unos 25 a 30 minutos desde el centro de Huancayo y El Tambo pasando por Paccha, la ruta asciende hacia Cochas Chico y Cochas Grande para fomentar la visita directa a talleres, talleres vivenciales y compra sin intermediarios.",
      technique: "Recorridos vivenciales guiados por los propios maestras y maestros de Cochas",
      motifs: "Parque de los Mates, miradores del valle, talleres familiares y ferias locales",
      count: "Documentales VID-13 (Circuito Cochas) y VID-15 (Parque de Cochas Chico)",
      btnLabel: "Ver recorridos en la Videoteca de Cochas",
      action: function () {
        window.location.href = "audiovisual.html?tab=videos&vgroup=documentales";
      }
    }
  };

  let activeTerritory = "cochas-chico";
  const territoryChipBtns = Array.prototype.slice.call(document.querySelectorAll("#territoryChips [data-region]"));
  const territorySvgNodes = Array.prototype.slice.call(document.querySelectorAll("#territorySvg [data-region-node]"));
  const territorySubtitle = document.getElementById("territorySubtitle");
  const territoryTitle = document.getElementById("territoryTitle");
  const territoryDesc = document.getElementById("territoryDesc");
  const territoryTechnique = document.getElementById("territoryTechnique");
  const territoryMotifs = document.getElementById("territoryMotifs");
  const territoryCount = document.getElementById("territoryCount");
  const territoryFilterBtn = document.getElementById("territoryFilterBtn");

  function selectTerritory(region) {
    const t = TERRITORIES[region];
    if (!t) return;
    activeTerritory = region;
    if (territorySubtitle) territorySubtitle.textContent = t.subtitle;
    if (territoryTitle) territoryTitle.textContent = t.title;
    if (territoryDesc) territoryDesc.textContent = t.desc;
    if (territoryTechnique) territoryTechnique.textContent = t.technique;
    if (territoryMotifs) territoryMotifs.textContent = t.motifs;
    if (territoryCount) territoryCount.textContent = t.count;
    if (territoryFilterBtn) territoryFilterBtn.textContent = t.btnLabel;

    territoryChipBtns.forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.region === region);
    });

    territorySvgNodes.forEach(function (g) {
      const isAct = g.dataset.regionNode === region;
      const poly = g.querySelector("polygon");
      const txt = g.querySelector("text");
      if (poly) {
        poly.setAttribute("fill", isAct ? "var(--mb-accent)" : "var(--mb-bg-folio)");
        poly.setAttribute("stroke", isAct ? "var(--mb-patrimony)" : "var(--mb-accent)");
      }
      if (txt) {
        txt.setAttribute("fill", isAct ? "var(--mb-accent)" : "currentColor");
        txt.setAttribute("font-weight", isAct ? "700" : "600");
      }
    });
  }

  territoryChipBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectTerritory(btn.dataset.region);
    });
  });

  territorySvgNodes.forEach(function (g) {
    g.addEventListener("click", function () {
      selectTerritory(g.dataset.regionNode);
    });
    g.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        selectTerritory(g.dataset.regionNode);
      }
    });
  });

  if (territoryFilterBtn) {
    territoryFilterBtn.addEventListener("click", function () {
      TERRITORIES[activeTerritory].action();
    });
  }

  if (territoryChipBtns.length || territorySvgNodes.length) {
    selectTerritory("cochas-chico");
  }

  // =========================================================================
  // 7. Hub Audiovisual, 3D y Directorios/PDFs de Cochas (Faja VI — 37 Recursos)
  // =========================================================================
  const avTabBtns = Array.prototype.slice.call(document.querySelectorAll("#avTabs [data-av-tab]"));
  const avSubfilters = document.getElementById("avSubfilters");
  const avSubBtns = Array.prototype.slice.call(document.querySelectorAll("#avSubfilters [data-vgroup]"));
  const avNoticeBanner = document.getElementById("avNoticeBanner");
  const avStatsLabel = document.getElementById("avStatsLabel");
  const avGrid = document.getElementById("avGrid");

  let activeAvTab = "videos";
  let activeVideoGroup = "all";

  function extractYtId(v) {
    if (v && v.youtubeId) return v.youtubeId;
    const m = String((v && v.url) || "").match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }

  function extractSketchfabUid(mItem) {
    if (mItem && mItem.sketchfabUid) return mItem.sketchfabUid;
    return String((mItem && mItem.url) || "").replace(/\/+$/, "").split("-").pop() || "";
  }

  function buildStageTriggerHtml(kind, itemId, embedId, url, title, thumbSrc, badgeText) {
    const isYt = kind === "video";
    const dataAttr = isYt ? 'data-play-yt="' + escapeHtml(embedId) + '"' : 'data-play-3d="' + escapeHtml(embedId) + '"';
    const ariaPrefix = isYt ? "Reproducir video: " : "Explorar modelo 3D: ";
    const iconHref = isYt ? "#ico-play" : "#ico-3d";

    return (
      '<button type="button" class="av-play-trigger" ' +
      dataAttr +
      ' data-media-id="' +
      escapeHtml(itemId) +
      '" data-media-url="' +
      escapeHtml(url) +
      '" data-media-title="' +
      escapeHtml(title) +
      '" aria-label="' +
      escapeHtml(ariaPrefix + title) +
      '">' +
      '<img src="' +
      escapeHtml(thumbSrc) +
      '" alt="' +
      escapeHtml("Miniatura de " + title) +
      '" loading="lazy" />' +
      '<span class="av-video-scrim" aria-hidden="true"></span>' +
      '<span class="av-stage-badge">' +
      escapeHtml(badgeText) +
      "</span>" +
      '<span class="av-play-center" aria-hidden="true">' +
      '<span class="av-play-btn-visual"><svg width="24" height="24"><use href="' +
      iconHref +
      '" /></svg></span>' +
      "</span>" +
      "</button>"
    );
  }

  function restoreCardStage(cardEl) {
    if (!cardEl) return;
    const stage = cardEl.querySelector(".av-video-stage");
    if (!stage) return;
    const kind = cardEl.dataset.kind || "video";
    const itemId = cardEl.dataset.mediaId || "";
    const embedId = cardEl.dataset.embedId || "";
    const url = cardEl.dataset.mediaUrl || "";
    const title = cardEl.dataset.mediaTitle || "";
    const thumb = cardEl.dataset.thumb || "";
    const badge = cardEl.dataset.badge || "";

    stage.innerHTML = buildStageTriggerHtml(kind, itemId, embedId, url, title, thumb, badge);
    cardEl.classList.remove("is-playing");
  }

  function resetPlayingStages(exceptCard) {
    if (!avGrid) return;
    avGrid.querySelectorAll(".av-media-card.is-playing").forEach(function (card) {
      if (card !== exceptCard) {
        restoreCardStage(card);
      }
    });
  }

  function mountInlineYouTube(cardEl, ytId, url, title) {
    if (!cardEl || !ytId) return;
    if (cardEl.classList.contains("is-playing")) {
      restoreCardStage(cardEl);
      return;
    }
    if (window.location.protocol === "file:") {
      window.open(url, "_blank", "noopener,noreferrer");
      showToast("Abriendo en YouTube (la reproducción dentro de la web requiere la versión en línea).");
      return;
    }

    resetPlayingStages(cardEl);
    const stage = cardEl.querySelector(".av-video-stage");
    if (!stage) return;

    stage.innerHTML =
      '<iframe class="av-embed-iframe" src="https://www.youtube.com/embed/' +
      escapeHtml(ytId) +
      '?autoplay=1&rel=0" title="' +
      escapeHtml(title) +
      '" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
    cardEl.classList.add("is-playing");
  }

  function mountInlineSketchfab(cardEl, uid, url, title) {
    if (!cardEl || !uid) return;
    if (cardEl.classList.contains("is-playing")) {
      restoreCardStage(cardEl);
      return;
    }
    if (window.location.protocol === "file:") {
      window.open(url, "_blank", "noopener,noreferrer");
      showToast("Abriendo en Sketchfab (el visor 3D integrado requiere la versión en línea).");
      return;
    }

    resetPlayingStages(cardEl);
    const stage = cardEl.querySelector(".av-video-stage");
    if (!stage) return;

    stage.innerHTML =
      '<iframe class="av-embed-iframe" src="https://sketchfab.com/models/' +
      escapeHtml(uid) +
      '/embed?autostart=1&ui_theme=dark" title="' +
      escapeHtml(title) +
      '" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>';
    cardEl.classList.add("is-playing");
  }

  function renderAudiovisualGrid() {
    if (!avGrid) return;

    if (activeAvTab === "videos") {
      avGrid.className = "av-media-grid";
      if (avSubfilters) avSubfilters.style.display = "flex";
      if (avNoticeBanner) avNoticeBanner.style.display = "flex";
      const items = DATA.videos.filter(function (v) {
        return activeVideoGroup === "all" || v.categoryGroup === activeVideoGroup;
      });
      if (avStatsLabel) {
        avStatsLabel.textContent = "Mostrando " + items.length + " de " + DATA.videos.length + " videos de Cochas";
      }
      avGrid.innerHTML = items
        .map(function (v) {
          const ytId = extractYtId(v);
          const thumbSrc = v.thumb || ("assets/media-thumbs/" + v.id + ".webp");
          const badgeText = v.id + " · " + v.category;
          return (
            '<article class="chamfer-shadow av-media-card" data-kind="video" data-media-id="' +
            escapeHtml(v.id) +
            '" data-embed-id="' +
            escapeHtml(ytId) +
            '" data-media-url="' +
            escapeHtml(v.url) +
            '" data-media-title="' +
            escapeHtml(v.title) +
            '" data-thumb="' +
            escapeHtml(thumbSrc) +
            '" data-badge="' +
            escapeHtml(badgeText) +
            '">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-video-stage">' +
            buildStageTriggerHtml("video", v.id, ytId, v.url, v.title, thumbSrc, badgeText) +
            "</div>" +
            '<div class="av-stop-bar">' +
            '<button type="button" class="mb-btn-surco mb-btn-sm av-stop-btn">← Volver a la miniatura</button>' +
            "</div>" +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(badgeText) +
            "</span>" +
            '<svg width="20" height="20" style="color:var(--mb-accent); flex-shrink:0;" aria-hidden="true"><use href="#ico-video" /></svg>' +
            "</div>" +
            '<h3 class="sub-title" style="margin:0; font-size:1.3rem;">' +
            escapeHtml(v.title) +
            "</h3>" +
            '<p style="font-size:13.5px; color:var(--mb-text-secondary); margin:0;">' +
            escapeHtml(v.description) +
            "</p>" +
            '<div style="margin-top:auto; font-size:12.5px; padding:10px 12px; background:var(--mb-bg-folio); clip-path:var(--mb-cut-btn); color:var(--mb-text-secondary);">' +
            "<strong>Crédito / Fuente:</strong> " +
            escapeHtml(v.author) +
            "<br><strong>Localidad / Maestro:</strong> " +
            escapeHtml(v.territory) +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    } else if (activeAvTab === "models3d") {
      avGrid.className = "av-media-grid";
      if (avSubfilters) avSubfilters.style.display = "none";
      if (avNoticeBanner) avNoticeBanner.style.display = "flex";
      if (avStatsLabel) {
        avStatsLabel.textContent = "Mostrando " + DATA.models3d.length + " modelos 3D de Cochas";
      }
      avGrid.innerHTML = DATA.models3d
        .map(function (m) {
          const uid = extractSketchfabUid(m);
          const thumbSrc = m.thumb || ("assets/media-thumbs/" + m.id + ".webp");
          const badgeText = m.id + " · " + m.type;
          return (
            '<article class="chamfer-shadow av-media-card" data-kind="3d" data-media-id="' +
            escapeHtml(m.id) +
            '" data-embed-id="' +
            escapeHtml(uid) +
            '" data-media-url="' +
            escapeHtml(m.url) +
            '" data-media-title="' +
            escapeHtml(m.title) +
            '" data-thumb="' +
            escapeHtml(thumbSrc) +
            '" data-badge="' +
            escapeHtml(badgeText) +
            '">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-video-stage">' +
            buildStageTriggerHtml("3d", m.id, uid, m.url, m.title, thumbSrc, badgeText) +
            "</div>" +
            '<div class="av-stop-bar">' +
            '<button type="button" class="mb-btn-surco mb-btn-sm av-stop-btn">← Volver a la miniatura</button>' +
            "</div>" +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(badgeText) +
            "</span>" +
            '<svg width="20" height="20" style="color:var(--mb-status-info); flex-shrink:0;" aria-hidden="true"><use href="#ico-3d" /></svg>' +
            "</div>" +
            '<h3 class="sub-title" style="margin:0; font-size:1.3rem;">' +
            escapeHtml(m.title) +
            "</h3>" +
            '<p style="font-size:13.5px; color:var(--mb-text-secondary); margin:0;">' +
            escapeHtml(m.description) +
            "</p>" +
            '<div style="margin-top:auto; font-size:12.5px; padding:10px 12px; background:var(--mb-bg-folio); clip-path:var(--mb-cut-btn); color:var(--mb-text-secondary); display:flex; flex-direction:column; gap:6px; align-items:center; text-align:center;">' +
            "<div><strong>Crédito / Institución:</strong> " +
            escapeHtml(m.author) +
            " • " +
            escapeHtml(m.platform) +
            "</div>" +
            '<a class="av-source-link" href="' +
            escapeHtml(m.url) +
            '" target="_blank" rel="noopener noreferrer">Ver fuente original ↗</a>' +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    } else {
      avGrid.className = "grid-3";
      if (avSubfilters) avSubfilters.style.display = "none";
      if (avNoticeBanner) avNoticeBanner.style.display = "none";
      const totalExpPdf = DATA.exhibitions.length + DATA.pdfs.length;
      if (avStatsLabel) {
        avStatsLabel.textContent =
          "Mostrando " +
          totalExpPdf +
          " documentos y directorios de Cochas: " +
          DATA.exhibitions.length +
          " colecciones y " +
          DATA.pdfs.length +
          " documentos PDF de la declaratoria 2013";
      }
      const pdfCards = DATA.pdfs
        .map(function (pdf) {
          const readHref = "concienciacion.html?doc=" + encodeURIComponent(pdf.docKey || "rvm-022") + "#documentos-oficiales";
          const rawHref = pdf.localPdf || pdf.url;
          return (
            '<article class="chamfer-shadow">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(pdf.id) +
            " · DOCUMENTO OFICIAL PDF (" +
            escapeHtml(pdf.sizeHuman) +
            ")</span>" +
            '<svg width="20" height="20" style="color:var(--mb-primavera); flex-shrink:0;" aria-hidden="true"><use href="#ico-guia" /></svg>' +
            "</div>" +
            '<h3 class="sub-title" style="margin:0; font-size:1.3rem;">' +
            escapeHtml(pdf.title) +
            "</h3>" +
            '<div style="font-size:13px; color:var(--mb-text-secondary);"><strong>Autor / Entidad:</strong> ' +
            escapeHtml(pdf.author) +
            "</div>" +
            '<div class="av-card-footer">' +
            '<a href="' +
            escapeHtml(readHref) +
            '" class="mb-btn-bisel mb-btn-sm">Leer documento aquí →</a>' +
            '<a href="' +
            escapeHtml(rawHref) +
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-surco mb-btn-sm">Abrir PDF ↗</a>' +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");

      const exhibCards = DATA.exhibitions
        .map(function (ex) {
          return (
            '<article class="chamfer-shadow">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(ex.id) +
            " · " +
            escapeHtml(ex.type) +
            "</span>" +
            '<svg width="20" height="20" style="color:var(--mb-patrimony); flex-shrink:0;" aria-hidden="true"><use href="#ico-tapa-estrellada" /></svg>' +
            "</div>" +
            '<h3 class="sub-title" style="margin:0; font-size:1.3rem;">' +
            escapeHtml(ex.title) +
            "</h3>" +
            '<p style="font-size:13.5px; color:var(--mb-text-secondary); margin:0;">' +
            escapeHtml(ex.description) +
            "</p>" +
            '<div style="font-size:12.5px; color:var(--mb-text-muted);"><strong>Autor / Institución:</strong> ' +
            escapeHtml(ex.author) +
            " • " +
            escapeHtml(ex.platform) +
            "</div>" +
            '<div class="av-card-footer">' +
            '<a href="' +
            escapeHtml(ex.url) +
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-bisel mb-btn-sm">Visitar sitio ↗</a>' +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");

      avGrid.innerHTML = pdfCards + exhibCards;
    }
  }

  function selectAvTab(tab) {
    activeAvTab = tab;
    avTabBtns.forEach(function (b) {
      const act = b.dataset.avTab === tab;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", act ? "true" : "false");
    });
    renderAudiovisualGrid();
  }

  function selectVideoGroup(group) {
    activeVideoGroup = group;
    avSubBtns.forEach(function (b) {
      b.classList.toggle("active", b.dataset.vgroup === group);
    });
    renderAudiovisualGrid();
  }

  avTabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectAvTab(btn.dataset.avTab);
    });
  });

  avSubBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectVideoGroup(btn.dataset.vgroup);
    });
  });

  if (avGrid) {
    avGrid.addEventListener("click", function (ev) {
      const stopBtn = ev.target.closest(".av-stop-btn");
      if (stopBtn) {
        const cardEl = stopBtn.closest(".av-media-card");
        restoreCardStage(cardEl);
        return;
      }

      const ytTrigger = ev.target.closest("[data-play-yt]");
      if (ytTrigger) {
        const cardEl = ytTrigger.closest(".av-media-card");
        mountInlineYouTube(
          cardEl,
          ytTrigger.dataset.playYt,
          ytTrigger.dataset.mediaUrl,
          ytTrigger.dataset.mediaTitle
        );
        return;
      }

      const d3Trigger = ev.target.closest("[data-play-3d]");
      if (d3Trigger) {
        const cardEl = d3Trigger.closest(".av-media-card");
        mountInlineSketchfab(
          cardEl,
          d3Trigger.getAttribute("data-play-3d"),
          d3Trigger.dataset.mediaUrl,
          d3Trigger.dataset.mediaTitle
        );
      }
    });

    try {
      const avParams = new URLSearchParams(window.location.search);
      const tParam = avParams.get("tab");
      const gParam = avParams.get("vgroup");
      if (gParam && ["all", "institucional", "documentales", "maestros"].indexOf(gParam) !== -1) {
        activeVideoGroup = gParam;
        avSubBtns.forEach(function (b) {
          b.classList.toggle("active", b.dataset.vgroup === activeVideoGroup);
        });
      }
      if (tParam && ["videos", "models3d", "exhibs"].indexOf(tParam) !== -1) {
        selectAvTab(tParam);
      } else {
        renderAudiovisualGrid();
      }
    } catch (e) {
      renderAudiovisualGrid();
    }
  }

  // =========================================================================
  // 8. Quiz de Concienciación de Cochas (5 Preguntas) y Mensajes (Faja VII)
  // =========================================================================
  const QUIZ_QUESTIONS = [
    {
      q: "¿Cuál es la especie botánica de la calabaza curada que burilan los maestros de Cochas?",
      options: [
        "Lagenaria siceraria (calabaza leñosa secada al sol)",
        "Cucurbita maxima (zapallo macre tierno)",
        "Cerámica esmaltada al horno industrial"
      ],
      correct: 0,
      explain: "Correcto: en Cochas se burilan frutos maduros y curados de Lagenaria siceraria, resistentes durante décadas."
    },
    {
      q: "¿En qué año declaró el Ministerio de Cultura Patrimonio Cultural de la Nación al mate burilado de Cochas Chico y Cochas Grande?",
      options: [
        "En 1998, mediante ordenanza distrital",
        "En 2013, mediante Resolución Viceministerial N.° 022-2013-VMPCIC-MC",
        "En 2024, únicamente para piezas de exportación"
      ],
      correct: 1,
      explain: "Exacto: el 18 de marzo de 2013 se reconoció oficialmente como Patrimonio Cultural de la Nación el arte de Cochas Chico y Cochas Grande."
    },
    {
      q: "¿Qué insumo natural oscurece tradicionalmente los fondos en la técnica de Fondo Negro de Cochas?",
      options: [
        "Pintura acrílica sintética",
        "Barniz marino con tinta china",
        "Ceniza y hollín de ichu frotados con aceite de linaza"
      ],
      correct: 2,
      explain: "Correcto: en el estilo Fondo Negro de Cochas, el hollín de ichu y aceite contrastan con el marfil del surco limpio."
    },
    {
      q: "¿En qué orden tradicional se leen las escenas narrativas de un mate burilado de Cochas?",
      options: [
        "En fajas o bandas circulares en espiral desde la base hacia la tapa",
        "En cuadrícula plana de izquierda a derecha",
        "En un solo plano frontal sin reverso"
      ],
      correct: 0,
      explain: "Así es: la calabaza funciona como crónica tridimensional que se gira en 360° ascendentes hasta coronar la tapa estrellada."
    },
    {
      q: "¿Qué práctica fortalece directamente a las familias buriladoras de Cochas Chico y Cochas Grande?",
      options: [
        "Ocultar el taller para vender piezas genéricas",
        "Citar nombre del maestro y taller de Cochas, distinguir el buril manual del láser y pagar un precio justo",
        "Regatear el valor igualándolo a imitaciones industriales"
      ],
      correct: 1,
      explain: "¡Exacto! Reconocer la autoría en Cochas Chico y Cochas Grande y respetar el tiempo real del oficio protege este patrimonio vivo."
    }
  ];

  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  const quizProgressBar = document.getElementById("quizProgressBar");
  const quizQuestionMeta = document.getElementById("quizQuestionMeta");
  const quizQuestionText = document.getElementById("quizQuestionText");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNextBtn = document.getElementById("quizNextBtn");

  function renderQuizStep() {
    if (!quizOptions) return;
    if (quizIndex >= QUIZ_QUESTIONS.length) {
      if (quizProgressBar) quizProgressBar.style.width = "100%";
      if (quizQuestionMeta) quizQuestionMeta.textContent = "RESULTADO FINAL";
      if (quizQuestionText) {
        quizQuestionText.textContent =
          "Obtuviste " + quizScore + " de " + QUIZ_QUESTIONS.length + " aciertos sobre los Mates Burilados de Cochas.";
      }
      quizOptions.innerHTML = "";
      if (quizFeedback) {
        quizFeedback.innerHTML =
          '<div style="padding:14px; background:var(--mb-bg-folio); clip-path:var(--mb-cut-btn);">' +
          "<strong>Gracias por sumarte a la concienciación de Cochas.</strong> Ahora puedes compartir cualquier ficha de la biblioteca citando al maestro portador de Cochas Chico o Cochas Grande y al fotógrafo." +
          "</div>";
      }
      if (quizNextBtn) {
        quizNextBtn.hidden = false;
        quizNextBtn.textContent = "Reiniciar trivia";
      }
      return;
    }

    quizAnswered = false;
    const item = QUIZ_QUESTIONS[quizIndex];
    if (quizProgressBar) {
      quizProgressBar.style.width = Math.round(((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100) + "%";
    }
    if (quizQuestionMeta) {
      quizQuestionMeta.textContent = "PREGUNTA " + (quizIndex + 1) + " DE " + QUIZ_QUESTIONS.length;
    }
    if (quizQuestionText) quizQuestionText.textContent = item.q;
    if (quizFeedback) quizFeedback.textContent = "";
    if (quizNextBtn) {
      quizNextBtn.hidden = true;
      quizNextBtn.textContent =
        quizIndex === QUIZ_QUESTIONS.length - 1 ? "Ver resultado final →" : "Siguiente pregunta →";
    }

    quizOptions.innerHTML = item.options
      .map(function (opt, i) {
        return (
          '<button type="button" class="mb-btn-surco quiz-option-btn" data-opt-idx="' +
          i +
          '">' +
          escapeHtml(opt) +
          "</button>"
        );
      })
      .join("");
  }

  if (quizOptions) {
    quizOptions.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-opt-idx]");
      if (!btn || quizAnswered) return;
      quizAnswered = true;
      const chosen = parseInt(btn.dataset.optIdx, 10);
      const item = QUIZ_QUESTIONS[quizIndex];
      const allOpts = quizOptions.querySelectorAll(".quiz-option-btn");

      if (chosen === item.correct) {
        quizScore += 1;
        btn.classList.add("correct");
      } else {
        btn.classList.add("wrong");
        if (allOpts[item.correct]) {
          allOpts[item.correct].classList.add("correct");
        }
      }

      if (quizFeedback) quizFeedback.textContent = item.explain;
      if (quizNextBtn) quizNextBtn.hidden = false;
    });
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener("click", function () {
      if (quizIndex >= QUIZ_QUESTIONS.length) {
        quizIndex = 0;
        quizScore = 0;
      } else {
        quizIndex += 1;
      }
      renderQuizStep();
    });
  }

  if (quizOptions) {
    renderQuizStep();
  }

  // Botones de copiar mensajes de campaña
  document.querySelectorAll(".copy-msg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyTextSafe(btn.dataset.msg || "", "Mensaje de campaña copiado");
    });
  });

  // =========================================================================
  // 9. Lector Integrado de Resoluciones y Documentos Oficiales PDF (2013)
  // =========================================================================
  const pdfDocTabBtns = Array.prototype.slice.call(document.querySelectorAll("#pdfDocTabs [data-doc]"));
  const pdfDocCode = document.getElementById("pdfDocCode");
  const pdfDocTitle = document.getElementById("pdfDocTitle");
  const pdfDocAuthor = document.getElementById("pdfDocAuthor");
  const pdfOpenRawLink = document.getElementById("pdfOpenRawLink");
  const pdfPrevBtn = document.getElementById("pdfPrevBtn");
  const pdfNextBtn = document.getElementById("pdfNextBtn");
  const pdfPageStatus = document.getElementById("pdfPageStatus");
  const pdfZoomOutBtn = document.getElementById("pdfZoomOutBtn");
  const pdfZoomInBtn = document.getElementById("pdfZoomInBtn");
  const pdfZoomResetBtn = document.getElementById("pdfZoomResetBtn");
  const pdfZoomLabel = document.getElementById("pdfZoomLabel");
  const pdfStage = document.getElementById("pdfStage");
  const pdfPageImg = document.getElementById("pdfPageImg");
  const pdfPagePills = document.getElementById("pdfPagePills");

  if (pdfPageImg && DATA.pdfs && DATA.pdfs.length) {
    const PDF_BY_KEY = Object.create(null);
    DATA.pdfs.forEach(function (doc) {
      if (doc.docKey) PDF_BY_KEY[doc.docKey] = doc;
    });

    let activeDocKey = DATA.pdfs[0].docKey || "rvm-022";
    let pdfPageIdx = 0;
    let pdfZoomPct = 100;

    function applyPdfZoomStyle() {
      if (pdfZoomLabel) pdfZoomLabel.textContent = pdfZoomPct + "%";
      if (pdfZoomPct <= 100) {
        pdfPageImg.style.width =
          pdfZoomPct === 100 ? "min(100%, 760px)" : Math.round(760 * (pdfZoomPct / 100)) + "px";
        pdfPageImg.style.maxWidth = "100%";
      } else {
        pdfPageImg.style.width = Math.round(760 * (pdfZoomPct / 100)) + "px";
        pdfPageImg.style.maxWidth = "none";
      }
    }

    function renderPdfReader() {
      const doc = PDF_BY_KEY[activeDocKey] || DATA.pdfs[0];
      if (!doc || !doc.pages || !doc.pages.length) return;
      if (pdfPageIdx < 0) pdfPageIdx = 0;
      if (pdfPageIdx >= doc.pages.length) pdfPageIdx = doc.pages.length - 1;

      if (pdfDocCode) {
        pdfDocCode.textContent = doc.id + " · DOCUMENTO OFICIAL (" + doc.sizeHuman + ")";
      }
      if (pdfDocTitle) pdfDocTitle.textContent = doc.title;
      if (pdfDocAuthor) pdfDocAuthor.textContent = doc.author;
      if (pdfOpenRawLink && doc.localPdf) {
        pdfOpenRawLink.href = doc.localPdf;
      }

      pdfPageImg.src = doc.pages[pdfPageIdx];
      pdfPageImg.alt = "Página " + (pdfPageIdx + 1) + " de " + (doc.shortLabel || doc.title);
      applyPdfZoomStyle();

      if (pdfPageStatus) {
        pdfPageStatus.textContent = "Página " + (pdfPageIdx + 1) + " de " + doc.pages.length;
      }
      if (pdfPrevBtn) pdfPrevBtn.disabled = pdfPageIdx === 0;
      if (pdfNextBtn) pdfNextBtn.disabled = pdfPageIdx >= doc.pages.length - 1;

      pdfDocTabBtns.forEach(function (btn) {
        const isAct = btn.dataset.doc === doc.docKey;
        btn.classList.toggle("active", isAct);
        btn.setAttribute("aria-selected", isAct ? "true" : "false");
      });

      if (pdfPagePills) {
        pdfPagePills.innerHTML = doc.pages
          .map(function (_src, i) {
            const cls = i === pdfPageIdx ? "pdf-page-pill active" : "pdf-page-pill";
            return (
              '<button type="button" class="' +
              cls +
              '" data-pdf-page="' +
              i +
              '">Pág. ' +
              (i + 1) +
              "</button>"
            );
          })
          .join("");
      }
    }

    function selectPdfDoc(key) {
      if (!PDF_BY_KEY[key]) return;
      activeDocKey = key;
      pdfPageIdx = 0;
      if (pdfStage) pdfStage.scrollTop = 0;
      renderPdfReader();
    }

    pdfDocTabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectPdfDoc(btn.dataset.doc);
      });
    });

    if (pdfPrevBtn) {
      pdfPrevBtn.addEventListener("click", function () {
        if (pdfPageIdx > 0) {
          pdfPageIdx -= 1;
          if (pdfStage) pdfStage.scrollTop = 0;
          renderPdfReader();
        }
      });
    }
    if (pdfNextBtn) {
      pdfNextBtn.addEventListener("click", function () {
        const doc = PDF_BY_KEY[activeDocKey] || DATA.pdfs[0];
        if (doc && pdfPageIdx < doc.pages.length - 1) {
          pdfPageIdx += 1;
          if (pdfStage) pdfStage.scrollTop = 0;
          renderPdfReader();
        }
      });
    }
    if (pdfPagePills) {
      pdfPagePills.addEventListener("click", function (ev) {
        const pill = ev.target.closest("[data-pdf-page]");
        if (!pill) return;
        pdfPageIdx = parseInt(pill.dataset.pdfPage, 10) || 0;
        if (pdfStage) pdfStage.scrollTop = 0;
        renderPdfReader();
      });
    }
    if (pdfZoomOutBtn) {
      pdfZoomOutBtn.addEventListener("click", function () {
        pdfZoomPct = Math.max(80, pdfZoomPct - 20);
        applyPdfZoomStyle();
      });
    }
    if (pdfZoomInBtn) {
      pdfZoomInBtn.addEventListener("click", function () {
        pdfZoomPct = Math.min(180, pdfZoomPct + 20);
        applyPdfZoomStyle();
      });
    }
    if (pdfZoomResetBtn) {
      pdfZoomResetBtn.addEventListener("click", function () {
        pdfZoomPct = 100;
        applyPdfZoomStyle();
      });
    }

    try {
      const docParam = new URLSearchParams(window.location.search).get("doc");
      if (docParam && PDF_BY_KEY[docParam]) {
        activeDocKey = docParam;
      }
    } catch (e) {}

    renderPdfReader();
  }
})();
