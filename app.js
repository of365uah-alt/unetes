/**
 * app.js
 * Lógica de renderizado dinámico, filtrado por curso, búsqueda instantánea
 * y gestión de tema Claro/Oscuro para el portal de apuntes UAH.
 */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "uah-apuntes-theme";

  // Cursos base del grado que siempre estarán visibles en las pestañas
  const CURSOS_BASE = [
    { id: "1_Primero", orden: 1, nombre: "1º Curso" },
    { id: "2_Segundo", orden: 2, nombre: "2º Curso" },
    { id: "3_Tercero", orden: 3, nombre: "3º Curso" },
    { id: "4_Cuarto", orden: 4, nombre: "4º Curso" },
  ];

  // Paleta curada de acentos por asignatura (buen contraste en claro y oscuro)
  const PALETA_ASIGNATURAS = [
    { accent: "#2563eb", soft: "rgba(37, 99, 235, 0.12)", border: "rgba(37, 99, 235, 0.28)" },
    { accent: "#0d9488", soft: "rgba(13, 148, 136, 0.12)", border: "rgba(13, 148, 136, 0.28)" },
    { accent: "#7c3aed", soft: "rgba(124, 58, 237, 0.12)", border: "rgba(124, 58, 237, 0.28)" },
    { accent: "#d97706", soft: "rgba(217, 119, 6, 0.12)", border: "rgba(217, 119, 6, 0.28)" },
    { accent: "#e11d48", soft: "rgba(225, 29, 72, 0.12)", border: "rgba(225, 29, 72, 0.28)" },
    { accent: "#0284c7", soft: "rgba(2, 132, 199, 0.12)", border: "rgba(2, 132, 199, 0.28)" },
    { accent: "#059669", soft: "rgba(5, 150, 105, 0.12)", border: "rgba(5, 150, 105, 0.28)" },
    { accent: "#4f46e5", soft: "rgba(79, 70, 229, 0.12)", border: "rgba(79, 70, 229, 0.28)" },
  ];

  const state = {
    activeCourse: "todos",
    searchQuery: "",
    cursos: [],
    generado: "",
  };

  // Referencias al DOM
  const dom = {
    themeToggle: document.getElementById("theme-toggle"),
    themeLabel: document.getElementById("theme-label"),
    searchInput: document.getElementById("search-input"),
    searchShortcut: document.getElementById("search-shortcut"),
    clearSearch: document.getElementById("clear-search"),
    courseTabs: document.getElementById("course-tabs"),
    subjectsGrid: document.getElementById("subjects-grid"),
    resultsStatus: document.getElementById("results-status"),
    globalStatsText: document.getElementById("global-stats-text"),
    emptyState: document.getElementById("empty-state"),
    emptyStateTitle: document.getElementById("empty-state-title"),
    emptyStateMessage: document.getElementById("empty-state-message"),
    emptyStateReset: document.getElementById("empty-state-reset"),
    lastUpdated: document.getElementById("last-updated"),
  };

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */

  function normalizarTexto(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function hashTexto(texto) {
    let hash = 2166136261;
    for (let i = 0; i < texto.length; i += 1) {
      hash ^= texto.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash >>> 0);
  }

  function obtenerColorAsignatura(nombre) {
    const idx = hashTexto(normalizarTexto(nombre)) % PALETA_ASIGNATURAS.length;
    return PALETA_ASIGNATURAS[idx];
  }

  /**
   * Crea un SVG inline acorde al nombre de la asignatura (o por hash determinista).
   */
  function crearIconoAsignaturaSVG(nombre) {
    const n = normalizarTexto(nombre);
    let pathMarkup = "";

    if (n.includes("red") || n.includes("teleco") || n.includes("internet")) {
      // Nodo / red
      pathMarkup =
        '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M10.8 7.2 6.2 16.8"/><path d="M13.2 7.2 17.8 16.8"/><path d="M7.5 19h9"/>';
    } else if (n.includes("base") || n.includes("dato") || n.includes("sql")) {
      // Base de datos
      pathMarkup =
        '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>';
    } else if (n.includes("seguridad") || n.includes("cripto")) {
      // Escudo
      pathMarkup =
        '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>';
    } else if (n.includes("estructura") || n.includes("algoritm") || n.includes("ia") || n.includes("inteligencia")) {
      // Árbol / grafo
      pathMarkup =
        '<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="17" width="6" height="4" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><path d="M12 7v5"/><path d="M6 17v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/>';
    } else if (n.includes("matem") || n.includes("calculo") || n.includes("algebra") || n.includes("estadist")) {
      // Sumatorio / función
      pathMarkup =
        '<path d="M18 5H7l5 7-5 7h11"/>';
    } else if (n.includes("sistema") || n.includes("arquitectura") || n.includes("computador") || n.includes("hardware")) {
      // Microprocesador / CPU
      pathMarkup =
        '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
    } else {
      // Código por defecto
      pathMarkup =
        '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>';
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = pathMarkup;
    return svg;
  }

  function crearSvgEstatico(markup) {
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

  /**
   * Resalta coincidencias de búsqueda usando nodos de texto seguros (sin innerHTML).
   */
  function crearFragmentoResaltado(texto, consulta) {
    const fragment = document.createDocumentFragment();
    const original = String(texto || "");
    const queryNorm = normalizarTexto(consulta);

    if (!queryNorm) {
      fragment.appendChild(document.createTextNode(original));
      return fragment;
    }

    // Construimos mapa de índices desde el texto normalizado al original
    const textoNorm = normalizarTexto(original);
    const idx = textoNorm.indexOf(queryNorm);
    if (idx === -1 || textoNorm.length !== original.length) {
      // Si la longitud difiere por caracteres compuestos, hacemos fallback simple sin acentos
      const idxDirecto = original.toLowerCase().indexOf(consulta.trim().toLowerCase());
      if (idxDirecto === -1) {
        fragment.appendChild(document.createTextNode(original));
        return fragment;
      }
      const finDirecto = idxDirecto + consulta.trim().length;
      if (idxDirecto > 0) {
        fragment.appendChild(document.createTextNode(original.slice(0, idxDirecto)));
      }
      const mark = document.createElement("mark");
      mark.className = "search-match";
      mark.textContent = original.slice(idxDirecto, finDirecto);
      fragment.appendChild(mark);
      if (finDirecto < original.length) {
        fragment.appendChild(document.createTextNode(original.slice(finDirecto)));
      }
      return fragment;
    }

    const fin = idx + queryNorm.length;
    if (idx > 0) {
      fragment.appendChild(document.createTextNode(original.slice(0, idx)));
    }
    const mark = document.createElement("mark");
    mark.className = "search-match";
    mark.textContent = original.slice(idx, fin);
    fragment.appendChild(mark);
    if (fin < original.length) {
      fragment.appendChild(document.createTextNode(original.slice(fin)));
    }
    return fragment;
  }

  /* ------------------------------------------------------------------------
     Gestión de tema Claro / Oscuro
     ------------------------------------------------------------------------ */

  function aplicarTema(tema) {
    const modo = tema === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", modo);
    if (dom.themeLabel) {
      dom.themeLabel.textContent = modo === "dark" ? "Claro" : "Oscuro";
    }
    if (dom.themeToggle) {
      dom.themeToggle.setAttribute(
        "aria-label",
        modo === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
      );
      dom.themeToggle.setAttribute("aria-pressed", String(modo === "dark"));
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, modo);
    } catch (e) {
      /* Ignorar si localStorage está bloqueado */
    }
  }

  function inicializarTema() {
    const actual = document.documentElement.getAttribute("data-theme") || "light";
    aplicarTema(actual);

    if (dom.themeToggle) {
      dom.themeToggle.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme");
        aplicarTema(current === "dark" ? "light" : "dark");
      });
    }
  }

  /* ------------------------------------------------------------------------
     Normalización de datos cargados
     ------------------------------------------------------------------------ */

  function cargarDatos() {
    const raw = window.DATOS_APUNTES || {};
    const cursosRaw = Array.isArray(raw.cursos) ? raw.cursos : [];

    // Mapa para fusionar los 4 cursos base con los que existan en el disco
    const mapaCursos = new Map();
    CURSOS_BASE.forEach(function (base) {
      mapaCursos.set(base.id, {
        id: base.id,
        orden: base.orden,
        nombre: base.nombre,
        asignaturas: [],
      });
    });

    cursosRaw.forEach(function (curso) {
      const id = curso.id || curso.carpeta || curso.nombre;
      const existente = mapaCursos.get(id);
      const asignaturas = Array.isArray(curso.asignaturas) ? curso.asignaturas : [];

      if (existente) {
        existente.nombre = curso.nombre || existente.nombre;
        existente.orden = typeof curso.orden === "number" ? curso.orden : existente.orden;
        existente.asignaturas = asignaturas;
      } else {
        mapaCursos.set(id, {
          id: id,
          orden: typeof curso.orden === "number" ? curso.orden : 999,
          nombre: curso.nombre || id,
          asignaturas: asignaturas,
        });
      }
    });

    state.cursos = Array.from(mapaCursos.values()).sort(function (a, b) {
      if (a.orden !== b.orden) return a.orden - b.orden;
      return a.nombre.localeCompare(b.nombre, "es");
    });

    state.generado = raw.generado || "";
  }

  function formatearFecha(iso) {
    if (!iso) return "";
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /* ------------------------------------------------------------------------
     Renderizado
     ------------------------------------------------------------------------ */

  function contarCurso(curso) {
    const asignaturas = curso.asignaturas || [];
    const examenes = asignaturas.reduce(function (acc, asig) {
      return acc + (Array.isArray(asig.examenes) ? asig.examenes.length : 0);
    }, 0);
    return {
      asignaturas: asignaturas.length,
      examenes: examenes,
    };
  }

  function renderizarPestanas() {
    dom.courseTabs.innerHTML = "";

    const totalAsig = state.cursos.reduce(function (sum, c) {
      return sum + c.asignaturas.length;
    }, 0);
    const totalExam = state.cursos.reduce(function (sum, c) {
      return sum + contarCurso(c).examenes;
    }, 0);

    const tabs = [
      {
        id: "todos",
        label: "Todos",
        asig: totalAsig,
        exam: totalExam,
      },
    ].concat(
      state.cursos.map(function (c) {
        const counts = contarCurso(c);
        return {
          id: c.id,
          label: c.nombre,
          asig: counts.asignaturas,
          exam: counts.examenes,
        };
      })
    );

    tabs.forEach(function (tab) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "course-tab" + (state.activeCourse === tab.id ? " is-active" : "");
      btn.dataset.courseId = tab.id;
      btn.setAttribute("aria-pressed", String(state.activeCourse === tab.id));

      const labelSpan = document.createElement("span");
      labelSpan.textContent = tab.label;

      const countSpan = document.createElement("span");
      countSpan.className = "tab-count";
      countSpan.textContent = tab.asig + " asig. · " + tab.exam;
      countSpan.title =
        tab.asig +
        (tab.asig === 1 ? " asignatura" : " asignaturas") +
        " · " +
        tab.exam +
        (tab.exam === 1 ? " apunte" : " apuntes");

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);

      btn.addEventListener("click", function () {
        state.activeCourse = tab.id;
        renderizarTodo();
      });

      dom.courseTabs.appendChild(btn);
    });

    if (dom.globalStatsText) {
      dom.globalStatsText.textContent =
        totalAsig +
        (totalAsig === 1 ? " asignatura" : " asignaturas") +
        " · " +
        totalExam +
        (totalExam === 1 ? " apunte" : " apuntes");
    }

    if (dom.lastUpdated && state.generado) {
      const fechaFormateada = formatearFecha(state.generado);
      dom.lastUpdated.textContent = fechaFormateada
        ? "Última indexación: " + fechaFormateada
        : "";
    }
  }

  function obtenerAsignaturasFiltradas() {
    const query = normalizarTexto(state.searchQuery);
    const resultados = [];

    state.cursos.forEach(function (curso) {
      if (state.activeCourse !== "todos" && curso.id !== state.activeCourse) {
        return;
      }

      curso.asignaturas.forEach(function (asig) {
        const examenes = Array.isArray(asig.examenes) ? asig.examenes : [];

        if (!query) {
          resultados.push({
            asignatura: asig,
            cursoNombre: asig.cursoNombre || curso.nombre,
            examenesVisibles: examenes,
          });
          return;
        }

        const coincideAsignatura =
          normalizarTexto(asig.nombre).includes(query) ||
          normalizarTexto(asig.cursoNombre || curso.nombre).includes(query);

        const examenesCoincidentes = examenes.filter(function (ex) {
          return normalizarTexto(ex.nombre).includes(query);
        });

        if (coincideAsignatura) {
          resultados.push({
            asignatura: asig,
            cursoNombre: asig.cursoNombre || curso.nombre,
            examenesVisibles: examenesCoincidentes.length > 0 ? examenesCoincidentes : examenes,
          });
        } else if (examenesCoincidentes.length > 0) {
          resultados.push({
            asignatura: asig,
            cursoNombre: asig.cursoNombre || curso.nombre,
            examenesVisibles: examenesCoincidentes,
          });
        }
      });
    });

    return resultados;
  }

  function crearTarjetaAsignatura(item) {
    const asig = item.asignatura;
    const examenes = item.examenesVisibles;
    const totalOriginal = Array.isArray(asig.examenes) ? asig.examenes.length : 0;
    const paleta = obtenerColorAsignatura(asig.nombre);

    const card = document.createElement("article");
    card.className = "subject-card";
    card.style.setProperty("--card-accent", paleta.accent);
    card.style.setProperty("--card-accent-soft", paleta.soft);
    card.style.setProperty("--card-accent-border", paleta.border);

    // Cabecera de la tarjeta
    const header = document.createElement("div");
    header.className = "subject-header";

    const titleGroup = document.createElement("div");
    titleGroup.className = "subject-title-group";

    const iconBox = document.createElement("div");
    iconBox.className = "subject-icon";
    iconBox.setAttribute("aria-hidden", "true");
    iconBox.appendChild(crearIconoAsignaturaSVG(asig.nombre));

    const heading = document.createElement("div");
    heading.className = "subject-heading";

    const meta = document.createElement("div");
    meta.className = "subject-meta";

    const courseBadge = document.createElement("span");
    courseBadge.className = "course-badge";
    courseBadge.textContent = item.cursoNombre;

    const counter = document.createElement("span");
    counter.className = "items-counter";
    if (totalOriginal === 0) {
      counter.textContent = "Sin apuntes";
    } else if (examenes.length !== totalOriginal) {
      counter.textContent = examenes.length + " de " + totalOriginal;
    } else {
      counter.textContent = totalOriginal + (totalOriginal === 1 ? " recurso" : " recursos");
    }

    meta.appendChild(courseBadge);
    meta.appendChild(counter);

    const title = document.createElement("h2");
    title.className = "subject-name";
    title.appendChild(crearFragmentoResaltado(asig.nombre, state.searchQuery));

    heading.appendChild(meta);
    heading.appendChild(title);

    titleGroup.appendChild(iconBox);
    titleGroup.appendChild(heading);
    header.appendChild(titleGroup);
    card.appendChild(header);

    // Cuerpo de la tarjeta
    const body = document.createElement("div");
    body.className = "subject-body";

    if (examenes.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "card-empty";
      emptyBox.appendChild(
        crearSvgEstatico(
          '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>'
        )
      );

      const emptyTitle = document.createElement("p");
      emptyTitle.className = "card-empty-title";
      emptyTitle.textContent = "Aún no hay exámenes ni temas";

      const emptyHint = document.createElement("p");
      emptyHint.className = "card-empty-hint";
      emptyHint.textContent =
        "Añade un archivo .html o carpeta con index.html y ejecuta actualizar_apuntes.py.";

      emptyBox.appendChild(emptyTitle);
      emptyBox.appendChild(emptyHint);
      body.appendChild(emptyBox);
    } else {
      const list = document.createElement("ul");
      list.className = "exam-list";

      examenes.forEach(function (ex) {
        const li = document.createElement("li");
        li.className = "exam-row";

        const esGuia = ex.tipo === "carpeta";
        const claseTipo = esGuia ? "is-carpeta" : "is-archivo";

        const mainLink = document.createElement("a");
        mainLink.className = "exam-link";
        mainLink.href = ex.ruta;

        const mainLeft = document.createElement("div");
        mainLeft.className = "exam-main";

        const typeIcon = document.createElement("span");
        typeIcon.className = "exam-type-icon " + claseTipo;
        typeIcon.setAttribute("aria-hidden", "true");
        typeIcon.appendChild(
          crearSvgEstatico(
            esGuia
              ? '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
              : '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>'
          )
        );

        const textWrap = document.createElement("div");
        textWrap.className = "exam-text";

        const titleSpan = document.createElement("span");
        titleSpan.className = "exam-title";
        titleSpan.appendChild(crearFragmentoResaltado(ex.nombre, state.searchQuery));

        const kindPill = document.createElement("span");
        kindPill.className = "exam-kind-pill " + claseTipo;
        kindPill.textContent = ex.etiqueta || (esGuia ? "Guía interactiva" : "Tema / Apunte");

        textWrap.appendChild(titleSpan);
        textWrap.appendChild(kindPill);

        mainLeft.appendChild(typeIcon);
        mainLeft.appendChild(textWrap);

        const arrow = document.createElement("span");
        arrow.className = "exam-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.appendChild(crearSvgEstatico('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'));

        mainLink.appendChild(mainLeft);
        mainLink.appendChild(arrow);

        // Opción discreta para abrir en nueva pestaña
        const newTabLink = document.createElement("a");
        newTabLink.className = "exam-new-tab";
        newTabLink.href = ex.ruta;
        newTabLink.target = "_blank";
        newTabLink.rel = "noopener noreferrer";
        newTabLink.title = "Abrir en pestaña nueva";
        newTabLink.setAttribute("aria-label", "Abrir " + ex.nombre + " en pestaña nueva");
        newTabLink.appendChild(
          crearSvgEstatico(
            '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'
          )
        );

        li.appendChild(mainLink);
        li.appendChild(newTabLink);
        list.appendChild(li);
      });

      body.appendChild(list);
    }

    card.appendChild(body);
    return card;
  }

  function renderizarRejilla() {
    const items = obtenerAsignaturasFiltradas();
    dom.subjectsGrid.innerHTML = "";

    const totalExamenesVisibles = items.reduce(function (acc, item) {
      return acc + item.examenesVisibles.length;
    }, 0);

    if (items.length === 0) {
      dom.subjectsGrid.hidden = true;
      dom.emptyState.hidden = false;

      if (state.searchQuery.trim() !== "") {
        dom.emptyStateTitle.textContent = "Sin resultados para tu búsqueda";
        dom.emptyStateMessage.textContent =
          'No se encontraron asignaturas ni exámenes que coincidan con "' +
          state.searchQuery.trim() +
          '".';
        dom.emptyStateReset.hidden = false;
      } else {
        const cursoActual = state.cursos.find(function (c) {
          return c.id === state.activeCourse;
        });
        const nombreCurso = cursoActual ? cursoActual.nombre : "este filtro";
        dom.emptyStateTitle.textContent = "Carpeta vacía en " + nombreCurso;
        dom.emptyStateMessage.textContent =
          "Todavía no hay asignaturas registradas aquí. Crea una carpeta dentro del curso correspondiente y ejecuta actualizar_apuntes.py.";
        dom.emptyStateReset.hidden = state.activeCourse === "todos";
      }

      dom.resultsStatus.textContent = "0 asignaturas mostradas";
      return;
    }

    dom.emptyState.hidden = true;
    dom.subjectsGrid.hidden = false;

    const fragment = document.createDocumentFragment();
    items.forEach(function (item) {
      fragment.appendChild(crearTarjetaAsignatura(item));
    });
    dom.subjectsGrid.appendChild(fragment);

    dom.resultsStatus.textContent =
      "Mostrando " +
      items.length +
      (items.length === 1 ? " asignatura" : " asignaturas") +
      " (" +
      totalExamenesVisibles +
      (totalExamenesVisibles === 1 ? " apunte" : " apuntes") +
      ")";
  }

  function actualizarControlesBusqueda() {
    const hasQuery = state.searchQuery.trim().length > 0;
    dom.clearSearch.hidden = !hasQuery;
    if (dom.searchShortcut) {
      dom.searchShortcut.hidden = hasQuery;
    }
  }

  function renderizarTodo() {
    actualizarControlesBusqueda();
    renderizarPestanas();
    renderizarRejilla();
  }

  /* ------------------------------------------------------------------------
     Eventos e inicialización
     ------------------------------------------------------------------------ */

  function inicializarEventos() {
    dom.searchInput.addEventListener("input", function (event) {
      state.searchQuery = event.target.value;
      renderizarTodo();
    });

    dom.clearSearch.addEventListener("click", function () {
      state.searchQuery = "";
      dom.searchInput.value = "";
      dom.searchInput.focus();
      renderizarTodo();
    });

    dom.emptyStateReset.addEventListener("click", function () {
      state.searchQuery = "";
      state.activeCourse = "todos";
      dom.searchInput.value = "";
      renderizarTodo();
    });

    // Atajo '/' para enfocar el buscador rápidamente y Escape para limpiar
    document.addEventListener("keydown", function (event) {
      const target = event.target;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "/" && !isEditable) {
        event.preventDefault();
        dom.searchInput.focus();
      } else if (event.key === "Escape" && document.activeElement === dom.searchInput) {
        if (state.searchQuery) {
          state.searchQuery = "";
          dom.searchInput.value = "";
          renderizarTodo();
        } else {
          dom.searchInput.blur();
        }
      }
    });
  }

  function init() {
    inicializarTema();
    cargarDatos();
    inicializarEventos();
    renderizarTodo();
  }

  init();
})();
