/* ==========================================================================
   Controlador principal — Herramienta personal BBDD01 (UAH)
   Navegación estilo índice de PDF · Diagramas a ancho completo sin scroll
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});
  var THEME_KEY = 'bbdd01_uah_theme';

  var state = {
    route: 'notacion',
    activeAnchor: null,
    sqlFilter: 'Todas',
    sqlHideSolutions: false,
    practicaOpen: {},
    theme: loadTheme(),
    quiz: null,
    wrongQuestionIds: [],
    modalZoom: 0, // 0 = fit-mode
    modalSvg: ''
  };

  function loadTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) {
      return 'light';
    }
  }

  function saveTheme(t) {
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch (e) {}
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.textContent = t === 'dark' ? 'Modo claro' : 'Modo oscuro';
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightSQL(sqlText) {
    var s = escHtml(sqlText);
    var placeholders = [];
    function hold(html) {
      placeholders.push(html);
      return '\u0000' + (placeholders.length - 1) + '\u0000';
    }
    s = s.replace(/--[^\n]*/g, function (m) {
      return hold('<span class="sql-cmt">' + m + '</span>');
    });
    s = s.replace(/'([^']*)'/g, function (m) {
      return hold('<span class="sql-str">' + m + '</span>');
    });
    var kwRe = /\b(SELECT|DISTINCT|ALL|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|NATURAL|CROSS|ON|USING|AS|AND|OR|NOT|IN|IS|NULL|LIKE|ILIKE|ESCAPE|BETWEEN|GROUP|BY|HAVING|ORDER|ASC|DESC|UNION|INTERSECT|EXCEPT|EXISTS|SOME|ANY|UNIQUE|WITH|CREATE|TABLE|VIEW|DOMAIN|ASSERTION|TRIGGER|PRIMARY|KEY|REFERENCES|FOREIGN|CHECK|CONSTRAINT|CASCADE|SET|DEFAULT|INSERT|INTO|VALUES|UPDATE|DELETE|CASE|WHEN|THEN|ELSE|END|GRANT|REVOKE|OPTION|PUBLIC|INTEGER|VARCHAR|TEXT|NUMERIC|DATE|TIMESTAMP|CHAR|COMMIT|ROLLBACK|WORK|LIMIT)\b/gi;
    s = s.replace(kwRe, function (m) {
      return '<span class="sql-kw">' + m.toUpperCase() + '</span>';
    });
    s = s.replace(/\b(COUNT|SUM|AVG|MIN|MAX|UPPER|LOWER|EXTRACT)\b/gi, function (m) {
      return '<span class="sql-fn">' + m.toUpperCase() + '</span>';
    });
    s = s.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="sql-num">$1</span>');
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, idx) {
      return placeholders[Number(idx)];
    });
    return s;
  }

  // ========================================================================
  // ÍNDICE LATERAL TIPO PDF
  // ========================================================================
  function getTocStructure() {
    return [
      {
        group: 'Documento de referencia',
        items: [
          { route: 'notacion', label: 'Notación Oficial (UAH)', subs: [] },
          {
            route: 'teoria',
            label: '1. Teoría (U1–U4)',
            subs: BBDD.TEORIA_UNIDADES.map(function (u, i) {
              return { anchor: 'teoria-' + u.id, label: '1.' + (i + 1) + ' ' + u.titulo };
            })
          },
          {
            route: 'ejercicios',
            label: '2. Ejercicios de Clase (1–10)',
            subs: BBDD.EJERCICIOS_ER.map(function (ex) {
              return { anchor: 'clase-' + ex.id, label: '2.' + ex.numero + ' ' + ex.titulo };
            })
          },
          {
            route: 'sql',
            label: '3. Consultas SQL y Álgebra',
            subs: [
              { anchor: 'sql-ddl', label: '3.1 Esquema DDL Profesores' },
              { anchor: 'sql-ap23', label: '3.2 Profesores (Ap. 2 y 3)' },
              { anchor: 'sql-ap4', label: '3.3 Profesores (Ap. 4)' },
              { anchor: 'sql-banca', label: '3.4 Patrones Banca (U3)' }
            ]
          }
        ]
      },
      {
        group: 'Práctica',
        items: [
          {
            route: 'practica',
            label: '4. Ejercicios Adicionales (1–10)',
            subs: BBDD.EJERCICIOS_PRACTICA.map(function (ex) {
              return { anchor: 'prac-' + ex.id, label: '4.' + ex.numero + ' ' + ex.titulo };
            })
          },
          { route: 'test', label: '5. Test Teórico', subs: [] }
        ]
      }
    ];
  }

  function renderTOC() {
    var nav = document.getElementById('toc-nav');
    if (!nav) return;
    var groups = getTocStructure();
    var html = '';

    groups.forEach(function (g, gIdx) {
      if (gIdx > 0) html += '<hr class="toc-divider">';
      html += '<div class="toc-group-label">' + escHtml(g.group) + '</div>';
      g.items.forEach(function (item) {
        var isActive = item.route === state.route;
        html += '<div class="toc-section">' +
          '<button type="button" class="toc-link' + (isActive ? ' active' : '') + '" data-toc-route="' + item.route + '">' +
            escHtml(item.label) +
          '</button>';
        if (item.subs && item.subs.length) {
          html += '<div class="toc-sublist"' + (isActive ? '' : ' hidden') + '>';
          item.subs.forEach(function (sub) {
            var subAct = isActive && state.activeAnchor === sub.anchor ? ' active' : '';
            html += '<button type="button" class="toc-sublink' + subAct + '" data-toc-route="' + item.route + '" data-toc-anchor="' + sub.anchor + '" title="' + escHtml(sub.label) + '">' +
              escHtml(sub.label) +
            '</button>';
          });
          html += '</div>';
        }
        html += '</div>';
      });
    });

    nav.innerHTML = html;

    nav.querySelectorAll('[data-toc-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = btn.getAttribute('data-toc-route');
        var a = btn.getAttribute('data-toc-anchor');
        navigate(r, a);
      });
    });
  }

  function navigate(route, anchor) {
    var valid = ['notacion', 'teoria', 'ejercicios', 'sql', 'practica', 'test'];
    if (valid.indexOf(route) === -1) route = 'notacion';
    var changedRoute = state.route !== route;
    state.route = route;
    state.activeAnchor = anchor || null;

    document.querySelectorAll('.view-section').forEach(function (sec) {
      var match = sec.id === 'view-' + route;
      sec.hidden = !match;
    });

    var labels = {
      notacion: 'Notación Oficial (UAH)',
      teoria: '1. Teoría (U1–U4)',
      ejercicios: '2. Ejercicios de Clase (1–10)',
      sql: '3. Consultas SQL y Álgebra Relacional',
      practica: '4. Ejercicios Adicionales (1–10)',
      test: '5. Test Teórico'
    };
    var bc = document.getElementById('topbar-breadcrumb');
    if (bc) bc.textContent = labels[route] || route;

    renderTOC();

    var secEl = document.getElementById('view-' + route);
    if (changedRoute || !secEl.dataset.rendered) {
      if (route === 'notacion') renderNotacion();
      if (route === 'teoria') renderTeoria();
      if (route === 'ejercicios') renderEjerciciosClase();
      if (route === 'sql') renderSQL();
      if (route === 'practica') renderPractica();
      if (route === 'test') renderTest();
      secEl.dataset.rendered = '1';
    }

    closeMobileSidebar();

    if (anchor) {
      setTimeout(function () {
        var el = document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 25);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function closeMobileSidebar() {
    var sb = document.getElementById('sidebar');
    var ov = document.getElementById('sidebar-overlay');
    if (sb) sb.classList.remove('open');
    if (ov) ov.hidden = true;
  }

  // ========================================================================
  // VISOR DE DIAGRAMAS (Ajuste completo sin scroll por defecto + Zoom manual)
  // ========================================================================
  function buildDiagramFrameHTML(title, svgString) {
    return (
      '<div class="diagram-frame">' +
        '<div class="diagram-toolbar">' +
          '<div class="diagram-toolbar-left">' + escHtml(title) + '</div>' +
          '<div class="diagram-toolbar-right">' +
            '<button class="btn btn-secondary btn-sm js-zoom-fit" type="button">Ajustar</button>' +
            '<button class="btn btn-secondary btn-sm js-zoom-out" type="button">−</button>' +
            '<span class="zoom-readout js-zoom-val">Ajuste</span>' +
            '<button class="btn btn-secondary btn-sm js-zoom-in" type="button">+</button>' +
            '<button class="btn btn-secondary btn-sm js-expand-svg" type="button">Pantalla completa</button>' +
            '<button class="btn btn-primary btn-sm js-download-svg" type="button">Descargar SVG</button>' +
          '</div>' +
        '</div>' +
        '<div class="diagram-canvas fit-mode js-stage">' + svgString + '</div>' +
      '</div>'
    );
  }

  function attachDiagramEvents(container) {
    container.querySelectorAll('.diagram-frame').forEach(function (frame) {
      var stage = frame.querySelector('.js-stage');
      var readout = frame.querySelector('.js-zoom-val');
      var svg = stage ? stage.querySelector('svg') : null;
      if (!stage || !svg) return;

      var vbAttr = (svg.getAttribute('viewBox') || '0 0 1000 600').split(/\s+/);
      var vbW = parseFloat(vbAttr[2]) || 1000;
      var currentScale = 0; // 0 significa fit-mode

      function applyZoom(scale) {
        currentScale = scale;
        if (scale <= 0) {
          stage.classList.add('fit-mode');
          stage.classList.remove('zoom-mode');
          svg.style.width = '';
          svg.style.height = '';
          if (readout) readout.textContent = 'Ajuste';
        } else {
          stage.classList.remove('fit-mode');
          stage.classList.add('zoom-mode');
          svg.style.width = Math.round(vbW * scale) + 'px';
          svg.style.height = 'auto';
          if (readout) readout.textContent = Math.round(scale * 100) + '%';
        }
      }

      frame.querySelector('.js-zoom-fit').addEventListener('click', function () { applyZoom(0); });
      frame.querySelector('.js-zoom-in').addEventListener('click', function () {
        var next = currentScale <= 0 ? 1.15 : Math.min(2.4, currentScale + 0.2);
        applyZoom(next);
      });
      frame.querySelector('.js-zoom-out').addEventListener('click', function () {
        if (currentScale <= 0) {
          applyZoom(0.75);
        } else if (currentScale - 0.2 <= 0.65) {
          applyZoom(0);
        } else {
          applyZoom(currentScale - 0.2);
        }
      });
      frame.querySelector('.js-download-svg').addEventListener('click', function () {
        var title = frame.querySelector('.diagram-toolbar-left').textContent || 'diagrama';
        downloadSvgString(svg.outerHTML, title.toLowerCase().replace(/[^a-z0-9]+/gi, '-') + '.svg');
      });
      frame.querySelector('.js-expand-svg').addEventListener('click', function () {
        var title = frame.querySelector('.diagram-toolbar-left').textContent || 'Diagrama';
        openDiagramModal(title, svg.outerHTML);
      });

      // Pan en zoom-mode
      var isDown = false, startX = 0, startY = 0, scrollL = 0, scrollT = 0;
      stage.addEventListener('mousedown', function (e) {
        if (!stage.classList.contains('zoom-mode')) return;
        isDown = true;
        startX = e.pageX - stage.offsetLeft;
        startY = e.pageY - stage.offsetTop;
        scrollL = stage.scrollLeft;
        scrollT = stage.scrollTop;
      });
      stage.addEventListener('mouseleave', function () { isDown = false; });
      stage.addEventListener('mouseup', function () { isDown = false; });
      stage.addEventListener('mousemove', function (e) {
        if (!isDown) return;
        e.preventDefault();
        stage.scrollLeft = scrollL - (e.pageX - stage.offsetLeft - startX);
        stage.scrollTop = scrollT - (e.pageY - stage.offsetTop - startY);
      });
    });
  }

  function downloadSvgString(svgStr, filename) {
    var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function openDiagramModal(title, svgStr) {
    state.modalZoom = 0;
    state.modalSvg = svgStr;
    document.getElementById('diagram-modal-title').textContent = title;
    var body = document.getElementById('diagram-modal-body');
    body.className = 'modal-body modal-diagram-canvas fit-mode';
    body.innerHTML = svgStr;
    document.getElementById('modal-zoom-readout').textContent = 'Ajuste';
    document.getElementById('diagram-modal').hidden = false;
  }

  // ========================================================================
  // VISTA 0: NOTACIÓN OFICIAL (UAH)
  // ========================================================================
  function renderNotacion() {
    var sec = document.getElementById('view-notacion');
    sec.innerHTML =
      '<div class="doc-header">' +
        '<div>' +
          '<h1>Notación Oficial BBDD01 (Universidad de Alcalá)</h1>' +
          '<p>Convenciones gráficas y reglas de traducción E-R a Modelo Relacional empleadas en toda la asignatura.</p>' +
        '</div>' +
      '</div>' +
      buildDiagramFrameHTML('Referencia gráfica MER, MERE y Cardinalidades (Silberschatz / UAH)', BBDD.renderNotationCheatSheet()) +
      '<div class="grid-2 mt-2">' +
        '<div class="section-card">' +
          '<h3>Reglas de traducción E-R a Relacional (S06)</h3>' +
          '<ol class="small">' +
            '<li><strong>Entidad fuerte:</strong> una tabla con sus atributos simples; PK subrayada al inicio.</li>' +
            '<li><strong>Entidad débil:</strong> tabla con atributos propios + PK de la entidad propietaria. PK = (PK propietaria, discriminante).</li>' +
            '<li><strong>Atributo compuesto:</strong> columnas separadas por cada componente simple (no se crea columna para el compuesto).</li>' +
            '<li><strong>Atributo multivaluado:</strong> tabla nueva con (PK entidad, atributo) como clave primaria compuesta.</li>' +
            '<li><strong>Atributo calculado:</strong> no se almacena (salvo optimización justificada).</li>' +
            '<li><strong>Relación 1:1:</strong> propagar PK del lado parcial al lado total (o fusionar si ambas son totales).</li>' +
            '<li><strong>Relación 1:N:</strong> la PK del lado 1 pasa como clave ajena (FK) a la tabla del lado N.</li>' +
            '<li><strong>Relación M:N o n-aria:</strong> nueva tabla cuya PK es la unión de las PKs participantes + atributos descriptivos.</li>' +
            '<li><strong>Generalización / Especialización:</strong> tabla padre + tablas hijas con PK del padre (o solo hijas si es disjunta y total).</li>' +
            '<li><strong>Agregación:</strong> se usa directamente la tabla generada por la relación definidora.</li>' +
          '</ol>' +
        '</div>' +
        '<div class="section-card">' +
          '<h3>Errores frecuentes a evitar</h3>' +
          '<div class="callout callout-danger small">' +
            '<strong>Sentido de las flechas en 1:N</strong>' +
            'La flecha siempre apunta hacia el lado 1 (<code>Persona ◀━━ Posee ━━ Automóvil</code>). En entidad débil, la flecha apunta del doble rombo hacia la entidad fuerte.' +
          '</div>' +
          '<div class="callout callout-warn small">' +
            '<strong>Inclusión / Exclusión vs. Inclusividad / Exclusividad</strong>' +
            '{Inclusión} y {Exclusión} comparan tuplas completas entre dos relaciones (2 entidades). Inclusividad y Exclusividad restringen la participación de 1 sola entidad común.' +
          '</div>' +
          '<div class="callout small">' +
            '<strong>Claves de históricos</strong>' +
            'Si una relación N:M permite repetirse en fechas distintas (alquileres, préstamos, épocas de trabajo), <code>fecha_inicio</code> debe formar parte de la PK. Si solo se guarda la última ocurrencia, NO va en la PK.' +
          '</div>' +
        '</div>' +
      '</div>';

    attachDiagramEvents(sec);
  }

  // ========================================================================
  // VISTA 1: TEORÍA U1–U4 EN FLUJO CONTINUO TIPO PDF
  // ========================================================================
  function renderTeoria() {
    var sec = document.getElementById('view-teoria');
    var unitsHtml = BBDD.TEORIA_UNIDADES.map(function (u, idx) {
      var bloquesHtml = u.bloques.map(function (b) {
        return '<div class="section-card">' +
          '<h3>' + escHtml(b.titulo) + '</h3>' +
          '<div>' + b.html + '</div>' +
        '</div>';
      }).join('');

      return '<article class="chapter-block" id="teoria-' + u.id + '">' +
        '<h2 class="chapter-title">1.' + (idx + 1) + ' ' + escHtml(u.codigo + ' — ' + u.titulo) + '</h2>' +
        '<div class="chapter-meta">Fuente: ' + escHtml(u.fuente) + ' · ' + escHtml(u.resumen) + '</div>' +
        bloquesHtml +
      '</article>';
    }).join('');

    sec.innerHTML =
      '<div class="doc-header">' +
        '<div>' +
          '<h1>1. Teoría Completa (Unidades 1 a 4)</h1>' +
          '<p>Resumen estructurado fiel a las presentaciones de BBDD01 (UAH). Utiliza el índice lateral para saltar a cualquier unidad.</p>' +
        '</div>' +
      '</div>' +
      unitsHtml;

    // Activar calculadora de cierre α⁺ en U4
    var calcBtn = sec.querySelector('#df-calc-btn');
    if (calcBtn) {
      var runCalc = function () {
        var relStr = (sec.querySelector('#df-rel').value || '').toUpperCase().replace(/[^A-Z]/g, '');
        var alphaStr = (sec.querySelector('#df-alpha').value || '').toUpperCase().replace(/[^A-Z]/g, '');
        var fdsRaw = sec.querySelector('#df-fds').value || '';
        var outEl = sec.querySelector('#df-calc-output');

        var fds = fdsRaw.split(/[,;\n]+/).map(function (item) {
          var parts = item.split(/->|→/);
          if (parts.length !== 2) return null;
          return {
            lhs: parts[0].toUpperCase().replace(/[^A-Z]/g, ''),
            rhs: parts[1].toUpperCase().replace(/[^A-Z]/g, '')
          };
        }).filter(function (x) { return x && x.lhs && x.rhs; });

        var closure = new Set(alphaStr.split(''));
        var steps = [];
        var changed = true;
        while (changed) {
          changed = false;
          for (var i = 0; i < fds.length; i++) {
            var fd = fds[i];
            var allIn = fd.lhs.split('').every(function (ch) { return closure.has(ch); });
            if (allIn) {
              var added = [];
              fd.rhs.split('').forEach(function (ch) {
                if (!closure.has(ch)) {
                  closure.add(ch);
                  added.push(ch);
                  changed = true;
                }
              });
              if (added.length > 0) {
                steps.push('Aplicando <code>' + fd.lhs + ' → ' + fd.rhs + '</code> se añade <strong>' + added.join('') + '</strong> → parcial: <code>' + Array.from(closure).sort().join('') + '</code>');
              }
            }
          }
        }
        var finalSorted = Array.from(closure).sort().join('');
        var isSuperkey = relStr.length > 0 && relStr.split('').every(function (ch) { return closure.has(ch); });
        outEl.innerHTML =
          '<div class="callout callout-ok small">' +
            '<strong>Resultado: (' + escHtml(alphaStr) + ')⁺ = { ' + escHtml(finalSorted.split('').join(', ')) + ' }</strong>' +
            (relStr ? (isSuperkey ? '<span class="tag">Es superclave de R(' + escHtml(relStr) + ')</span>' : '<span class="tag">No es superclave de R(' + escHtml(relStr) + ')</span>') : '') +
            (steps.length ? '<ul class="mt-1"><li>' + steps.join('</li><li>') + '</li></ul>' : '<p class="mt-1">No se infiere ningún atributo adicional.</p>') +
          '</div>';
      };

      calcBtn.addEventListener('click', runCalc);
      sec.querySelector('#df-preset-2').addEventListener('click', function () {
        sec.querySelector('#df-rel').value = 'ABC';
        sec.querySelector('#df-alpha').value = 'A';
        sec.querySelector('#df-fds').value = 'A->BC, B->C, A->B, AB->C';
        runCalc();
      });
      runCalc();
    }
  }

  // ========================================================================
  // COMPONENTE COMÚN DE BLOQUE DE EJERCICIO (MER + RELACIONAL A ANCHO COMPLETO)
  // ========================================================================
  function renderExerciseSolutionHTML(ex, labelPrefix) {
    var erSvg = BBDD.renderERDiagram(ex.erSpec);
    var relSvg = BBDD.renderRelationalDiagram(ex.relSpec);
    var rowsHtml = ex.relacionalTexto.map(function (r) {
      return '<div class="rel-schema-row">' +
        '<div class="rel-schema-line"><span class="rel-table-name">' + escHtml(r.tabla) + '</span> (' + r.cols + ')</div>' +
        (r.fk ? '<div class="rel-fk-note">' + escHtml(r.fk) + '</div>' : '') +
      '</div>';
    }).join('');

    return (
      '<div class="grid-2">' +
        '<div class="callout small" style="margin:0">' +
          '<strong>Decisiones de diseño</strong>' +
          '<ul>' + ex.analisis.map(function (a) { return '<li>' + escHtml(a) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="callout callout-danger small" style="margin:0">' +
          '<strong>Posibles errores de examen</strong>' +
          '<ul>' + ex.trampasExamen.map(function (t) { return '<li>' + escHtml(t) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="exercise-subheading">Modelo Entidad-Relación (Notación UAH)</div>' +
      buildDiagramFrameHTML(labelPrefix + ' — Diagrama MER / MERE: ' + ex.titulo, erSvg) +
      '<div class="exercise-subheading">Modelo Relacional (Esquema gráfico y notación textual)</div>' +
      buildDiagramFrameHTML(labelPrefix + ' — Diagrama Relacional: ' + ex.titulo, relSvg) +
      '<div class="rel-table-list">' + rowsHtml + '</div>'
    );
  }

  // ========================================================================
  // VISTA 2: TODOS LOS 10 EJERCICIOS DE CLASE EN UNA MISMA PESTAÑA
  // ========================================================================
  function renderEjerciciosClase() {
    var sec = document.getElementById('view-ejercicios');
    var listHtml = BBDD.EJERCICIOS_ER.map(function (ex) {
      var tags = ex.conceptos.map(function (c) { return '<span class="tag">' + escHtml(c) + '</span>'; }).join(' ');
      return (
        '<article class="exercise-article" id="clase-' + ex.id + '">' +
          '<div class="exercise-head">' +
            '<div>' +
              '<h2><span class="exercise-num">2.' + ex.numero + '</span>' + escHtml(ex.titulo) + '</h2>' +
              '<div class="exercise-source">' + escHtml(ex.fuente) + ' · Nivel: ' + escHtml(ex.nivel) + '</div>' +
            '</div>' +
            '<div class="flex-row">' + tags + '</div>' +
          '</div>' +
          '<pre class="exercise-enunciado">' + escHtml(ex.enunciado) + '</pre>' +
          renderExerciseSolutionHTML(ex, '2.' + ex.numero) +
        '</article>'
      );
    }).join('');

    sec.innerHTML =
      '<div class="doc-header">' +
        '<div>' +
          '<h1>2. Ejercicios de Clase (1–10)</h1>' +
          '<p>Todos los ejercicios de las presentaciones de teoría resueltos con su Modelo E-R / E-R Extendido y su Modelo Relacional completo.</p>' +
        '</div>' +
      '</div>' +
      listHtml;

    attachDiagramEvents(sec);
  }

  // ========================================================================
  // VISTA 3: CONSULTAS SQL Y ÁLGEBRA RELACIONAL
  // ========================================================================
  function renderSQL() {
    var sec = document.getElementById('view-sql');
    var cats = ['Todas', 'Básicas', 'Joins', 'Conjuntos', 'Agregación', 'Subconsultas', 'DML/Vistas'];
    var filterPills = cats.map(function (c) {
      var act = state.sqlFilter === c ? ' btn-primary' : ' btn-secondary';
      return '<button class="btn btn-sm' + act + '" data-sql-cat="' + c + '" type="button">' + c + '</button>';
    }).join('');

    function buildQueryGroup(anchorId, title, subtitle, list) {
      var filtered = state.sqlFilter === 'Todas'
        ? list
        : list.filter(function (q) { return q.categoria === state.sqlFilter; });

      var cards = filtered.map(function (q) {
        var hiddenCls = state.sqlHideSolutions ? ' hidden-solution' : '';
        return '<div class="query-card" data-qid="' + q.id + '">' +
          '<div class="query-header">' +
            '<div>' +
              '<span class="tag">' + escHtml(q.numero) + '</span> ' +
              '<span class="tag">' + escHtml(q.categoria) + '</span>' +
              '<div class="query-title">' + escHtml(q.enunciado) + '</div>' +
            '</div>' +
            (state.sqlHideSolutions ? '<button class="btn btn-secondary btn-sm js-reveal-one" type="button">Mostrar solución</button>' : '') +
          '</div>' +
          '<div class="query-solution' + hiddenCls + '">' +
            '<div>' +
              '<div class="query-col-label">Álgebra Relacional</div>' +
              '<div class="ar-box">' + q.ar + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="query-col-label">Consulta SQL</div>' +
              '<pre class="sql-pre"><code>' + highlightSQL(q.sql) + '</code></pre>' +
            '</div>' +
          '</div>' +
          (q.nota ? '<div class="callout callout-warn small mt-1 js-note' + hiddenCls + '"><strong>Nota:</strong>' + escHtml(q.nota) + '</div>' : '') +
        '</div>';
      }).join('');

      return '<article class="chapter-block" id="' + anchorId + '">' +
        '<h2 class="chapter-title">' + escHtml(title) + '</h2>' +
        '<div class="chapter-meta">' + escHtml(subtitle) + '</div>' +
        (cards || '<div class="section-card small text-muted">Sin consultas en la categoría seleccionada para este bloque.</div>') +
      '</article>';
    }

    sec.innerHTML =
      '<div class="doc-header">' +
        '<div>' +
          '<h1>3. Consultas SQL y Álgebra Relacional</h1>' +
          '<p>Las 28 consultas de la BD de Profesores junto con 6 patrones de examen de la BD Bancaria (U3.2 y U3.3).</p>' +
        '</div>' +
        '<button class="btn ' + (state.sqlHideSolutions ? 'btn-primary' : 'btn-secondary') + '" id="toggle-sql-hide" type="button">' +
          (state.sqlHideSolutions ? 'Mostrar todas las soluciones' : 'Ocultar soluciones (practicar)') +
        '</button>' +
      '</div>' +

      '<div class="flex-row mb-1 filter-bar" style="margin-bottom:18px">' +
        '<span class="small text-muted">Filtrar por tipo:</span> ' + filterPills +
      '</div>' +

      '<article class="chapter-block" id="sql-ddl">' +
        '<h2 class="chapter-title">3.1 Esquema DDL de referencia — Base de Datos de Profesores</h2>' +
        '<div class="chapter-meta">Nota: Profesores.Nombre y Asignaturas.Nombre comparten nombre de atributo; en Álgebra Relacional usa θ-join o renombramiento ρ.</div>' +
        '<pre class="sql-pre"><code>' + highlightSQL(BBDD.PROFESORES_DDL) + '</code></pre>' +
      '</article>' +

      buildQueryGroup('sql-ap23', '3.2 Profesores — Apartados 2 y 3 (10 consultas AR + SQL)', 'Consultas básicas, patrones LIKE, θ-join, intersección, unión, outer join y diferencia.', BBDD.CONSULTAS_PROFESORES_AP23) +
      buildQueryGroup('sql-ap4', '3.3 Profesores — Apartado 4 (18 consultas SQL y equivalente AR)', 'Incluye LEFT JOIN + COUNT(col), HAVING, DML con integridad referencial, vistas y máximos con empate.', BBDD.CONSULTAS_PROFESORES_AP4) +
      buildQueryGroup('sql-banca', '3.4 Patrones de Examen — Base de Datos Bancaria (6 patrones)', 'División relacional, máximo sin agregación con ρ, SOME/ALL, WITH, CASE y UNIQUE.', BBDD.PATRONES_BANCA);

    sec.querySelector('#toggle-sql-hide').addEventListener('click', function () {
      state.sqlHideSolutions = !state.sqlHideSolutions;
      renderSQL();
    });
    sec.querySelectorAll('[data-sql-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.sqlFilter = b.getAttribute('data-sql-cat');
        renderSQL();
      });
    });
    sec.querySelectorAll('.js-reveal-one').forEach(function (b) {
      b.addEventListener('click', function () {
        var card = b.closest('.query-card');
        var sol = card.querySelector('.query-solution');
        var note = card.querySelector('.js-note');
        if (sol) sol.classList.toggle('hidden-solution');
        if (note) note.classList.toggle('hidden-solution');
        b.textContent = sol && sol.classList.contains('hidden-solution') ? 'Mostrar solución' : 'Ocultar solución';
      });
    });
  }

  // ========================================================================
  // VISTA 4: 10 EJERCICIOS ADICIONALES DESDE CERO (CON BOTÓN MOSTRAR RESPUESTA)
  // ========================================================================
  function renderPractica() {
    var sec = document.getElementById('view-practica');
    var allOpen = BBDD.EJERCICIOS_PRACTICA.every(function (ex) { return !!state.practicaOpen[ex.id]; });

    var listHtml = BBDD.EJERCICIOS_PRACTICA.map(function (ex) {
      var isOpen = !!state.practicaOpen[ex.id];
      var tags = ex.conceptos.map(function (c) { return '<span class="tag">' + escHtml(c) + '</span>'; }).join(' ');
      return (
        '<article class="exercise-article" id="prac-' + ex.id + '">' +
          '<div class="exercise-head">' +
            '<div>' +
              '<h2><span class="exercise-num">4.' + ex.numero + '</span>' + escHtml(ex.titulo) + '</h2>' +
              '<div class="exercise-source">Ejercicio adicional inédito · Nivel: ' + escHtml(ex.nivel) + '</div>' +
            '</div>' +
            '<div class="flex-row">' +
              tags +
              '<button class="btn ' + (isOpen ? 'btn-secondary' : 'btn-primary') + ' js-toggle-sol" data-pid="' + ex.id + '" type="button">' +
                (isOpen ? 'Ocultar solución' : 'Mostrar solución') +
              '</button>' +
            '</div>' +
          '</div>' +
          '<pre class="exercise-enunciado">' + escHtml(ex.enunciado) + '</pre>' +
          '<div class="solution-panel" id="sol-' + ex.id + '"' + (isOpen ? '' : ' hidden') + '>' +
            (isOpen ? renderExerciseSolutionHTML(ex, '4.' + ex.numero) : '') +
          '</div>' +
        '</article>'
      );
    }).join('');

    sec.innerHTML =
      '<div class="doc-header">' +
        '<div>' +
          '<h1>4. Ejercicios Adicionales de Práctica (1–10)</h1>' +
          '<p>10 supuestos inéditos de MER y MERE con su Modelo Relacional completo. Intenta resolver el diagrama en papel antes de desplegar la solución.</p>' +
        '</div>' +
        '<button class="btn btn-secondary" id="toggle-all-practica" type="button">' +
          (allOpen ? 'Ocultar todas las soluciones' : 'Mostrar todas las soluciones') +
        '</button>' +
      '</div>' +
      listHtml;

    sec.querySelectorAll('.js-toggle-sol').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-pid');
        state.practicaOpen[pid] = !state.practicaOpen[pid];
        var ex = BBDD.EJERCICIOS_PRACTICA.find(function (item) { return item.id === pid; });
        var panel = sec.querySelector('#sol-' + pid);
        if (state.practicaOpen[pid]) {
          panel.innerHTML = renderExerciseSolutionHTML(ex, '4.' + ex.numero);
          panel.hidden = false;
          btn.textContent = 'Ocultar solución';
          btn.classList.remove('btn-primary');
          btn.classList.add('btn-secondary');
          attachDiagramEvents(panel);
        } else {
          panel.hidden = true;
          panel.innerHTML = '';
          btn.textContent = 'Mostrar solución';
          btn.classList.remove('btn-secondary');
          btn.classList.add('btn-primary');
        }
      });
    });

    sec.querySelector('#toggle-all-practica').addEventListener('click', function () {
      var targetState = !allOpen;
      BBDD.EJERCICIOS_PRACTICA.forEach(function (ex) {
        state.practicaOpen[ex.id] = targetState;
      });
      renderPractica();
    });

    attachDiagramEvents(sec);
  }

  // ========================================================================
  // VISTA 5: TEST TEÓRICO (56 PREGUNTAS)
  // ========================================================================
  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function startQuiz(unitFilter, countLimit, onlyWrong) {
    var pool = BBDD.PREGUNTAS_TEST.slice();
    if (onlyWrong && state.wrongQuestionIds.length) {
      pool = pool.filter(function (q) { return state.wrongQuestionIds.indexOf(q.id) !== -1; });
    } else if (unitFilter && unitFilter !== 'ALL') {
      pool = pool.filter(function (q) { return q.unidad === unitFilter; });
    }
    pool = shuffle(pool);
    if (countLimit && countLimit !== 'ALL') {
      pool = pool.slice(0, Number(countLimit));
    }

    var items = pool.map(function (q) {
      var indexed = q.opciones.map(function (text, idx) {
        return { text: text, isCorrect: idx === q.correcta };
      });
      return {
        raw: q,
        opciones: shuffle(indexed),
        selectedIdx: null
      };
    });

    state.quiz = { items: items, current: 0, finished: false };
    renderTest();
  }

  function renderTest() {
    var sec = document.getElementById('view-test');

    if (!state.quiz) {
      var wrongCount = state.wrongQuestionIds.length;
      sec.innerHTML =
        '<div class="doc-header">' +
          '<div>' +
            '<h1>5. Test Teórico (56 preguntas)</h1>' +
            '<p>Banco de preguntas extraído literalmente de las presentaciones (22 de U1 Introducción, 12 de U2, 12 de U3 y 10 de U4).</p>' +
          '</div>' +
        '</div>' +
        '<div class="section-card">' +
          '<h3>Configuración</h3>' +
          '<div class="grid-3 mt-1">' +
            '<div>' +
              '<label class="small" style="font-weight:600;display:block;margin-bottom:4px">Unidad</label>' +
              '<select id="quiz-unit" class="form-select" style="width:100%">' +
                '<option value="ALL">Todas las unidades (56)</option>' +
                '<option value="U1">Solo U1: Introducción (22)</option>' +
                '<option value="U2">Solo U2: MER y MERE (12)</option>' +
                '<option value="U3">Solo U3: Relacional, AR y SQL (12)</option>' +
                '<option value="U4">Solo U4: Integridad y DF (10)</option>' +
              '</select>' +
            '</div>' +
            '<div>' +
              '<label class="small" style="font-weight:600;display:block;margin-bottom:4px">Número de preguntas</label>' +
              '<select id="quiz-count" class="form-select" style="width:100%">' +
                '<option value="10">10 preguntas</option>' +
                '<option value="20" selected>20 preguntas</option>' +
                '<option value="ALL">Todas las del bloque</option>' +
              '</select>' +
            '</div>' +
            '<div style="display:flex;align-items:flex-end">' +
              '<button class="btn btn-primary btn-block" id="start-quiz-btn" type="button">Iniciar test</button>' +
            '</div>' +
          '</div>' +
          (wrongCount > 0
            ? '<div class="callout callout-warn mt-2 flex-row justify-between">' +
                '<span>Preguntas falladas en el último intento: <strong>' + wrongCount + '</strong></span>' +
                '<button class="btn btn-secondary btn-sm" id="retry-wrong-btn" type="button">Repetir falladas</button>' +
              '</div>'
            : '') +
        '</div>';

      sec.querySelector('#start-quiz-btn').addEventListener('click', function () {
        startQuiz(sec.querySelector('#quiz-unit').value, sec.querySelector('#quiz-count').value, false);
      });
      var retryBtn = sec.querySelector('#retry-wrong-btn');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () { startQuiz('ALL', 'ALL', true); });
      }
      return;
    }

    if (state.quiz.finished) {
      var hits = 0;
      var newWrongs = [];
      state.quiz.items.forEach(function (it) {
        var chosen = it.selectedIdx != null ? it.opciones[it.selectedIdx] : null;
        if (chosen && chosen.isCorrect) hits++;
        else newWrongs.push(it.raw.id);
      });
      var total = state.quiz.items.length;
      var score10 = total ? (hits / total) * 10 : 0;
      state.wrongQuestionIds = newWrongs;

      var reviewHtml = state.quiz.items.map(function (it, i) {
        var chosen = it.selectedIdx != null ? it.opciones[it.selectedIdx] : null;
        var ok = chosen && chosen.isCorrect;
        var correctOpt = it.opciones.find(function (o) { return o.isCorrect; });
        return '<div class="callout ' + (ok ? 'callout-ok' : 'callout-danger') + ' small">' +
          '<strong>' + (i + 1) + '. [' + it.raw.unidad + ' · ' + escHtml(it.raw.ref) + '] ' + escHtml(it.raw.pregunta) + '</strong>' +
          '<div>Respuesta seleccionada: ' + (chosen ? escHtml(chosen.text) : 'Sin responder') + '</div>' +
          (!ok ? '<div><strong>Respuesta correcta:</strong> ' + escHtml(correctOpt.text) + '</div>' : '') +
          '<div class="text-muted mt-1">' + escHtml(it.raw.explicacion) + '</div>' +
        '</div>';
      }).join('');

      sec.innerHTML =
        '<div class="doc-header">' +
          '<div>' +
            '<h1>Resultado: ' + score10.toFixed(1) + ' / 10</h1>' +
            '<p>Aciertos: ' + hits + ' de ' + total + '.</p>' +
          '</div>' +
          '<div class="flex-row">' +
            '<button class="btn btn-primary" id="quiz-new-btn" type="button">Nueva prueba</button>' +
            (newWrongs.length ? '<button class="btn btn-secondary" id="quiz-retry-wrong-btn" type="button">Repetir ' + newWrongs.length + ' falladas</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="section-card"><h3>Revisión</h3>' + reviewHtml + '</div>';

      sec.querySelector('#quiz-new-btn').addEventListener('click', function () { state.quiz = null; renderTest(); });
      var rw = sec.querySelector('#quiz-retry-wrong-btn');
      if (rw) rw.addEventListener('click', function () { startQuiz('ALL', 'ALL', true); });
      return;
    }

    var qItem = state.quiz.items[state.quiz.current];
    var totalQ = state.quiz.items.length;
    var answered = qItem.selectedIdx !== null;
    var pct = Math.round(((state.quiz.current + (answered ? 1 : 0)) / totalQ) * 100);
    var letters = ['A', 'B', 'C', 'D'];

    var optsHtml = qItem.opciones.map(function (opt, idx) {
      var cls = 'quiz-option';
      if (answered) {
        if (opt.isCorrect) cls += ' correct';
        else if (idx === qItem.selectedIdx) cls += ' wrong';
      }
      return '<button class="' + cls + '" data-opt-idx="' + idx + '" type="button"' + (answered ? ' disabled' : '') + '>' +
        '<span class="quiz-letter">' + letters[idx] + '</span>' +
        '<span>' + escHtml(opt.text) + '</span>' +
      '</button>';
    }).join('');

    var feedbackHtml = '';
    if (answered) {
      var isRight = qItem.opciones[qItem.selectedIdx].isCorrect;
      feedbackHtml =
        '<div class="callout ' + (isRight ? 'callout-ok' : 'callout-danger') + ' small">' +
          '<strong>' + (isRight ? 'Correcto' : 'Incorrecto') + '</strong>' +
          escHtml(qItem.raw.explicacion) +
        '</div>';
    }

    sec.innerHTML =
      '<div class="doc-header">' +
        '<div>' +
          '<h1>Pregunta ' + (state.quiz.current + 1) + ' de ' + totalQ + '</h1>' +
          '<p>' + escHtml(qItem.raw.unidad + ' · ' + qItem.raw.ref) + '</p>' +
        '</div>' +
        '<button class="btn btn-ghost btn-sm" id="abort-quiz-btn" type="button">Cancelar</button>' +
      '</div>' +
      '<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="section-card">' +
        '<h3 style="margin-top:0">' + escHtml(qItem.raw.pregunta) + '</h3>' +
        '<div class="quiz-options">' + optsHtml + '</div>' +
        feedbackHtml +
        '<div class="flex-row justify-between mt-2">' +
          '<button class="btn btn-secondary" id="prev-q-btn" type="button"' + (state.quiz.current === 0 ? ' disabled' : '') + '>Anterior</button>' +
          (state.quiz.current < totalQ - 1
            ? '<button class="btn btn-primary" id="next-q-btn" type="button">Siguiente</button>'
            : '<button class="btn btn-primary" id="finish-q-btn" type="button">Finalizar</button>') +
        '</div>' +
      '</div>';

    sec.querySelectorAll('[data-opt-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        qItem.selectedIdx = Number(btn.getAttribute('data-opt-idx'));
        renderTest();
      });
    });
    sec.querySelector('#abort-quiz-btn').addEventListener('click', function () { state.quiz = null; renderTest(); });
    sec.querySelector('#prev-q-btn').addEventListener('click', function () {
      if (state.quiz.current > 0) { state.quiz.current--; renderTest(); }
    });
    var nextBtn = sec.querySelector('#next-q-btn');
    if (nextBtn) nextBtn.addEventListener('click', function () { state.quiz.current++; renderTest(); });
    var finBtn = sec.querySelector('#finish-q-btn');
    if (finBtn) finBtn.addEventListener('click', function () { state.quiz.finished = true; renderTest(); });
  }

  // ========================================================================
  // BUSCADOR GLOBAL
  // ========================================================================
  function setupSearch() {
    var input = document.getElementById('global-search');
    var resultsBox = document.getElementById('search-results');
    if (!input || !resultsBox) return;

    var index = [];
    BBDD.TEORIA_UNIDADES.forEach(function (u, idx) {
      u.bloques.forEach(function (b) {
        index.push({
          title: '1.' + (idx + 1) + ' ' + b.titulo,
          sub: 'Teoría · ' + u.titulo,
          action: function () { navigate('teoria', 'teoria-' + u.id); }
        });
      });
    });
    BBDD.EJERCICIOS_ER.forEach(function (ex) {
      index.push({
        title: '2.' + ex.numero + ' ' + ex.titulo,
        sub: 'Ejercicios de clase · ' + ex.conceptos.join(', '),
        action: function () { navigate('ejercicios', 'clase-' + ex.id); }
      });
    });
    BBDD.EJERCICIOS_PRACTICA.forEach(function (ex) {
      index.push({
        title: '4.' + ex.numero + ' ' + ex.titulo,
        sub: 'Ejercicios adicionales · ' + ex.conceptos.join(', '),
        action: function () { navigate('practica', 'prac-' + ex.id); }
      });
    });
    BBDD.CONSULTAS_PROFESORES_AP23.forEach(function (q) {
      index.push({
        title: q.numero + ': ' + q.enunciado,
        sub: 'SQL y Álgebra Relacional',
        action: function () { navigate('sql', 'sql-ap23'); }
      });
    });
    BBDD.CONSULTAS_PROFESORES_AP4.forEach(function (q) {
      index.push({
        title: q.numero + ': ' + q.enunciado,
        sub: 'SQL y Álgebra Relacional',
        action: function () { navigate('sql', 'sql-ap4'); }
      });
    });
    BBDD.PATRONES_BANCA.forEach(function (q) {
      index.push({
        title: q.numero + ': ' + q.enunciado,
        sub: 'Patrones Banca U3',
        action: function () { navigate('sql', 'sql-banca'); }
      });
    });

    input.addEventListener('input', function () {
      var term = input.value.trim().toLowerCase();
      if (term.length < 2) { resultsBox.hidden = true; return; }
      var matches = index.filter(function (item) {
        return item.title.toLowerCase().indexOf(term) !== -1 || item.sub.toLowerCase().indexOf(term) !== -1;
      }).slice(0, 12);

      if (!matches.length) {
        resultsBox.innerHTML = '<div class="search-result-item"><span class="small text-muted">Sin resultados</span></div>';
        resultsBox.hidden = false;
        return;
      }

      resultsBox.innerHTML = matches.map(function (m, idx) {
        return '<button class="search-result-item" data-sidx="' + idx + '" type="button">' +
          '<div class="search-result-title">' + escHtml(m.title) + '</div>' +
          '<div class="search-result-sub">' + escHtml(m.sub) + '</div>' +
        '</button>';
      }).join('');
      resultsBox.hidden = false;

      resultsBox.querySelectorAll('[data-sidx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var m = matches[Number(btn.getAttribute('data-sidx'))];
          resultsBox.hidden = true;
          input.value = '';
          m.action();
        });
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search-box')) resultsBox.hidden = true;
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
      }
      if (e.key === 'Escape') {
        resultsBox.hidden = true;
        var diagModal = document.getElementById('diagram-modal');
        if (diagModal && !diagModal.hidden) diagModal.hidden = true;
      }
    });
  }

  // ========================================================================
  // INICIALIZACIÓN
  // ========================================================================
  function init() {
    applyTheme(state.theme);
    setupSearch();

    document.getElementById('theme-toggle-btn').addEventListener('click', function () {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme);
      saveTheme(state.theme);
    });

    document.getElementById('open-sidebar-btn').addEventListener('click', function () {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-overlay').hidden = false;
    });
    document.getElementById('close-sidebar-btn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-overlay').addEventListener('click', closeMobileSidebar);

    var diagModal = document.getElementById('diagram-modal');
    function updateModalZoom(scale) {
      state.modalZoom = scale;
      var body = document.getElementById('diagram-modal-body');
      var svg = body.querySelector('svg');
      if (!svg) return;
      var vbAttr = (svg.getAttribute('viewBox') || '0 0 1000 600').split(/\s+/);
      var vbW = parseFloat(vbAttr[2]) || 1000;
      if (scale <= 0) {
        body.classList.add('fit-mode');
        svg.style.width = '';
        svg.style.height = '';
        document.getElementById('modal-zoom-readout').textContent = 'Ajuste';
      } else {
        body.classList.remove('fit-mode');
        svg.style.width = Math.round(vbW * scale) + 'px';
        svg.style.height = 'auto';
        document.getElementById('modal-zoom-readout').textContent = Math.round(scale * 100) + '%';
      }
    }

    document.getElementById('modal-zoom-fit').addEventListener('click', function () { updateModalZoom(0); });
    document.getElementById('modal-zoom-in').addEventListener('click', function () {
      updateModalZoom(state.modalZoom <= 0 ? 1.2 : Math.min(2.6, state.modalZoom + 0.25));
    });
    document.getElementById('modal-zoom-out').addEventListener('click', function () {
      if (state.modalZoom <= 0) updateModalZoom(0.8);
      else if (state.modalZoom - 0.25 <= 0.65) updateModalZoom(0);
      else updateModalZoom(state.modalZoom - 0.25);
    });
    document.getElementById('modal-download-svg').addEventListener('click', function () {
      if (state.modalSvg) downloadSvgString(state.modalSvg, 'diagrama-bbdd01.svg');
    });
    document.getElementById('close-diagram-btn').addEventListener('click', function () { diagModal.hidden = true; });
    diagModal.addEventListener('click', function (e) { if (e.target === diagModal) diagModal.hidden = true; });

    var hashRoute = (location.hash || '#notacion').replace('#', '');
    navigate(hashRoute);
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
