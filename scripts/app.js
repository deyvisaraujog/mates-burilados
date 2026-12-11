/* ==========================================================================
   Mates Burilados — Lógica Interactiva Principal
   Gestiona superficie dual, Rueda 360°, comparador de 4 técnicas, biblioteca
   curada de 72 fotografías con lightbox, maestros, mapa territorial,
   videoteca/3D/PDFs (57 recursos), trivia de concienciación y dock móvil.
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

  // Scroll-Spy sobre secciones
  const navTargets = Array.prototype.slice.call(document.querySelectorAll("main > section[id]"));
  const allNavLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav-target]"));

  function highlightNav(id) {
    allNavLinks.forEach(function (el) {
      el.classList.toggle("active", el.dataset.navTarget === id);
    });
  }

  if ("IntersectionObserver" in window && navTargets.length) {
    const navObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            highlightNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );
    navTargets.forEach(function (sec) {
      navObs.observe(sec);
    });
  }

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
  // 3. Rueda de Tapa 360° (Faja II)
  // =========================================================================
  const WHEEL_STATIONS = [
    {
      photoId: "FOT-62",
      tag: "ESTACIÓN 01 · FOT-62 · PATRIMONIO PREHISPÁNICO",
      title: "Raíz milenaria de la calabaza incisa",
      text: "Las primeras vasijas grabadas en Lagenaria siceraria anteceden incluso a la cerámica en el valle de Chicama. Esta pieza prehispánica de la costa peruana demuestra cómo el trazo geométrico sobre corteza vegetal inauguró una tradición visual ininterrumpida."
    },
    {
      photoId: "FOT-38",
      tag: "Estación 02 · FOT-38 · Trazo sobre Calabaza",
      title: "Incisión directa sin boceto borrable",
      text: "El maestro burilador sostiene el mate sobre un cojín o las rodillas y empuja el buril de acero abriendo surcos continuos. Cada trazo exige control total de la muñeca, pues en la calabaza seca no existe borrador."
    },
    {
      photoId: "FOT-41",
      tag: "ESTACIÓN 03 · FOT-41 · CALENDARIO AGRÍCOLA",
      title: "Lectura mensual de siembra y cosecha",
      text: "En manos de la maestra Irma Poma Canchumani, el cuerpo globular del mate se convierte en un almanaque comunal: cada banda narra las faenas agrícolas entre junio y octubre con texto e ilustración burilada."
    },
    {
      photoId: "FOT-72",
      tag: "ESTACIÓN 04 · FOT-72 · SINCRETISMO Y FIESTA",
      title: "Rito del patrón Santiago en policromía",
      text: "Las festividades patronales andinas cobran relieve mediante capas de teñido y raspado selectivo. Esta pieza documentada por Juan Pablo Murrugarra para el Centro Cultural Inca Garcilaso encarna la fiesta wanka."
    },
    {
      photoId: "FOT-44",
      tag: "ESTACIÓN 05 · FOT-44 · FUEGO Y DEVOCIÓN",
      title: "Sombreado al fuego en pieza «TATAY»",
      text: "Con ramas encendidas de quinual u hojas secas, la artista tuesta suavemente las áreas talladas creando gradaciones sepias que dotan de volumen tridimensional a rostros, vestimentas y paisajes."
    },
    {
      photoId: "FOT-70",
      tag: "ESTACIÓN 06 · FOT-70 · MEMORIA VIVA DEL MANTARO",
      title: "Épica histórica en Fondo Negro",
      text: "En el estilo clásico de Cochas Grande, las micro-escenas destacan en tono marfil contra un manto negro saturado con hollín de ichu y aceite, preservando crónicas históricas para museos y colecciones."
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

  selectWheelStation(0);

  // =========================================================================
  // 4. Comparador de 4 Técnicas y Texturas Generadas (Faja III)
  // =========================================================================
  const TECHNIQUES = {
    corteza: {
      meta: "TÉCNICA 01 · CALABAZA CURADA AL SOL",
      title: "Corteza Natural (Lagenaria siceraria)",
      desc: "Cosechada en la costa norte y valles cálidos, la calabaza se limpia y seca al sol entre seis meses y un año hasta endurecer sus fibras leñosas sin perder ligereza ni calidez ocre.",
      texture: "assets/textures/01_corteza_natural.webp",
      photoId: "FOT-25",
      swatches: [
        { name: "Corteza Curada", hex: "#F6EFE2", fg: "#1A130D" },
        { name: "Pulpa Seca", hex: "#EDE3CF", fg: "#1A130D" },
        { name: "Surco Sin Teñir", hex: "#CEBC9E", fg: "#1A130D" }
      ]
    },
    quinual: {
      meta: "TÉCNICA 02 · FUEGO Y SOMBREADO ORGÁNICO",
      title: "Pirograbado con Tizón de Quinual",
      desc: "Después de incidir las escenas, el burilador sopla sobre una brasa de madera de quinual (Polylepis) o penca seca para tostar zonas concretas desde el ámbar claro hasta el marrón profundo.",
      texture: "assets/textures/03_pirograbado_quinual.webp",
      photoId: "FOT-48",
      swatches: [
        { name: "Brasa de Quinual", hex: "#A93F18", fg: "#F6EFE2" },
        { name: "Ocre Mineral", hex: "#82550A", fg: "#F6EFE2" },
        { name: "Carbón de Quinual", hex: "#1A130D", fg: "#F6EFE2" }
      ]
    },
    negro: {
      meta: "TÉCNICA 03 · CONTRASTE POR CENIZA E ICHU",
      title: "Fondo Negro con Ceniza de Ichu",
      desc: "El fondo desbastado se impregna con hollín de ichu quemado mezclado con aceite vegetal, luego la superficie se frota y pule para que los trazos finos brillen en marfil puro sobre negro profundo.",
      texture: "assets/textures/02_fondo_negro.webp",
      photoId: "FOT-54",
      swatches: [
        { name: "Fondo Negro Ichu", hex: "#110D0A", fg: "#F4EBDC" },
        { name: "Marfil de Buril", hex: "#F4EBDC", fg: "#110D0A" },
        { name: "Oro de Calabaza", hex: "#D29732", fg: "#110D0A" }
      ]
    },
    primavera: {
      meta: "TÉCNICA 04 · TEÑIDO BOTÁNICO Y RASPADO",
      title: "Estilo Primavera Policromado",
      desc: "El mate se sumerge en baños calientes de tintes vivos —cochinilla, añil y tonos florales— y luego el buril vuelve a abrir líneas nítidas que revelan la corteza clara bajo el color.",
      texture: "assets/textures/05_tinte_primavera.webp",
      photoId: "FOT-45",
      swatches: [
        { name: "Carmín Cochinilla", hex: "#872130", fg: "#F6EFE2" },
        { name: "Hoja de Lagenaria", hex: "#27533A", fg: "#F6EFE2" },
        { name: "Añil de Altura", hex: "#23475F", fg: "#F6EFE2" }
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
  const techSwatches = document.getElementById("techSwatches");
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

    if (techSwatches) {
      techSwatches.innerHTML = t.swatches
        .map(function (sw) {
          return (
            '<span style="display:inline-flex; align-items:center; gap:8px; padding:6px 12px; clip-path:var(--mb-cut-btn); background:' +
            sw.hex +
            "; color:" +
            sw.fg +
            '; font-family:var(--mb-font-mono); font-size:12px;">' +
            escapeHtml(sw.name) +
            " · " +
            sw.hex +
            "</span>"
          );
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

  selectTechnique("corteza");

  // =========================================================================
  // 5. Biblioteca Visual Curada (72 Fotos Filtrables + Lightbox Biselado)
  // =========================================================================
  const catalogSearch = document.getElementById("catalogSearch");
  const catalogLicenseSelect = document.getElementById("catalogLicenseSelect");
  const catalogResetBtn = document.getElementById("catalogResetBtn");
  const catalogCatChipBtns = Array.prototype.slice.call(document.querySelectorAll("#catalogCatChips [data-cat]"));
  const catalogCountLabel = document.getElementById("catalogCountLabel");
  const catalogGrid = document.getElementById("catalogGrid");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const showAllBtn = document.getElementById("showAllBtn");

  // Orden intercalado equilibrado para vista inicial "Todas" (retratos, obras, proceso, museos)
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
    license: "all",
    query: "",
    limit: 12
  };
  let filteredPhotos = INTERLEAVED_PHOTOS.slice();

  function getLicenseLabelShort(group) {
    if (group === "libre") return "Uso Libre CC";
    if (group === "nc") return "No Comercial NC";
    return "Archivo Oficial";
  }

  function applyCatalogFilters() {
    const qNorm = stripAccents(catalogState.query.trim());
    const baseList =
      catalogState.cat === "all" && !qNorm && catalogState.license === "all"
        ? INTERLEAVED_PHOTOS
        : DATA.photos;

    filteredPhotos = baseList.filter(function (p) {
      if (catalogState.cat !== "all" && p.categoryKey !== catalogState.cat) return false;
      if (catalogState.license !== "all" && p.licenseGroup !== catalogState.license) return false;
      if (qNorm && p.searchText.indexOf(qNorm) === -1) return false;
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
        "Mostrando " + visibleCount + " de " + total + " fotografías (de " + DATA.photos.length + " curadas)";
    }

    if (!items.length) {
      catalogGrid.innerHTML =
        '<div class="chamfer-box elevated" style="grid-column: 1 / -1;">' +
        '<span class="mono-code">SIN COINCIDENCIAS</span>' +
        '<h3 class="sub-title" style="margin-top:6px;">No encontramos fotografías con esos criterios</h3>' +
        '<p style="margin:0 0 12px 0; color:var(--mb-text-secondary);">Prueba buscando otro apellido o pulsa «Restablecer» para volver al archivo completo de 72 fotografías.</p>' +
        "</div>";
    } else {
      catalogGrid.innerHTML = items
        .map(function (p) {
          const frameClass = p.isPortraitFrame ? "gourd" : "bevel";
          const licText = getLicenseLabelShort(p.licenseGroup);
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
            escapeHtml(p.categoryLabel) +
            "</span>" +
            '<span class="lic-pill ' +
            escapeHtml(p.licenseGroup) +
            '">' +
            escapeHtml(licText) +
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
            '<span class="mono-code" style="color:var(--mb-text-muted);">' +
            p.origW +
            "×" +
            p.origH +
            " px</span>" +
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

  if (catalogSearch) {
    catalogSearch.addEventListener("input", function () {
      catalogState.query = catalogSearch.value;
      catalogState.limit = 12;
      applyCatalogFilters();
    });
  }

  if (catalogLicenseSelect) {
    catalogLicenseSelect.addEventListener("change", function () {
      catalogState.license = catalogLicenseSelect.value;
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
    catalogState.license = "all";
    catalogState.query = "";
    catalogState.limit = 12;
    if (catalogSearch) catalogSearch.value = "";
    if (catalogLicenseSelect) catalogLicenseSelect.value = "all";
    catalogCatChipBtns.forEach(function (b) {
      b.classList.toggle("active", b.dataset.cat === "all");
    });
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
  }

  applyCatalogFilters();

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
  const lightboxDims = document.getElementById("lightboxDims");
  const lightboxAxis = document.getElementById("lightboxAxis");
  const copyCitationBtn = document.getElementById("copyCitationBtn");
  const lightboxDriveLink = document.getElementById("lightboxDriveLink");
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
    if (lightboxCode) lightboxCode.textContent = photo.id + " · " + photo.categoryLabel;
    if (lightboxTitle) lightboxTitle.textContent = photo.title;
    if (lightboxDesc) {
      lightboxDesc.textContent =
        "Registro perteneciente a la categoría «" +
        photo.categoryLabel +
        "» del Índice Maestro de concienciación sobre Mates Burilados.";
    }
    if (lightboxAuthorLine) {
      lightboxAuthorLine.textContent = photo.author + " • " + photo.institution + " • " + photo.license;
    }
    if (lightboxRegionLine) lightboxRegionLine.textContent = photo.regionMaster;
    if (lightboxDims) lightboxDims.textContent = photo.origW + " × " + photo.origH + " px";
    if (lightboxAxis) lightboxAxis.textContent = photo.brandAxis;
    if (lightboxDriveLink) lightboxDriveLink.href = photo.driveUrl || DATA.resources.driveRootUrl;
    if (lightboxSourceLink) {
      lightboxSourceLink.href = photo.sourceUrl || photo.driveUrl || DATA.resources.sheetUrl;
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
    const pool = filteredPhotos.length ? filteredPhotos : DATA.photos;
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
  if (copyCitationBtn) {
    copyCitationBtn.addEventListener("click", function () {
      if (!activeLightboxPhoto) return;
      const p = activeLightboxPhoto;
      const citation =
        p.author +
        ". [" +
        p.id +
        "] " +
        p.title +
        ". " +
        p.institution +
        " (" +
        p.license +
        "). Región/Maestro: " +
        p.regionMaster +
        ". Fuente: " +
        (p.sourceUrl || p.driveUrl);
      copyTextSafe(citation, "Cita de " + p.id + " copiada al portapapeles");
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
  // 6. Maestros Portadores y Mapa de Territorios (Faja V)
  // =========================================================================
  document.querySelectorAll(".master-filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const q = btn.dataset.query || "";
      catalogState.cat = "all";
      catalogState.license = "all";
      catalogState.query = q;
      catalogState.limit = 24;
      if (catalogSearch) catalogSearch.value = q;
      if (catalogLicenseSelect) catalogLicenseSelect.value = "all";
      catalogCatChipBtns.forEach(function (b) {
        b.classList.toggle("active", b.dataset.cat === "all");
      });
      applyCatalogFilters();
      const bibEl = document.getElementById("biblioteca");
      if (bibEl) bibEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      showToast("Biblioteca filtrada por: " + q);
    });
  });

  const TERRITORIES = {
    junin: {
      subtitle: "TERRITORIO 01 · SIERRA CENTRAL",
      title: "Valle del Mantaro — Cochas Chico y Cochas Grande (Junín)",
      desc: "Epicentro contemporáneo declarado Patrimonio Cultural de la Nación en 2013. Destaca por sus franjas narrativas diminutas, sombreado con ramas de quinual, técnica de fondo negro con ceniza de ichu y policromía Primavera.",
      technique: "Pirograbado al quinual, Fondo Negro de Ichu y Estilo Primavera",
      motifs: "Calendario agrícola, festividades de Santiago, pastoreo y memoria histórica",
      count: "54 fotografías documentales y 18 videos en el archivo",
      btnLabel: "Explorar 54 registros de Junín en Biblioteca",
      action: function () {
        catalogState.cat = "all";
        catalogState.license = "all";
        catalogState.query = "Junín";
        catalogState.limit = 24;
        if (catalogSearch) catalogSearch.value = "Junín";
        catalogCatChipBtns.forEach(function (b) {
          b.classList.toggle("active", b.dataset.cat === "all");
        });
        applyCatalogFilters();
        document.getElementById("biblioteca").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    lambayeque: {
      subtitle: "TERRITORIO 02 · COSTA NORTE ANCESTRAL",
      title: "Mórrope — Tradición Muchik y Lagenaria (Lambayeque)",
      desc: "En la costa norte pervive el vínculo milenario entre el cultivo de la calabaza y el grabado inspirado en iconografía Mochica y Lambayeque, documentado académicamente por la Universidad Señor de Sipán y CITE Sipán.",
      technique: "Incisión de trazo ancho, contraste botánico y uso ritual/utilitario",
      motifs: "Deidades costeñas, olas marinas, fauna mochica y escenas rurales",
      count: "Documental VID-15 (Cátedra Sipán) + Manual CITE Sipán PDF-03",
      btnLabel: "Ver documental de Mórrope y archivos regionales",
      action: function () {
        selectAvTab("videos");
        selectVideoGroup("regiones");
        document.getElementById("audiovisual").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    piura: {
      subtitle: "TERRITORIO 03 · COSTA EXTREMO NORTE",
      title: "Catacaos — Chicha y Burilado Utilizado (Piura)",
      desc: "Las calabazas talladas acompañan la vida cotidiana norteña convertidas en potos, cojuditos y vasijas para servir chicha de jora, manteniendo viva la enseñanza de maestros como Juan Ramos.",
      technique: "Grabado utilitario de incisión limpia sobre calabaza madura",
      motifs: "Motivos geométricos norteños, fauna costera y costumbres campesinas",
      count: "Reportaje VID-16 (Enlace Nacional · Maestro Juan Ramos)",
      btnLabel: "Ver reportaje de Catacaos en Videoteca",
      action: function () {
        selectAvTab("videos");
        selectVideoGroup("regiones");
        document.getElementById("audiovisual").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    lima: {
      subtitle: "TERRITORIO 04 · FERIAS NACIONALES Y ARCHIVOS GLOBALES",
      title: "Lima y Museos del Mundo — Custodia Patrimonial",
      desc: "Desde Ruraq Maki del Ministerio de Cultura y el Museo Central (MUCEN) hasta The Met (Nueva York), De Young Museum (San Francisco), LACMA y Universidad de Bonn, los mates burilados peruanos dialogan con audiencias globales.",
      technique: "Piezas prehispánicas incisas (Huaca Prieta/Costa) y obras maestras contemporáneas",
      motifs: "Iconografía prehispánica, cronistas modernos y piezas de exhibición 3D",
      count: "11 fotografías museográficas, 14 modelos 3D y 13 exposiciones",
      btnLabel: "Explorar Museos y Patrimonio (11) en Biblioteca",
      action: function () {
        catalogState.cat = "04";
        catalogState.license = "all";
        catalogState.query = "";
        catalogState.limit = 12;
        if (catalogSearch) catalogSearch.value = "";
        catalogCatChipBtns.forEach(function (b) {
          b.classList.toggle("active", b.dataset.cat === "04");
        });
        applyCatalogFilters();
        document.getElementById("biblioteca").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    }
  };

  let activeTerritory = "junin";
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

  selectTerritory("junin");

  // =========================================================================
  // 7. Hub Audiovisual, 3D y Exposiciones/PDFs (Faja VI — 57 Recursos)
  // =========================================================================
  const avTabBtns = Array.prototype.slice.call(document.querySelectorAll("#avTabs [data-av-tab]"));
  const avSubfilters = document.getElementById("avSubfilters");
  const avSubBtns = Array.prototype.slice.call(document.querySelectorAll("#avSubfilters [data-vgroup]"));
  const avStatsLabel = document.getElementById("avStatsLabel");
  const avGrid = document.getElementById("avGrid");

  let activeAvTab = "videos";
  let activeVideoGroup = "all";

  function renderAudiovisualGrid() {
    if (!avGrid) return;

    if (activeAvTab === "videos") {
      if (avSubfilters) avSubfilters.style.display = "flex";
      const items = DATA.videos.filter(function (v) {
        return activeVideoGroup === "all" || v.categoryGroup === activeVideoGroup;
      });
      if (avStatsLabel) {
        avStatsLabel.textContent = "Mostrando " + items.length + " de " + DATA.videos.length + " videos curados en YouTube";
      }
      avGrid.innerHTML = items
        .map(function (v) {
          return (
            '<article class="chamfer-shadow">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(v.id) +
            " · " +
            escapeHtml(v.category) +
            "</span>" +
            '<svg width="20" height="20" style="color:var(--mb-accent); flex-shrink:0;" aria-hidden="true"><use href="#ico-video" /></svg>' +
            "</div>" +
            '<h3 class="sub-title" style="margin:0; font-size:1.3rem;">' +
            escapeHtml(v.title) +
            "</h3>" +
            '<p style="font-size:13.5px; color:var(--mb-text-secondary); margin:0;">' +
            escapeHtml(v.description) +
            "</p>" +
            '<div style="font-size:12.5px; padding:10px 12px; background:var(--mb-bg-folio); clip-path:var(--mb-cut-btn); color:var(--mb-text-secondary);">' +
            "<strong>Fuente:</strong> " +
            escapeHtml(v.author) +
            "<br><strong>Territorio / Portador:</strong> " +
            escapeHtml(v.territory) +
            "<br><strong>Valor de campaña:</strong> " +
            escapeHtml(v.campaignUse) +
            "</div>" +
            '<div class="av-card-footer">' +
            '<a href="' +
            escapeHtml(v.url) +
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-bisel mb-btn-sm">Ver en YouTube ↗</a>' +
            '<button type="button" class="mb-btn-surco mb-btn-sm copy-av-btn" data-cite="' +
            escapeHtml(v.author + ". «" + v.title + "» [" + v.id + "]. YouTube: " + v.url) +
            '">Copiar cita</button>' +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    } else if (activeAvTab === "models3d") {
      if (avSubfilters) avSubfilters.style.display = "none";
      if (avStatsLabel) {
        avStatsLabel.textContent = "Mostrando " + DATA.models3d.length + " modelos 3D interactivos en Sketchfab";
      }
      avGrid.innerHTML = DATA.models3d
        .map(function (m) {
          return (
            '<article class="chamfer-shadow">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(m.id) +
            " · " +
            escapeHtml(m.type) +
            "</span>" +
            '<svg width="20" height="20" style="color:var(--mb-status-info); flex-shrink:0;" aria-hidden="true"><use href="#ico-3d" /></svg>' +
            "</div>" +
            '<h3 class="sub-title" style="margin:0; font-size:1.3rem;">' +
            escapeHtml(m.title) +
            "</h3>" +
            '<p style="font-size:13.5px; color:var(--mb-text-secondary); margin:0;">' +
            escapeHtml(m.description) +
            "</p>" +
            '<div style="font-size:12.5px; color:var(--mb-text-muted);">' +
            "<strong>Institución:</strong> " +
            escapeHtml(m.author) +
            " • " +
            escapeHtml(m.platform) +
            "</div>" +
            '<div class="av-card-footer">' +
            '<a href="' +
            escapeHtml(m.url) +
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-bisel mb-btn-sm">Explorar 3D en Sketchfab ↗</a>' +
            '<button type="button" class="mb-btn-surco mb-btn-sm copy-av-btn" data-cite="' +
            escapeHtml(m.author + ". [" + m.id + "] " + m.title + ". Sketchfab: " + m.url) +
            '">Copiar ficha</button>' +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    } else {
      if (avSubfilters) avSubfilters.style.display = "none";
      const totalExpPdf = DATA.exhibitions.length + DATA.pdfs.length;
      if (avStatsLabel) {
        avStatsLabel.textContent =
          "Mostrando " +
          totalExpPdf +
          " recursos: " +
          DATA.exhibitions.length +
          " exposiciones/directorios oficiales y " +
          DATA.pdfs.length +
          " publicaciones PDF";
      }
      const pdfCards = DATA.pdfs
        .map(function (pdf) {
          return (
            '<article class="chamfer-shadow">' +
            '<div class="chamfer-box elevated av-card">' +
            '<div class="av-card-header">' +
            '<span class="mono-code">' +
            escapeHtml(pdf.id) +
            " · PUBLICACIÓN PDF (" +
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
            escapeHtml(pdf.url) +
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-bisel mb-btn-sm">Fuente Oficial PDF ↗</a>' +
            '<a href="' +
            escapeHtml(pdf.driveUrl) +
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-surco mb-btn-sm">Respaldo Drive ↗</a>' +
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
            '" target="_blank" rel="noopener noreferrer" class="mb-btn-bisel mb-btn-sm">Abrir recurso ↗</a>' +
            '<button type="button" class="mb-btn-surco mb-btn-sm copy-av-btn" data-cite="' +
            escapeHtml(ex.author + ". [" + ex.id + "] " + ex.title + ". " + ex.platform + ": " + ex.url) +
            '">Copiar cita</button>' +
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
      const cbtn = ev.target.closest(".copy-av-btn");
      if (cbtn) {
        copyTextSafe(cbtn.dataset.cite, "Referencia bibliográfica copiada");
      }
    });
  }

  renderAudiovisualGrid();

  // =========================================================================
  // 8. Quiz de Concienciación (5 Preguntas) y Kit de Mensajes (Faja VII)
  // =========================================================================
  const QUIZ_QUESTIONS = [
    {
      q: "¿Cuál es la especie botánica de la calabaza curada que da vida a los mates burilados peruanos?",
      options: [
        "Lagenaria siceraria (calabaza leñosa secada al sol)",
        "Cucurbita maxima (zapallo macre tierno)",
        "Cerámica esmaltada al horno industrial"
      ],
      correct: 0,
      explain: "Correcto: los mates se burilan en frutos maduros y curados de Lagenaria siceraria, resistentes durante siglos."
    },
    {
      q: "¿Qué sitio arqueológico de La Libertad alberga las calabazas decoradas más antiguas halladas en los Andes (~2000–1700 a.n.e.)?",
      options: [
        "Chan Chan",
        "Huaca Prieta (valle de Chicama)",
        "Caral-Supe"
      ],
      correct: 1,
      explain: "Exacto: las excavaciones de Junius Bird en Huaca Prieta evidencian calabazas grabadas anteriores a la cerámica."
    },
    {
      q: "¿Qué insumo natural oscurece tradicionalmente los fondos en la técnica del Valle del Mantaro?",
      options: [
        "Pintura acrílica sintética",
        "Barniz marino con tinta china",
        "Ceniza y hollín de ichu frotados con aceite"
      ],
      correct: 2,
      explain: "Correcto: en el estilo «Fondo Negro de Ichu», el hollín de paja andina e aceite contrastan con el blanco del surco limpio."
    },
    {
      q: "¿En qué orden tradicional se leen las escenas narrativas de un mate burilado?",
      options: [
        "En bandas o fajas circulares desde la base hacia la tapa",
        "En cuadrícula cartesiana de izquierda a derecha",
        "En un solo plano frontal sin reverso"
      ],
      correct: 0,
      explain: "Así es: la calabaza funciona como crónica tridimensional que se gira en 360° ascendentes hasta coronar la tapa."
    },
    {
      q: "¿Qué práctica fortalece directamente la concienciación y sostenibilidad de maestras y maestros buriladores?",
      options: [
        "Ocultar el taller para vender piezas genéricas",
        "Citar nombre del artesano/taller, distinguir el buril manual del láser y pagar un precio justo",
        "Regatear el valor igualándolo al plástico industrial"
      ],
      correct: 1,
      explain: "¡Exacto! Reconocer autoría, origen comunitario (Cochas, Mórrope, Huanta) y tiempo real de oficio protege este patrimonio vivo."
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
          "Obtuviste " + quizScore + " de " + QUIZ_QUESTIONS.length + " aciertos sobre el patrimonio del mate burilado.";
      }
      quizOptions.innerHTML = "";
      if (quizFeedback) {
        quizFeedback.innerHTML =
          '<div style="padding:14px; background:var(--mb-bg-folio); clip-path:var(--mb-cut-btn);">' +
          "<strong>Gracias por sumarte a la concienciación cultural.</strong> Ahora puedes compartir cualquier ficha de la biblioteca citando al maestro portador y fotógrafo." +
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

  renderQuizStep();

  // Botones de copiar mensajes de campaña
  document.querySelectorAll(".copy-msg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyTextSafe(btn.dataset.msg || "", "Mensaje de campaña copiado al portapapeles");
    });
  });
})();
