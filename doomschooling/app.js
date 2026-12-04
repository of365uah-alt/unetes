/**
 * doomschooling/app.js
 * Reproductor vertical tipo Reels para estudiar asignaturas (UAH).
 * 100% estático (solo lectura): carga videos.json o window.DATOS_DOOMSCHOOLING.
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    SAVED: "doomschooling-saved-v1",
    STUDIED: "doomschooling-studied-v1",
    SPEED: "doomschooling-speed-v1",
    AUTONEXT: "doomschooling-autonext-v1",
    FIT: "doomschooling-fit-v1",
  };

  const SPEED_STEPS = [1, 1.25, 1.5, 2, 0.75];

  const SUBJECT_PALETTE = [
    { accent: "#6366f1", soft: "rgba(99, 102, 241, 0.24)", border: "rgba(129, 140, 248, 0.55)", ambient: "rgba(99, 102, 241, 0.24)" },
    { accent: "#06b6d4", soft: "rgba(6, 182, 212, 0.22)", border: "rgba(34, 211, 238, 0.52)", ambient: "rgba(6, 182, 212, 0.22)" },
    { accent: "#10b981", soft: "rgba(16, 185, 129, 0.22)", border: "rgba(52, 211, 153, 0.52)", ambient: "rgba(16, 185, 129, 0.22)" },
    { accent: "#f59e0b", soft: "rgba(245, 158, 11, 0.22)", border: "rgba(251, 191, 36, 0.52)", ambient: "rgba(245, 158, 11, 0.2)" },
    { accent: "#ec4899", soft: "rgba(236, 72, 153, 0.22)", border: "rgba(244, 114, 182, 0.52)", ambient: "rgba(236, 72, 153, 0.22)" },
    { accent: "#8b5cf6", soft: "rgba(139, 92, 246, 0.24)", border: "rgba(167, 139, 250, 0.55)", ambient: "rgba(139, 92, 246, 0.24)" },
    { accent: "#3b82f6", soft: "rgba(59, 130, 246, 0.24)", border: "rgba(96, 165, 250, 0.55)", ambient: "rgba(59, 130, 246, 0.24)" },
    { accent: "#f43f5e", soft: "rgba(244, 63, 94, 0.22)", border: "rgba(251, 113, 133, 0.52)", ambient: "rgba(244, 63, 94, 0.2)" },
  ];

  const state = {
    subjects: [],
    allVideos: [],
    queue: [],
    mode: "random", // 'random' | 'unwatched' | 'saved' | 'subject'
    selectedSubjectId: null,
    subjectSearch: "",
    activeIndex: 0,
    muted: false,
    autoplayMutedFallback: false,
    playbackRate: 1,
    autoNext: false,
    fitContain: false,
    savedIds: new Set(),
    studiedIds: new Set(),
  };

  let slideObserver = null;
  let toastTimer = null;
  let wheelLockUntil = 0;

  const dom = {
    ambientBackdrop: document.getElementById("ambient-backdrop"),
    desktopModeList: document.getElementById("desktop-mode-list"),
    desktopSubjectsList: document.getElementById("desktop-subjects-list"),
    subjectSearchInput: document.getElementById("subject-search-input"),
    subjectsCountLabel: document.getElementById("subjects-count-label"),
    countAll: document.getElementById("count-all"),
    countUnwatched: document.getElementById("count-unwatched"),
    countSaved: document.getElementById("count-saved"),
    studyProgressValue: document.getElementById("study-progress-value"),
    studyProgressFill: document.getElementById("study-progress-fill"),

    stageStatusDot: document.getElementById("stage-status-dot"),
    stageModeTitle: document.getElementById("stage-mode-title"),
    stageCounter: document.getElementById("stage-counter"),
    desktopShuffleBtn: document.getElementById("desktop-shuffle-btn"),
    desktopAutonextBtn: document.getElementById("desktop-autonext-btn"),
    desktopAutonextLabel: document.getElementById("desktop-autonext-label"),
    desktopQueueBtn: document.getElementById("desktop-queue-btn"),
    desktopNavArrows: document.getElementById("desktop-nav-arrows"),
    btnPrevReel: document.getElementById("btn-prev-reel"),
    btnNextReel: document.getElementById("btn-next-reel"),

    mobileSheetTrigger: document.getElementById("mobile-sheet-trigger"),
    mobileTriggerDot: document.getElementById("mobile-trigger-dot"),
    mobileTriggerText: document.getElementById("mobile-trigger-text"),
    mobileShuffleBtn: document.getElementById("mobile-shuffle-btn"),
    mobileChipsStrip: document.getElementById("mobile-chips-strip"),

    reelsFeed: document.getElementById("reels-feed"),
    emptyStage: document.getElementById("empty-stage"),
    emptyStageTitle: document.getElementById("empty-stage-title"),
    emptyStageDesc: document.getElementById("empty-stage-desc"),
    emptyActionReset: document.getElementById("empty-action-reset"),

    queueBackdrop: document.getElementById("queue-backdrop"),
    queueDrawer: document.getElementById("queue-drawer"),
    queueSubtitle: document.getElementById("queue-subtitle"),
    queueList: document.getElementById("queue-list"),
    closeQueueBtn: document.getElementById("close-queue-btn"),

    sheetBackdrop: document.getElementById("sheet-backdrop"),
    mobileSheet: document.getElementById("mobile-subject-sheet"),
    mobileSheetBody: document.getElementById("mobile-sheet-body"),
    closeSheetBtn: document.getElementById("close-sheet-btn"),

    toast: document.getElementById("toast"),
  };

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */

  function normalizarTexto(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function hashTexto(texto) {
    let h = 2166136261;
    for (let i = 0; i < texto.length; i += 1) {
      h ^= texto.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function getSubjectPalette(subjectNameOrId) {
    const idx = hashTexto(normalizarTexto(subjectNameOrId)) % SUBJECT_PALETTE.length;
    return SUBJECT_PALETTE[idx];
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function encodePathSegments(relPath) {
    if (/^(blob:|https?:|data:)/i.test(relPath)) return relPath;
    return String(relPath)
      .split("/")
      .map(function (seg) {
        return encodeURIComponent(seg);
      })
      .join("/");
  }

  function createSvg(markup) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = markup;
    return svg;
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      dom.toast.hidden = true;
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Persistencia en localStorage
     ------------------------------------------------------------------------ */

  function loadPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED) || "[]");
      if (Array.isArray(saved)) state.savedIds = new Set(saved);

      const studied = JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDIED) || "[]");
      if (Array.isArray(studied)) state.studiedIds = new Set(studied);

      const speed = parseFloat(localStorage.getItem(STORAGE_KEYS.SPEED) || "1");
      if (SPEED_STEPS.includes(speed)) state.playbackRate = speed;

      state.autoNext = localStorage.getItem(STORAGE_KEYS.AUTONEXT) === "true";
      state.fitContain = localStorage.getItem(STORAGE_KEYS.FIT) === "true";
    } catch (e) {
      /* Ignorar restricciones de almacenamiento */
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(Array.from(state.savedIds)));
      localStorage.setItem(STORAGE_KEYS.STUDIED, JSON.stringify(Array.from(state.studiedIds)));
      localStorage.setItem(STORAGE_KEYS.SPEED, String(state.playbackRate));
      localStorage.setItem(STORAGE_KEYS.AUTONEXT, String(state.autoNext));
      localStorage.setItem(STORAGE_KEYS.FIT, String(state.fitContain));
    } catch (e) {
      /* Ignorar */
    }
  }

  /* ------------------------------------------------------------------------
     Carga del catálogo estático (videos.json -> window.DATOS_DOOMSCHOOLING)
     ------------------------------------------------------------------------ */

  async function fetchCatalog() {
    if (window.location.protocol !== "file:") {
      try {
        const jsonRes = await fetch("videos.json", { cache: "no-store" });
        if (jsonRes.ok) {
          const data = await jsonRes.json();
          if (data && Array.isArray(data.videos)) {
            applyCatalogData(data);
            return;
          }
        }
      } catch (e) {
        /* Fallback a datos embebidos */
      }
    }

    const embedded = window.DATOS_DOOMSCHOOLING || { asignaturas: [], videos: [] };
    applyCatalogData(embedded);
  }

  function applyCatalogData(raw) {
    const rawSubjects = Array.isArray(raw.asignaturas) ? raw.asignaturas : [];
    const rawVideos = Array.isArray(raw.videos) ? raw.videos : [];

    const subjectMap = new Map();
    rawSubjects.forEach(function (sub) {
      subjectMap.set(sub.id, {
        id: sub.id,
        nombre: sub.nombre || sub.id,
        carpeta: sub.carpeta || sub.id,
        totalVideos: 0,
      });
    });

    rawVideos.forEach(function (vid) {
      if (!subjectMap.has(vid.asignaturaId)) {
        subjectMap.set(vid.asignaturaId, {
          id: vid.asignaturaId,
          nombre: vid.asignaturaNombre || vid.asignaturaId,
          carpeta: vid.asignaturaId,
          totalVideos: 0,
        });
      }
      subjectMap.get(vid.asignaturaId).totalVideos += 1;
    });

    state.subjects = Array.from(subjectMap.values()).sort(function (a, b) {
      return a.nombre.localeCompare(b.nombre, "es");
    });
    state.allVideos = rawVideos;
  }

  /* ------------------------------------------------------------------------
     Mezcla inteligente (evita repetir asignatura seguida cuando hay variedad)
     ------------------------------------------------------------------------ */

  function smartShuffle(videos) {
    const arr = videos.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }

    // Pequeña pasada para separar vídeos consecutivos de la misma asignatura si es posible
    for (let i = 1; i < arr.length - 1; i += 1) {
      if (arr[i].asignaturaId === arr[i - 1].asignaturaId) {
        for (let k = i + 1; k < arr.length; k += 1) {
          if (arr[k].asignaturaId !== arr[i - 1].asignaturaId) {
            const tmp = arr[i];
            arr[i] = arr[k];
            arr[k] = tmp;
            break;
          }
        }
      }
    }
    return arr;
  }

  function buildQueue(options) {
    const opts = options || {};
    let filtered = [];

    if (state.mode === "random") {
      filtered = smartShuffle(state.allVideos);
    } else if (state.mode === "saved") {
      filtered = state.allVideos.filter(function (v) {
        return state.savedIds.has(v.id);
      });
      if (opts.shuffle) filtered = smartShuffle(filtered);
    } else if (state.mode === "unwatched") {
      filtered = state.allVideos.filter(function (v) {
        return !state.studiedIds.has(v.id);
      });
      filtered = smartShuffle(filtered);
    } else if (state.mode === "subject" && state.selectedSubjectId) {
      filtered = state.allVideos.filter(function (v) {
        return v.asignaturaId === state.selectedSubjectId;
      });
      if (opts.shuffle) filtered = smartShuffle(filtered);
    }

    state.queue = filtered;
    state.activeIndex = 0;

    if (opts.focusVideoId) {
      const targetIdx = state.queue.findIndex(function (v) {
        return v.id === opts.focusVideoId;
      });
      if (targetIdx > 0) {
        const picked = state.queue.splice(targetIdx, 1)[0];
        state.queue.unshift(picked);
      }
    }

    updateUrlParams();
    renderNavigation();
    renderFeed();
    renderQueueDrawer();
  }

  function updateUrlParams() {
    if (window.location.protocol === "file:") return;
    try {
      const url = new URL(window.location.href);
      if (state.mode === "subject" && state.selectedSubjectId) {
        url.searchParams.set("asignatura", state.selectedSubjectId);
      } else {
        url.searchParams.delete("asignatura");
      }
      window.history.replaceState({}, "", url.toString());
    } catch (e) {
      /* Ignorar */
    }
  }

  /* ------------------------------------------------------------------------
     Renderizado de navegación (Sidebar escritorio + Chips/Sheet móvil)
     ------------------------------------------------------------------------ */

  function getActiveModeMeta() {
    if (state.mode === "random") {
      return { label: "Modo Aleatorio", shortLabel: "Aleatorio", color: "#6366f1" };
    }
    if (state.mode === "unwatched") {
      return { label: "Pendientes de repasar", shortLabel: "Pendientes", color: "#38bdf8" };
    }
    if (state.mode === "saved") {
      return { label: "Guardados", shortLabel: "Guardados", color: "#f59e0b" };
    }
    const sub = state.subjects.find(function (s) {
      return s.id === state.selectedSubjectId;
    });
    const name = sub ? sub.nombre : "Asignatura";
    return {
      label: name,
      shortLabel: name,
      color: getSubjectPalette(name).accent,
    };
  }

  function renderNavigation() {
    const total = state.allVideos.length;
    const savedCount = state.allVideos.filter(function (v) {
      return state.savedIds.has(v.id);
    }).length;
    const studiedCount = state.allVideos.filter(function (v) {
      return state.studiedIds.has(v.id);
    }).length;
    const unwatchedCount = Math.max(0, total - studiedCount);

    dom.countAll.textContent = String(total);
    dom.countSaved.textContent = String(savedCount);
    dom.countUnwatched.textContent = String(unwatchedCount);
    dom.subjectsCountLabel.textContent = String(state.subjects.length);

    dom.studyProgressValue.textContent = studiedCount + " / " + total;
    const pct = total > 0 ? Math.round((studiedCount / total) * 100) : 0;
    dom.studyProgressFill.style.width = pct + "%";

    // Estado activo en botones de modo escritorio
    dom.desktopModeList.querySelectorAll(".nav-item").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.mode === state.mode);
    });

    // Lista de asignaturas en escritorio
    const q = normalizarTexto(state.subjectSearch);
    const filteredSubjects = state.subjects.filter(function (sub) {
      return !q || normalizarTexto(sub.nombre).includes(q);
    });

    dom.desktopSubjectsList.innerHTML = "";
    if (filteredSubjects.length === 0) {
      const note = document.createElement("p");
      note.className = "subjects-empty-note";
      note.textContent = q ? "Sin asignaturas con ese nombre" : "Crea carpetas en videos/";
      dom.desktopSubjectsList.appendChild(note);
    } else {
      filteredSubjects.forEach(function (sub) {
        const pal = getSubjectPalette(sub.nombre);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "nav-item" +
          (state.mode === "subject" && state.selectedSubjectId === sub.id ? " is-active" : "");
        btn.style.setProperty("--item-accent", pal.accent);
        btn.style.setProperty("--item-accent-soft", pal.soft);

        const left = document.createElement("span");
        left.className = "nav-item-left";

        const dot = document.createElement("span");
        dot.className = "subject-dot";

        const label = document.createElement("span");
        label.className = "nav-item-text";
        label.textContent = sub.nombre;

        left.appendChild(dot);
        left.appendChild(label);

        const badge = document.createElement("span");
        badge.className = "nav-badge";
        badge.textContent = String(sub.totalVideos);

        btn.appendChild(left);
        btn.appendChild(badge);
        btn.addEventListener("click", function () {
          selectSubject(sub.id);
        });
        dom.desktopSubjectsList.appendChild(btn);
      });
    }

    // Cabecera de escenario y móvil
    const meta = getActiveModeMeta();
    dom.stageModeTitle.textContent = meta.label;
    dom.stageStatusDot.style.backgroundColor = meta.color;
    dom.mobileTriggerText.textContent = meta.shortLabel;
    dom.mobileTriggerDot.style.backgroundColor = meta.color;

    dom.desktopAutonextBtn.setAttribute("aria-pressed", String(state.autoNext));
    dom.desktopAutonextLabel.textContent = state.autoNext ? "Auto-sig." : "Bucle";

    renderMobileChips();
    renderMobileSheet();
    updateStageCounter();
  }

  function renderMobileChips() {
    dom.mobileChipsStrip.innerHTML = "";

    const items = [
      { type: "mode", id: "random", label: "Aleatorio", color: "#6366f1" },
      { type: "mode", id: "saved", label: "Guardados", color: "#f59e0b" },
    ].concat(
      state.subjects.map(function (sub) {
        return {
          type: "subject",
          id: sub.id,
          label: sub.nombre,
          color: getSubjectPalette(sub.nombre).accent,
        };
      })
    );

    items.forEach(function (item) {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive =
        item.type === "mode"
          ? state.mode === item.id
          : state.mode === "subject" && state.selectedSubjectId === item.id;
      btn.className = "mobile-chip" + (isActive ? " is-active" : "");
      btn.style.setProperty("--chip-accent", item.color);

      const dot = document.createElement("span");
      dot.className = "mobile-chip-dot";

      const txt = document.createElement("span");
      txt.textContent = item.label;

      btn.appendChild(dot);
      btn.appendChild(txt);
      btn.addEventListener("click", function () {
        if (item.type === "mode") {
          selectMode(item.id);
        } else {
          selectSubject(item.id);
        }
      });

      dom.mobileChipsStrip.appendChild(btn);
    });
  }

  function renderMobileSheet() {
    dom.mobileSheetBody.innerHTML = "";

    const modes = [
      { id: "random", label: "Aleatorio (Todas las asignaturas)", count: state.allVideos.length, color: "#6366f1" },
      {
        id: "unwatched",
        label: "Pendientes de repasar",
        count: state.allVideos.filter(function (v) { return !state.studiedIds.has(v.id); }).length,
        color: "#38bdf8",
      },
      {
        id: "saved",
        label: "Guardados para repasar",
        count: state.allVideos.filter(function (v) { return state.savedIds.has(v.id); }).length,
        color: "#f59e0b",
      },
    ];

    modes.forEach(function (m) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-item" + (state.mode === m.id ? " is-active" : "");
      btn.style.setProperty("--item-accent", m.color);
      btn.innerHTML =
        '<span class="nav-item-left"><span class="subject-dot"></span><span class="nav-item-text"></span></span><span class="nav-badge"></span>';
      btn.querySelector(".nav-item-text").textContent = m.label;
      btn.querySelector(".nav-badge").textContent = String(m.count);
      btn.addEventListener("click", function () {
        closeMobileSheet();
        selectMode(m.id);
      });
      dom.mobileSheetBody.appendChild(btn);
    });

    const divider = document.createElement("span");
    divider.className = "sidebar-label";
    divider.style.marginTop = "0.65rem";
    divider.style.marginBottom = "0.2rem";
    divider.textContent = "Asignaturas";
    dom.mobileSheetBody.appendChild(divider);

    state.subjects.forEach(function (sub) {
      const pal = getSubjectPalette(sub.nombre);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "nav-item" +
        (state.mode === "subject" && state.selectedSubjectId === sub.id ? " is-active" : "");
      btn.style.setProperty("--item-accent", pal.accent);
      btn.style.setProperty("--item-accent-soft", pal.soft);
      btn.innerHTML =
        '<span class="nav-item-left"><span class="subject-dot"></span><span class="nav-item-text"></span></span><span class="nav-badge"></span>';
      btn.querySelector(".nav-item-text").textContent = sub.nombre;
      btn.querySelector(".nav-badge").textContent = String(sub.totalVideos);
      btn.addEventListener("click", function () {
        closeMobileSheet();
        selectSubject(sub.id);
      });
      dom.mobileSheetBody.appendChild(btn);
    });
  }

  function updateStageCounter() {
    const total = state.queue.length;
    const current = total > 0 ? state.activeIndex + 1 : 0;
    dom.stageCounter.textContent = current + " / " + total;
    dom.btnPrevReel.disabled = state.activeIndex <= 0;
    dom.btnNextReel.disabled = state.activeIndex >= total - 1;
    dom.desktopNavArrows.hidden = total <= 1;
  }

  /* ------------------------------------------------------------------------
     Renderizado del feed vertical de Reels
     ------------------------------------------------------------------------ */

  function renderFeed() {
    if (slideObserver) {
      slideObserver.disconnect();
      slideObserver = null;
    }

    dom.reelsFeed.innerHTML = "";
    dom.reelsFeed.scrollTop = 0;

    if (state.queue.length === 0) {
      dom.reelsFeed.hidden = true;
      dom.emptyStage.hidden = false;
      dom.desktopNavArrows.hidden = true;

      if (state.allVideos.length === 0) {
        dom.emptyStageTitle.textContent = "Tu feed de Doomschooling está listo";
        dom.emptyStageDesc.innerHTML =
          "Copia tus vídeos verticales <code>.mp4</code> en <code>doomschooling/videos/&lt;Asignatura&gt;/</code> y ejecuta <code>python actualizar_apuntes.py</code> para publicarlos.";
        dom.emptyActionReset.hidden = true;
      } else if (state.mode === "saved") {
        dom.emptyStageTitle.textContent = "No tienes vídeos guardados";
        dom.emptyStageDesc.textContent =
          "Pulsa el icono de marcador (o haz doble toque sobre un vídeo) para guardarlo aquí y repasarlo antes del examen.";
        dom.emptyActionReset.hidden = false;
      } else if (state.mode === "unwatched") {
        dom.emptyStageTitle.textContent = "¡Todo repasado!";
        dom.emptyStageDesc.textContent =
          "Has completado todos los vídeos disponibles. Puedes volver al modo aleatorio para dar otra vuelta.";
        dom.emptyActionReset.hidden = false;
      } else {
        const meta = getActiveModeMeta();
        dom.emptyStageTitle.textContent = "Sin vídeos en " + meta.label;
        dom.emptyStageDesc.innerHTML =
          "Todavía no hay archivos <code>.mp4</code> en esta asignatura. Añádelos en su carpeta o vuelve al modo aleatorio.";
        dom.emptyActionReset.hidden = false;
      }
      return;
    }

    dom.emptyStage.hidden = true;
    dom.reelsFeed.hidden = false;

    const fragment = document.createDocumentFragment();
    state.queue.forEach(function (videoItem, index) {
      fragment.appendChild(createReelSlide(videoItem, index));
    });
    dom.reelsFeed.appendChild(fragment);

    setupIntersectionObserver();
    activateSlide(0);
  }

  function createReelSlide(item, index) {
    const pal = getSubjectPalette(item.asignaturaNombre);
    const isSaved = state.savedIds.has(item.id);
    const isStudied = state.studiedIds.has(item.id);

    const slide = document.createElement("article");
    slide.className = "reel-slide";
    slide.dataset.index = String(index);
    slide.dataset.videoId = item.id;

    const unit = document.createElement("div");
    unit.className = "reel-unit";

    const card = document.createElement("div");
    card.className = "reel-card" + (state.fitContain ? " is-contain" : "");
    card.style.setProperty("--subject-accent", pal.accent);
    card.style.setProperty("--subject-pill-bg", pal.soft);
    card.style.setProperty("--subject-border", pal.border);

    // Vídeo MP4 vertical
    const video = document.createElement("video");
    video.className = "reel-video";
    video.src = encodePathSegments(item.ruta);
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.preload = index <= 1 ? "auto" : "none";
    video.loop = !state.autoNext;
    video.muted = state.muted;
    video.playbackRate = state.playbackRate;

    // Gradientes de contraste
    const scrimTop = document.createElement("div");
    scrimTop.className = "reel-scrim-top";
    const scrimBottom = document.createElement("div");
    scrimBottom.className = "reel-scrim-bottom";

    // Spinner de buffering
    const loader = document.createElement("div");
    loader.className = "reel-loader";
    loader.innerHTML = '<div class="reel-spinner"></div>';

    // Banner de des-silenciar (cuando autoplay lo obliga el navegador)
    const unmuteBanner = document.createElement("button");
    unmuteBanner.type = "button";
    unmuteBanner.className = "unmute-banner";
    unmuteBanner.hidden = true;
    unmuteBanner.appendChild(
      createSvg(
        '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'
      )
    );
    const unmuteTxt = document.createElement("span");
    unmuteTxt.textContent = "Toca para activar sonido";
    unmuteBanner.appendChild(unmuteTxt);
    unmuteBanner.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setMuted(false);
    });

    // Indicador central (Play / Pause / Bookmark)
    const centerIndicator = document.createElement("div");
    centerIndicator.className = "reel-center-indicator";
    centerIndicator.setAttribute("aria-hidden", "true");

    // Información inferior sobre el vídeo
    const overlay = document.createElement("div");
    overlay.className = "reel-overlay-info";

    const topTags = document.createElement("div");
    topTags.className = "reel-top-tags";

    const subjectPill = document.createElement("button");
    subjectPill.type = "button";
    subjectPill.className = "reel-subject-pill";
    subjectPill.title = "Ver todos los vídeos de " + item.asignaturaNombre;
    subjectPill.innerHTML = '<span class="reel-subject-pill-dot"></span><span></span>';
    subjectPill.querySelector("span:last-child").textContent = item.asignaturaNombre;
    subjectPill.addEventListener("click", function (ev) {
      ev.stopPropagation();
      selectSubject(item.asignaturaId);
    });
    topTags.appendChild(subjectPill);

    const studiedBadge = document.createElement("span");
    studiedBadge.className = "reel-studied-pill";
    studiedBadge.hidden = !isStudied;
    studiedBadge.appendChild(createSvg('<polyline points="20 6 9 17 4 12"/>'));
    const studiedText = document.createElement("span");
    studiedText.textContent = "Repasado";
    studiedBadge.appendChild(studiedText);
    topTags.appendChild(studiedBadge);

    const title = document.createElement("h2");
    title.className = "reel-title";
    title.textContent = item.titulo;

    const metaLine = document.createElement("div");
    metaLine.className = "reel-meta-line";
    const timeLabel = document.createElement("span");
    timeLabel.className = "reel-time-label";
    timeLabel.textContent = "0:00 / --:--";
    const idxLabel = document.createElement("span");
    idxLabel.textContent = "· Reel " + (index + 1) + " de " + state.queue.length;
    metaLine.appendChild(timeLabel);
    metaLine.appendChild(idxLabel);

    overlay.appendChild(topTags);
    overlay.appendChild(title);
    overlay.appendChild(metaLine);

    // Barra de progreso interactiva (scrubber)
    const scrubber = document.createElement("div");
    scrubber.className = "reel-scrubber";
    scrubber.setAttribute("role", "slider");
    scrubber.setAttribute("aria-label", "Progreso del vídeo");
    const scrubberTrack = document.createElement("div");
    scrubberTrack.className = "reel-scrubber-track";
    const scrubberFill = document.createElement("div");
    scrubberFill.className = "reel-scrubber-fill";
    scrubberTrack.appendChild(scrubberFill);
    scrubber.appendChild(scrubberTrack);

    setupScrubber(scrubber, scrubberFill, video);

    // Gestos de toque simple (Play/Pause) y doble toque (Guardar)
    let tapTimeout = null;
    let lastTapTime = 0;

    video.addEventListener("click", function () {
      const now = Date.now();
      if (now - lastTapTime < 280) {
        clearTimeout(tapTimeout);
        lastTapTime = 0;
        toggleSaved(item.id, true);
        pulseCenterIcon(
          centerIndicator,
          '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" fill="#fcd34d" stroke="#fcd34d"/>'
        );
        return;
      }
      lastTapTime = now;
      tapTimeout = setTimeout(function () {
        if (state.autoplayMutedFallback && video.muted) {
          setMuted(false);
          if (video.paused) video.play().catch(function () {});
          return;
        }
        togglePlayPause(video, centerIndicator);
      }, 220);
    });

    // Eventos de reproducción del vídeo
    video.addEventListener("waiting", function () {
      card.classList.add("is-buffering");
    });
    video.addEventListener("playing", function () {
      card.classList.remove("is-buffering");
      centerIndicator.classList.remove("is-visible");
    });
    video.addEventListener("canplay", function () {
      card.classList.remove("is-buffering");
    });
    video.addEventListener("loadedmetadata", function () {
      timeLabel.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);
    });
    video.addEventListener("timeupdate", function () {
      if (!video.duration) return;
      const ratio = Math.min(1, Math.max(0, video.currentTime / video.duration));
      scrubberFill.style.width = (ratio * 100).toFixed(2) + "%";
      timeLabel.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);

      // Marcar automáticamente como repasado tras ver el 85% del clip
      if (ratio >= 0.85 && !state.studiedIds.has(item.id) && !video.dataset.autoMarked) {
        video.dataset.autoMarked = "1";
        markStudiedSilent(item.id);
      }
    });
    video.addEventListener("ended", function () {
      if (state.autoNext) {
        if (state.activeIndex < state.queue.length - 1) {
          scrollToSlide(state.activeIndex + 1);
        } else if (state.mode === "random" && state.queue.length > 1) {
          showToast("Nueva ronda aleatoria");
          buildQueue({ shuffle: true });
        } else {
          video.currentTime = 0;
          video.play().catch(function () {});
        }
      }
    });
    video.addEventListener("error", function () {
      card.classList.remove("is-buffering");
      timeLabel.textContent = "Error al cargar vídeo";
    });

    card.appendChild(video);
    card.appendChild(scrimTop);
    card.appendChild(scrimBottom);
    card.appendChild(loader);
    card.appendChild(unmuteBanner);
    card.appendChild(centerIndicator);
    card.appendChild(overlay);
    card.appendChild(scrubber);

    // Dock de acciones lateral
    const actions = createActionDock(item, isSaved, isStudied);

    unit.appendChild(card);
    unit.appendChild(actions);
    slide.appendChild(unit);

    return slide;
  }

  function createActionDock(item, isSaved, isStudied) {
    const dock = document.createElement("div");
    dock.className = "reel-actions";

    // 1. Sonido
    const muteBtn = makeActionButton({
      action: "mute",
      label: state.muted ? "Silencio" : "Sonido",
      iconMarkup: state.muted
        ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'
        : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
      onClick: function () {
        setMuted(!state.muted);
      },
    });

    // 2. Velocidad
    const speedBtn = makeActionButton({
      action: "speed",
      label: "Velocidad",
      textInside: state.playbackRate + "x",
      activeClass: state.playbackRate !== 1 ? "is-active-speed" : "",
      onClick: function () {
        cyclePlaybackSpeed();
      },
    });

    // 3. Guardar
    const saveBtn = makeActionButton({
      action: "save",
      label: isSaved ? "Guardado" : "Guardar",
      iconMarkup:
        '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"' +
        (isSaved ? ' fill="currentColor"' : "") +
        "/>",
      activeClass: isSaved ? "is-active-saved" : "",
      onClick: function () {
        toggleSaved(item.id);
      },
    });

    // 4. Repasado
    const studiedBtn = makeActionButton({
      action: "studied",
      label: isStudied ? "Repasado" : "Repasar",
      iconMarkup: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
      activeClass: isStudied ? "is-active-studied" : "",
      onClick: function () {
        toggleStudied(item.id);
      },
    });

    // 5. Ajuste encuadre (Cover / Contain)
    const fitBtn = makeActionButton({
      action: "fit",
      label: state.fitContain ? "Entero" : "Llenar",
      iconMarkup:
        '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
      activeClass: state.fitContain ? "is-active-fit" : "",
      onClick: function () {
        toggleFitMode();
      },
    });

    // 6. Cola
    const queueBtn = makeActionButton({
      action: "queue",
      label: "Cola",
      iconMarkup:
        '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
      onClick: function () {
        openQueueDrawer();
      },
    });

    dock.appendChild(muteBtn);
    dock.appendChild(speedBtn);
    dock.appendChild(saveBtn);
    dock.appendChild(studiedBtn);
    dock.appendChild(fitBtn);
    dock.appendChild(queueBtn);
    return dock;
  }

  function makeActionButton(cfg) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "action-btn" + (cfg.activeClass ? " " + cfg.activeClass : "");
    btn.dataset.action = cfg.action;

    const circle = document.createElement("span");
    circle.className = "action-btn-circle";
    if (cfg.textInside) {
      const span = document.createElement("span");
      span.className = "speed-text";
      span.textContent = cfg.textInside;
      circle.appendChild(span);
    } else {
      circle.appendChild(createSvg(cfg.iconMarkup));
    }

    const label = document.createElement("span");
    label.className = "action-btn-label";
    label.textContent = cfg.label;

    btn.appendChild(circle);
    btn.appendChild(label);
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      cfg.onClick();
    });
    return btn;
  }

  function setupScrubber(scrubber, fillEl, video) {
    let dragging = false;

    function seekFromEvent(ev) {
      if (!video.duration) return;
      const rect = scrubber.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
      video.currentTime = ratio * video.duration;
      fillEl.style.width = (ratio * 100).toFixed(2) + "%";
    }

    scrubber.addEventListener("pointerdown", function (ev) {
      ev.stopPropagation();
      dragging = true;
      scrubber.classList.add("is-dragging");
      scrubber.setPointerCapture(ev.pointerId);
      seekFromEvent(ev);
    });

    scrubber.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      seekFromEvent(ev);
    });

    function endDrag(ev) {
      if (!dragging) return;
      dragging = false;
      scrubber.classList.remove("is-dragging");
      try {
        scrubber.releasePointerCapture(ev.pointerId);
      } catch (e) {
        /* Ignorar */
      }
    }

    scrubber.addEventListener("pointerup", endDrag);
    scrubber.addEventListener("pointercancel", endDrag);
  }

  /* ------------------------------------------------------------------------
     Control de reproducción y Scroll-Snap Observer
     ------------------------------------------------------------------------ */

  function setupIntersectionObserver() {
    const slides = dom.reelsFeed.querySelectorAll(".reel-slide");
    slideObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = parseInt(entry.target.dataset.index || "0", 10);
            if (!Number.isNaN(idx)) {
              activateSlide(idx);
            }
          }
        });
      },
      {
        root: dom.reelsFeed,
        threshold: [0.6, 0.85],
      }
    );

    slides.forEach(function (slide) {
      slideObserver.observe(slide);
    });
  }

  function activateSlide(index) {
    if (index < 0 || index >= state.queue.length) return;
    state.activeIndex = index;

    const slides = dom.reelsFeed.querySelectorAll(".reel-slide");
    slides.forEach(function (slide, idx) {
      const video = slide.querySelector("video");
      const unmuteBanner = slide.querySelector(".unmute-banner");
      if (!video) return;

      if (idx === index) {
        video.preload = "auto";
        video.playbackRate = state.playbackRate;
        video.loop = !state.autoNext;
        video.muted = state.muted;
        playVideoWithFallback(video, unmuteBanner);
      } else {
        video.pause();
        video.currentTime = 0;
        if (unmuteBanner) unmuteBanner.hidden = true;
        if (idx === index + 1) {
          video.preload = "auto";
        } else if (idx === index - 1) {
          video.preload = "metadata";
        } else {
          video.preload = "none";
        }
      }
    });

    // Actualizar color ambiental dinámico
    const activeItem = state.queue[index];
    if (activeItem && dom.ambientBackdrop) {
      const pal = getSubjectPalette(activeItem.asignaturaNombre);
      dom.ambientBackdrop.style.setProperty("--ambient-color", pal.ambient);
    }

    updateStageCounter();
    highlightCurrentInQueueDrawer();
  }

  function playVideoWithFallback(video, unmuteBanner) {
    const playPromise = video.play();
    if (!playPromise || typeof playPromise.then !== "function") return;

    playPromise
      .then(function () {
        if (unmuteBanner) {
          unmuteBanner.hidden = !(state.autoplayMutedFallback && video.muted);
        }
      })
      .catch(function (err) {
        // Si el navegador bloquea reproducción automática con sonido, iniciamos silenciado con aviso visible
        if (err && err.name === "NotAllowedError" && !video.muted) {
          video.muted = true;
          state.muted = true;
          state.autoplayMutedFallback = true;
          syncAllMuteButtons();
          video.play().catch(function () {});
          if (unmuteBanner) unmuteBanner.hidden = false;
        }
      });
  }

  function getActiveVideo() {
    const slide = dom.reelsFeed.querySelector('.reel-slide[data-index="' + state.activeIndex + '"]');
    return slide ? slide.querySelector("video") : null;
  }

  function getActiveCenterIndicator() {
    const slide = dom.reelsFeed.querySelector('.reel-slide[data-index="' + state.activeIndex + '"]');
    return slide ? slide.querySelector(".reel-center-indicator") : null;
  }

  function togglePlayPause(video, indicator) {
    if (!video) return;
    if (video.paused) {
      video.play().catch(function () {});
      pulseCenterIcon(indicator, '<polygon points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="none"/>');
    } else {
      video.pause();
      if (indicator) {
        indicator.classList.remove("is-pulse");
        indicator.innerHTML = "";
        indicator.appendChild(
          createSvg('<rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none"/>')
        );
        indicator.classList.add("is-visible");
      }
    }
  }

  function pulseCenterIcon(indicator, svgMarkup) {
    if (!indicator) return;
    indicator.classList.remove("is-visible", "is-pulse");
    indicator.innerHTML = "";
    indicator.appendChild(createSvg(svgMarkup));
    void indicator.offsetWidth;
    indicator.classList.add("is-pulse");
  }

  function scrollToSlide(index) {
    if (index < 0 || index >= state.queue.length) return;
    const target = dom.reelsFeed.querySelector('.reel-slide[data-index="' + index + '"]');
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ------------------------------------------------------------------------
     Acciones de usuario (Sonido, Velocidad, Guardar, Repasado, Encuadre, Modo)
     ------------------------------------------------------------------------ */

  function setMuted(muted) {
    state.muted = muted;
    if (!muted) {
      state.autoplayMutedFallback = false;
    }
    dom.reelsFeed.querySelectorAll("video").forEach(function (v) {
      v.muted = muted;
    });
    dom.reelsFeed.querySelectorAll(".unmute-banner").forEach(function (b) {
      b.hidden = true;
    });
    syncAllMuteButtons();
    showToast(muted ? "Sonido silenciado" : "Sonido activado");
  }

  function syncAllMuteButtons() {
    dom.reelsFeed.querySelectorAll('.action-btn[data-action="mute"]').forEach(function (btn) {
      const circle = btn.querySelector(".action-btn-circle");
      const label = btn.querySelector(".action-btn-label");
      circle.innerHTML = "";
      circle.appendChild(
        createSvg(
          state.muted
            ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'
            : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'
        )
      );
      label.textContent = state.muted ? "Silencio" : "Sonido";
    });
  }

  function cyclePlaybackSpeed() {
    const idx = SPEED_STEPS.indexOf(state.playbackRate);
    state.playbackRate = SPEED_STEPS[(idx + 1) % SPEED_STEPS.length];
    savePreferences();

    dom.reelsFeed.querySelectorAll("video").forEach(function (v) {
      v.playbackRate = state.playbackRate;
    });

    dom.reelsFeed.querySelectorAll('.action-btn[data-action="speed"]').forEach(function (btn) {
      const textEl = btn.querySelector(".speed-text");
      if (textEl) textEl.textContent = state.playbackRate + "x";
      btn.classList.toggle("is-active-speed", state.playbackRate !== 1);
    });

    showToast("Velocidad " + state.playbackRate + "x");
  }

  function toggleAutoNext() {
    state.autoNext = !state.autoNext;
    savePreferences();
    dom.reelsFeed.querySelectorAll("video").forEach(function (v) {
      v.loop = !state.autoNext;
    });
    renderNavigation();
    showToast(state.autoNext ? "Auto-siguiente activado" : "Modo bucle activado");
  }

  function toggleFitMode() {
    state.fitContain = !state.fitContain;
    savePreferences();
    dom.reelsFeed.querySelectorAll(".reel-card").forEach(function (c) {
      c.classList.toggle("is-contain", state.fitContain);
    });
    dom.reelsFeed.querySelectorAll('.action-btn[data-action="fit"]').forEach(function (btn) {
      btn.classList.toggle("is-active-fit", state.fitContain);
      btn.querySelector(".action-btn-label").textContent = state.fitContain ? "Entero" : "Llenar";
    });
    showToast(state.fitContain ? "Encuadre completo (sin recorte)" : "Encuadre lleno (Reels)");
  }

  function toggleSaved(videoId, forceOnlySave) {
    const already = state.savedIds.has(videoId);
    if (already && forceOnlySave) {
      showToast("Ya estaba en Guardados");
      return;
    }
    if (already) {
      state.savedIds.delete(videoId);
      showToast("Quitado de Guardados");
    } else {
      state.savedIds.add(videoId);
      showToast("Guardado para repasar");
    }
    savePreferences();
    syncSlideActionState(videoId);
    renderNavigation();
    renderQueueDrawer();
  }

  function toggleStudied(videoId) {
    if (state.studiedIds.has(videoId)) {
      state.studiedIds.delete(videoId);
      showToast("Desmarcado como repasado");
    } else {
      state.studiedIds.add(videoId);
      showToast("Marcado como repasado");
    }
    savePreferences();
    syncSlideActionState(videoId);
    renderNavigation();
    renderQueueDrawer();
  }

  function markStudiedSilent(videoId) {
    state.studiedIds.add(videoId);
    savePreferences();
    syncSlideActionState(videoId);
    renderNavigation();
    renderQueueDrawer();
  }

  function syncSlideActionState(videoId) {
    const isSaved = state.savedIds.has(videoId);
    const isStudied = state.studiedIds.has(videoId);
    dom.reelsFeed
      .querySelectorAll('.reel-slide[data-video-id="' + CSS.escape(videoId) + '"]')
      .forEach(function (slide) {
        const saveBtn = slide.querySelector('.action-btn[data-action="save"]');
        if (saveBtn) {
          saveBtn.classList.toggle("is-active-saved", isSaved);
          saveBtn.querySelector(".action-btn-label").textContent = isSaved ? "Guardado" : "Guardar";
          const circle = saveBtn.querySelector(".action-btn-circle");
          circle.innerHTML = "";
          circle.appendChild(
            createSvg(
              '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"' +
                (isSaved ? ' fill="currentColor"' : "") +
                "/>"
            )
          );
        }

        const studiedBtn = slide.querySelector('.action-btn[data-action="studied"]');
        if (studiedBtn) {
          studiedBtn.classList.toggle("is-active-studied", isStudied);
          studiedBtn.querySelector(".action-btn-label").textContent = isStudied ? "Repasado" : "Repasar";
        }

        const badge = slide.querySelector(".reel-studied-pill");
        if (badge) badge.hidden = !isStudied;
      });
  }

  function selectMode(mode) {
    state.mode = mode;
    if (mode !== "subject") {
      state.selectedSubjectId = null;
    }
    buildQueue({ shuffle: mode === "random" || mode === "unwatched" });
  }

  function selectSubject(subjectId) {
    state.mode = "subject";
    state.selectedSubjectId = subjectId;
    buildQueue({ shuffle: false });
  }

  /* ------------------------------------------------------------------------
     Drawer de Cola / Playlist
     ------------------------------------------------------------------------ */

  function renderQueueDrawer() {
    dom.queueSubtitle.textContent =
      state.queue.length + (state.queue.length === 1 ? " vídeo en cola" : " vídeos en cola");
    dom.queueList.innerHTML = "";

    state.queue.forEach(function (item, idx) {
      const pal = getSubjectPalette(item.asignaturaNombre);
      const row = document.createElement("div");
      row.className = "queue-item" + (idx === state.activeIndex ? " is-current" : "");
      row.dataset.index = String(idx);
      row.setAttribute("role", "button");
      row.tabIndex = 0;

      const left = document.createElement("div");
      left.className = "queue-item-left";

      const num = document.createElement("span");
      num.className = "queue-index";
      num.textContent = String(idx + 1);

      const info = document.createElement("div");
      info.className = "queue-info";

      const title = document.createElement("span");
      title.className = "queue-title";
      title.textContent = item.titulo;

      const sub = document.createElement("span");
      sub.className = "queue-sub";
      const dot = document.createElement("span");
      dot.className = "queue-sub-dot";
      dot.style.backgroundColor = pal.accent;
      const subName = document.createElement("span");
      subName.textContent = item.asignaturaNombre;
      sub.appendChild(dot);
      sub.appendChild(subName);

      info.appendChild(title);
      info.appendChild(sub);

      left.appendChild(num);
      left.appendChild(info);

      const badges = document.createElement("div");
      badges.className = "queue-badges";

      if (state.savedIds.has(item.id)) {
        const flag = document.createElement("span");
        flag.className = "queue-mini-flag is-saved";
        flag.title = "Guardado";
        flag.textContent = "★";
        badges.appendChild(flag);
      }

      if (state.studiedIds.has(item.id)) {
        const flag = document.createElement("span");
        flag.className = "queue-mini-flag is-studied";
        flag.title = "Repasado";
        flag.textContent = "✓";
        badges.appendChild(flag);
      }

      row.appendChild(left);
      row.appendChild(badges);

      row.addEventListener("click", function () {
        closeQueueDrawer();
        scrollToSlide(idx);
      });
      row.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          closeQueueDrawer();
          scrollToSlide(idx);
        }
      });

      dom.queueList.appendChild(row);
    });
  }

  function highlightCurrentInQueueDrawer() {
    dom.queueList.querySelectorAll(".queue-item").forEach(function (el) {
      el.classList.toggle("is-current", parseInt(el.dataset.index || "-1", 10) === state.activeIndex);
    });
  }

  function openQueueDrawer() {
    renderQueueDrawer();
    dom.queueBackdrop.hidden = false;
    dom.queueDrawer.classList.add("is-open");
    dom.queueDrawer.setAttribute("aria-hidden", "false");
  }

  function closeQueueDrawer() {
    dom.queueBackdrop.hidden = true;
    dom.queueDrawer.classList.remove("is-open");
    dom.queueDrawer.setAttribute("aria-hidden", "true");
  }

  function openMobileSheet() {
    renderMobileSheet();
    dom.sheetBackdrop.hidden = false;
    dom.mobileSheet.classList.add("is-open");
    dom.mobileSheet.setAttribute("aria-hidden", "false");
  }

  function closeMobileSheet() {
    dom.sheetBackdrop.hidden = true;
    dom.mobileSheet.classList.remove("is-open");
    dom.mobileSheet.setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     Eventos globales (Teclado, Rueda, Botones)
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Modos de escritorio
    dom.desktopModeList.addEventListener("click", function (ev) {
      const btn = ev.target.closest(".nav-item[data-mode]");
      if (!btn) return;
      selectMode(btn.dataset.mode);
    });

    // Filtro de asignaturas en sidebar
    dom.subjectSearchInput.addEventListener("input", function (ev) {
      state.subjectSearch = ev.target.value;
      renderNavigation();
    });

    // Botones de control del escenario
    dom.desktopShuffleBtn.addEventListener("click", function () {
      buildQueue({ shuffle: true });
      showToast("Cola mezclada aleatoriamente");
    });

    dom.mobileShuffleBtn.addEventListener("click", function () {
      buildQueue({ shuffle: true });
      showToast("Cola mezclada");
    });

    dom.desktopAutonextBtn.addEventListener("click", toggleAutoNext);
    dom.desktopQueueBtn.addEventListener("click", openQueueDrawer);

    dom.btnPrevReel.addEventListener("click", function () {
      scrollToSlide(state.activeIndex - 1);
    });
    dom.btnNextReel.addEventListener("click", function () {
      scrollToSlide(state.activeIndex + 1);
    });

    // Estado vacío
    dom.emptyActionReset.addEventListener("click", function () {
      selectMode("random");
    });

    // Drawers
    dom.closeQueueBtn.addEventListener("click", closeQueueDrawer);
    dom.queueBackdrop.addEventListener("click", closeQueueDrawer);

    dom.mobileSheetTrigger.addEventListener("click", openMobileSheet);
    dom.closeSheetBtn.addEventListener("click", closeMobileSheet);
    dom.sheetBackdrop.addEventListener("click", closeMobileSheet);

    // Rueda del ratón suave en escritorio (1 giro = 1 reel)
    dom.reelsFeed.addEventListener(
      "wheel",
      function (ev) {
        if (window.innerWidth <= 960) return;
        if (Math.abs(ev.deltaY) < 18) return;
        ev.preventDefault();
        const now = Date.now();
        if (now < wheelLockUntil) return;
        wheelLockUntil = now + 380;
        if (ev.deltaY > 0) {
          scrollToSlide(state.activeIndex + 1);
        } else {
          scrollToSlide(state.activeIndex - 1);
        }
      },
      { passive: false }
    );

    // Atajos de teclado
    document.addEventListener("keydown", function (ev) {
      const tag = ev.target && ev.target.tagName;
      const isEditing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (ev.key === "Escape") {
        closeQueueDrawer();
        closeMobileSheet();
        return;
      }

      if (isEditing) return;

      if (ev.key === "ArrowDown" || ev.key === "j" || ev.key === "J") {
        ev.preventDefault();
        scrollToSlide(state.activeIndex + 1);
      } else if (ev.key === "ArrowUp" || ev.key === "k" || ev.key === "K") {
        ev.preventDefault();
        scrollToSlide(state.activeIndex - 1);
      } else if (ev.key === " ") {
        ev.preventDefault();
        togglePlayPause(getActiveVideo(), getActiveCenterIndicator());
      } else if (ev.key === "ArrowLeft") {
        const v = getActiveVideo();
        if (v) v.currentTime = Math.max(0, v.currentTime - 5);
      } else if (ev.key === "ArrowRight") {
        const v = getActiveVideo();
        if (v && v.duration) v.currentTime = Math.min(v.duration, v.currentTime + 5);
      } else if (ev.key === "m" || ev.key === "M") {
        setMuted(!state.muted);
      } else if (ev.key === "s" || ev.key === "S") {
        const active = state.queue[state.activeIndex];
        if (active) toggleSaved(active.id);
      } else if (ev.key === "c" || ev.key === "C") {
        const active = state.queue[state.activeIndex];
        if (active) toggleStudied(active.id);
      } else if (ev.key === "r" || ev.key === "R") {
        buildQueue({ shuffle: true });
        showToast("Cola mezclada");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------------ */

  async function init() {
    loadPreferences();
    bindEvents();
    await fetchCatalog();

    // Leer parámetro opcional ?asignatura=... o ?video=...
    try {
      const params = new URLSearchParams(window.location.search);
      const asigParam = params.get("asignatura");
      const videoParam = params.get("video");
      if (asigParam && state.subjects.some(function (s) { return s.id === asigParam; })) {
        state.mode = "subject";
        state.selectedSubjectId = asigParam;
        buildQueue({ shuffle: false, focusVideoId: videoParam });
        return;
      }
      buildQueue({ shuffle: true, focusVideoId: videoParam });
    } catch (e) {
      buildQueue({ shuffle: true });
    }
  }

  init();
})();
