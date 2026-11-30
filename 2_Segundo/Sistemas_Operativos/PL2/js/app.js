(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});

  /* ==========================================================================
     Utilidades base y resaltador léxico propio (sin dependencias)
     ========================================================================== */

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightCode(rawCode, lang) {
    var escaped = escHtml(rawCode);
    var placeholders = [];
    function stash(html) {
      var id = '\u0001TOK' + placeholders.length + '\u0002';
      placeholders.push(html);
      return id;
    }

    if (lang === 'c') {
      // Comentarios bloque y línea
      escaped = escaped.replace(/\/\*[\s\S]*?\*\//g, function (m) {
        return stash('<span class="tok-cmt">' + m + '</span>');
      });
      escaped = escaped.replace(/\/\/[^\n]*/g, function (m) {
        return stash('<span class="tok-cmt">' + m + '</span>');
      });
      // Strings y chars
      escaped = escaped.replace(/&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;/g, function (m) {
        return stash('<span class="tok-str">' + m + '</span>');
      });
      escaped = escaped.replace(/'(?:\\.|[^'])*?'/g, function (m) {
        return stash('<span class="tok-str">' + m + '</span>');
      });
      // Directivas de preprocesador
      escaped = escaped.replace(/^#[ \t]*[a-zA-Z_]+[^\n]*/gm, function (m) {
        return stash('<span class="tok-pp">' + m + '</span>');
      });
      // Palabras clave C y tipos POSIX frecuentes
      escaped = escaped.replace(
        /\b(int|char|void|const|static|struct|return|if|else|for|while|do|break|continue|sizeof|pid_t|ssize_t|size_t|sigset_t|NULL|EXIT_SUCCESS|EXIT_FAILURE|STDIN_FILENO|STDOUT_FILENO|STDERR_FILENO|O_RDONLY|O_WRONLY|O_CREAT|O_TRUNC|WNOHANG|SA_RESTART|SA_NODEFER|SIG_IGN|SIG_DFL|SIGCHLD|SIGALRM|SIGINT|SIGPIPE|SIGKILL|SIGSTOP|SIGTERM|EINTR|EPIPE|BUFSIZ)\b/g,
        '<span class="tok-kw">$1</span>'
      );
      // Llamadas POSIX / funciones clave
      escaped = escaped.replace(
        /\b(fork|execvp|execlp|execv|execl|execle|execve|wait|waitpid|exit|_exit|pipe|dup|dup2|close|open|read|write|sigaction|sigemptyset|sigsuspend|kill|alarm|pause|perror|printf|strcmp|strlen|strdup|strsep|strtok|malloc|free|WIFEXITED|WEXITSTATUS|parser_orden|parser_pipes|free_argumentos|free_ordenes_pipes|ejecutar_orden|ejecutar_linea_ordenes|crear_pipes|redirec_entrada|redirec_salida|imprimir_prompt|leer_linea_ordenes|es_ord_interna|ejecutar_ord_interna)\b(?=\s*\()/g,
        '<span class="tok-fn">$1</span>'
      );
      // Números
      escaped = escaped.replace(/\b(0x[0-9a-fA-F]+|0[0-7]+|\d+)\b/g, '<span class="tok-num">$1</span>');
    } else if (lang === 'makefile') {
      escaped = escaped.replace(/#[^\n]*/g, function (m) {
        return stash('<span class="tok-cmt">' + m + '</span>');
      });
      escaped = escaped.replace(/\$\([A-Za-z0-9_]+\)/g, function (m) {
        return stash('<span class="tok-pp">' + m + '</span>');
      });
      escaped = escaped.replace(/^([A-Za-z0-9_.\-]+)(?=\s*:)/gm, '<span class="tok-kw">$1</span>');
      escaped = escaped.replace(/^([A-Z_]+)(?=\s*=)/gm, '<span class="tok-fn">$1</span>');
    } else if (lang === 'bash') {
      escaped = escaped.replace(/#[^\n]*/g, function (m) {
        return stash('<span class="tok-cmt">' + m + '</span>');
      });
      escaped = escaped.replace(/&quot;[^&]*?&quot;/g, function (m) {
        return stash('<span class="tok-str">' + m + '</span>');
      });
      escaped = escaped.replace(/\b(gcc|make|gdb|ar|rm|ps|top|pstree|run|set|args|break|delete|clear|step|next|finish|continue|print|help|info|quit)\b/g, '<span class="tok-kw">$1</span>');
    }

    return escaped.replace(/\u0001TOK(\d+)\u0002/g, function (_, idx) {
      return placeholders[Number(idx)];
    });
  }

  function applySyntaxHighlighting(root) {
    var pres = (root || document).querySelectorAll('pre[data-lang]');
    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      if (pre.getAttribute('data-highlighted') === '1') continue;
      var codeEl = pre.querySelector('code');
      if (!codeEl) continue;
      var lang = pre.getAttribute('data-lang');
      codeEl.innerHTML = highlightCode(codeEl.textContent, lang);
      pre.setAttribute('data-highlighted', '1');
    }
  }

  /* ==========================================================================
     Navegación, Sidebar, Tema y Buscador Ctrl+K
     ========================================================================== */

  var VIEW_TITLES = {
    referencia: '0. Hoja de Referencia PL2',
    teoria: '1. Teoría por Unidades',
    ejercicios: '2. Ejercicios de Clase',
    catalogo: '3. Catálogo Técnico POSIX y C',
    practica: '4. Supuestos Estilo PL2',
    test: '5. Test Teórico Interactivo'
  };

  var activeView = 'referencia';
  var searchIndex = [];

  function setView(viewName, anchorId) {
    if (!VIEW_TITLES[viewName]) viewName = 'referencia';
    activeView = viewName;

    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) {
      var v = views[i];
      var match = v.id === 'view-' + viewName;
      v.hidden = !match;
      v.classList.toggle('active', match);
    }

    var links = document.querySelectorAll('.toc-link');
    for (var j = 0; j < links.length; j++) {
      links[j].classList.toggle('active', links[j].getAttribute('data-view') === viewName);
    }

    var sublists = document.querySelectorAll('.toc-sublist');
    for (var k = 0; k < sublists.length; k++) {
      var sub = sublists[k];
      sub.hidden = sub.id !== 'toc-sub-' + viewName;
    }

    var bc = document.getElementById('topbar-breadcrumb');
    if (bc) bc.textContent = VIEW_TITLES[viewName];

    closeMobileSidebar();

    if (anchorId) {
      var target = document.getElementById(anchorId);
      if (target) {
        setTimeout(function () {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function openMobileSidebar() {
    var sb = document.getElementById('sidebar');
    var ov = document.getElementById('sidebar-overlay');
    if (sb) sb.classList.add('open');
    if (ov) ov.hidden = false;
  }

  function closeMobileSidebar() {
    var sb = document.getElementById('sidebar');
    var ov = document.getElementById('sidebar-overlay');
    if (sb) sb.classList.remove('open');
    if (ov) ov.hidden = true;
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('ssoo-pl2-theme'); } catch (e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');

    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
      });
    }
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try { localStorage.setItem('ssoo-pl2-theme', theme); } catch (e) {}
    var icon = document.getElementById('theme-icon');
    var label = document.getElementById('theme-label');
    if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
    if (label) label.textContent = theme === 'dark' ? 'Modo claro' : 'Modo oscuro';
  }

  /* ==========================================================================
     Renderizado de Vista 0 (Referencia) y Vista 1 (Teoría + Simuladores)
     ========================================================================== */

  function renderReferencia() {
    var mount = document.getElementById('referencia-diagram-mount');
    if (mount) {
      var svg = SSOO.diagrams.renderDiagram({ type: 'reference-master' });
      mount.innerHTML = SSOO.diagrams.buildDiagramFrameHTML(
        'Mapa Maestro PL2: Ciclo GCC/Make/GDB · Procesos POSIX · Tuberías y Descriptores',
        svg
      );
    }
  }

  function buildWidgetHTML(widgetId) {
    if (widgetId === 'pipe-analyzer') {
      return (
        '<div class="df-calc-box" id="widget-pipe-analyzer">' +
          '<h4>Simulador interactivo: Analizador de Tuberías de N órdenes (Fase 7)</h4>' +
          '<p>Selecciona una orden compuesta o número de etapas para calcular tuberías, descriptores <code>(entrada, salida)</code>, llamadas a <code>dup2()</code> y cierres obligatorios.</p>' +
          '<div class="calc-presets">' +
            '<button type="button" class="preset-btn" data-pipe-cmd="ls | wc -l">ls | wc -l</button>' +
            '<button type="button" class="preset-btn" data-pipe-cmd="cat /etc/passwd | grep root | wc -l">cat /etc/passwd | grep root | wc -l</button>' +
            '<button type="button" class="preset-btn" data-pipe-cmd="cut -f5 -d: /etc/passwd | sort | uniq | wc -l">cut ... | sort | uniq | wc -l</button>' +
          '</div>' +
          '<div class="calc-controls">' +
            '<input id="pipe-cmd-input" class="calc-input" type="text" value="ls | wc -l" aria-label="Orden con tuberías" />' +
            '<button id="pipe-cmd-run" class="btn btn-primary" type="button">Analizar pipeline</button>' +
          '</div>' +
          '<div id="pipe-cmd-output" class="calc-output"></div>' +
        '</div>'
      );
    }

    if (widgetId === 'parser-sim') {
      return (
        '<div class="df-calc-box" id="widget-parser-sim">' +
          '<h4>Simulador interactivo: Traza de parser_orden() y Redirecciones (Fases 2, 3 y 6)</h4>' +
          '<p>Prueba cualquier orden para ver el array <code>args[]</code> generado por <code>parser_orden()</code>, los índices <code>indentrada</code> / <code>indsalida</code>, <code>background</code> y cómo se compacta <code>args[]</code> tras <code>redirec_entrada()</code>/<code>redirec_salida()</code>.</p>' +
          '<div class="calc-presets">' +
            '<button type="button" class="preset-btn" data-parser-cmd="ls -l > archivo &amp;">ls -l &gt; archivo &amp;</button>' +
            '<button type="button" class="preset-btn" data-parser-cmd="sort < /etc/passwd > ordenado_passwd &amp;">sort &lt; /etc/passwd &gt; ordenado_passwd &amp;</button>' +
            '<button type="button" class="preset-btn" data-parser-cmd="cut -f5 -d: /etc/passwd">cut -f5 -d: /etc/passwd</button>' +
            '<button type="button" class="preset-btn" data-parser-cmd="wc -l < /etc/passwd">wc -l &lt; /etc/passwd</button>' +
          '</div>' +
          '<div class="calc-controls">' +
            '<input id="parser-cmd-input" class="calc-input" type="text" value="ls -l > archivo &" aria-label="Orden para parser_orden" />' +
            '<button id="parser-cmd-run" class="btn btn-primary" type="button">Simular parser_orden()</button>' +
          '</div>' +
          '<div id="parser-cmd-output" class="calc-output"></div>' +
        '</div>'
      );
    }

    if (widgetId === 'pl2-score-calc') {
      return (
        '<div class="df-calc-box" id="widget-pl2-calc">' +
          '<h4>Calculadora oficial de nota · Prueba PL2 (-20% por fallo)</h4>' +
          '<p>Basada en <code>información_prueba2.md</code>: 8 preguntas tipo test (acierto +1, fallo -0,20, blanco 0) y 1 pregunta de respuesta corta.</p>' +
          '<div class="calc-controls">' +
            '<label>Aciertos test (0–8): <input id="pl2-ok" type="number" min="0" max="8" value="6" style="width:62px;padding:4px;"></label>' +
            '<label>Fallos test (0–8): <input id="pl2-err" type="number" min="0" max="8" value="1" style="width:62px;padding:4px;"></label>' +
            '<label>Nota pregunta corta (0–1): <input id="pl2-short" type="number" min="0" max="1" step="0.1" value="0.8" style="width:68px;padding:4px;"></label>' +
            '<button id="pl2-calc-btn" class="btn btn-primary" type="button">Calcular nota</button>' +
          '</div>' +
          '<div id="pl2-calc-output" class="calc-output"></div>' +
        '</div>'
      );
    }

    return '';
  }

  function renderTeoria() {
    var container = document.getElementById('teoria-container');
    var subToc = document.getElementById('toc-sub-teoria');
    if (!container || !subToc) return;

    var html = '';
    var tocHtml = '';

    SSOO.teoria.forEach(function (unit) {
      tocHtml += '<li><a class="toc-sublink" href="#' + unit.id + '">' + escHtml(unit.code + ' · ' + unit.title.replace(/^1\.\d+\s+Unidad\s+\d+\s+—\s+/, '')) + '</a></li>';
      html += '<section id="' + unit.id + '" class="chapter-block">';
      html += '<h2 class="chapter-title">' + escHtml(unit.title) + '</h2>';
      html += '<p class="chapter-meta">' + escHtml(unit.meta) + '</p>';

      unit.sections.forEach(function (sec) {
        html += '<article id="' + sec.id + '" class="section-card">';
        html += '<h3>' + escHtml(sec.title) + '</h3>';
        html += '<div class="section-source">Fuente: ' + escHtml(sec.source) + '</div>';
        html += sec.html;
        if (sec.diagram) {
          html += SSOO.diagrams.buildDiagramFrameHTML(sec.diagram.title, SSOO.diagrams.renderDiagram(sec.diagram.spec));
        }
        if (sec.widget) {
          html += buildWidgetHTML(sec.widget);
        }
        html += '</article>';

        searchIndex.push({
          view: 'teoria',
          anchor: sec.id,
          category: 'Teoría · ' + unit.code,
          title: sec.title,
          text: (unit.title + ' ' + sec.source + ' ' + sec.html).replace(/<[^>]+>/g, ' ')
        });
      });

      html += '</section>';
    });

    container.innerHTML = html;
    subToc.innerHTML = tocHtml;
    initTeoriaWidgets();
  }

  function initTeoriaWidgets() {
    // 1. Pipe Analyzer
    var pipeInput = document.getElementById('pipe-cmd-input');
    var pipeOut = document.getElementById('pipe-cmd-output');
    var pipeBtn = document.getElementById('pipe-cmd-run');

    function updatePipeWidget() {
      if (!pipeInput || !pipeOut) return;
      var raw = pipeInput.value.trim() || 'ls | wc -l';
      var parts = raw.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) {
        pipeOut.innerHTML = '<p class="callout callout-warn">Introduce al menos 2 órdenes separadas por <code>|</code> (ej. <code>ls | wc -l</code>).</p>';
        return;
      }
      var n = parts.length;
      var rows = '';
      var stages = [];
      var pipeNames = [];
      for (var i = 0; i < n; i++) {
        var ent = i === 0 ? '0 (STDIN)' : 'fds[' + (i - 1) + '][0]';
        var sal = i === n - 1 ? '1 (STDOUT)' : 'fds[' + i + '][1]';
        var dup = [];
        if (i > 0) dup.push('dup2(fds[' + (i - 1) + '][0], 0)');
        if (i < n - 1) dup.push('dup2(fds[' + i + '][1], 1)');
        rows += '<tr><td>Hijo ' + i + '</td><td><code>' + escHtml(parts[i]) + '</code></td><td><code>' + ent + '</code></td><td><code>' + sal + '</code></td><td><code>' + dup.join('; ') + '</code></td></tr>';
        stages.push({
          title: 'Hijo ' + i + (i === 0 ? ' (1ª)' : (i === n - 1 ? ' (Última)' : ' (Interm.)')),
          cmd: parts[i],
          fdNote: dup.join(' | '),
          tone: i === 0 ? 'blue' : (i === n - 1 ? 'purple' : 'teal')
        });
        if (i < n - 1) pipeNames.push('fds[' + i + ']');
      }

      var svg = n <= 4 ? SSOO.diagrams.renderDiagram({
        type: 'pipe-scene',
        showParent: true,
        parentLines: ['Padre: crear_pipes(' + n + ')', 'Cierra ' + (2 * (n - 1)) + ' descriptores fds[][]'],
        pipes: pipeNames,
        stages: stages
      }) : '';

      pipeOut.innerHTML =
        '<p><strong>Órdenes detectadas (<code>nordenes</code>):</strong> ' + n +
        ' · <strong>Tuberías (<code>crear_pipes</code>):</strong> ' + (n - 1) +
        ' · <strong>Procesos hijo (<code>fork</code>):</strong> ' + n +
        ' · <strong>Descriptores creados:</strong> ' + (2 * (n - 1)) + ' (todos cerrados en el padre tras lanzar los hijos).</p>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>Proceso</th><th>Orden</th><th>entrada</th><th>salida</th><th>Redirección dup2() en hijo</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        (svg ? SSOO.diagrams.buildDiagramFrameHTML('Esquema generado para: ' + raw, svg) : '');
    }

    if (pipeBtn) pipeBtn.addEventListener('click', updatePipeWidget);
    var pipePresets = document.querySelectorAll('[data-pipe-cmd]');
    for (var i = 0; i < pipePresets.length; i++) {
      pipePresets[i].addEventListener('click', function () {
        pipeInput.value = this.getAttribute('data-pipe-cmd');
        updatePipeWidget();
      });
    }
    updatePipeWidget();

    // 2. Parser_orden Simulator
    var pInput = document.getElementById('parser-cmd-input');
    var pOut = document.getElementById('parser-cmd-output');
    var pBtn = document.getElementById('parser-cmd-run');

    function updateParserWidget() {
      if (!pInput || !pOut) return;
      var raw = pInput.value.trim();
      if (!raw) return;
      var toks = raw.split(/\s+/).filter(Boolean);
      var bg = 0;
      if (toks.length && toks[toks.length - 1] === '&') {
        bg = 1;
        toks.pop();
      } else if (toks.length && toks[toks.length - 1].slice(-1) === '&' && toks[toks.length - 1].length > 1) {
        bg = 1;
        toks[toks.length - 1] = toks[toks.length - 1].slice(0, -1);
      }

      var indEnt = toks.indexOf('<');
      var indSal = toks.indexOf('>');
      if (indSal === -1) indSal = toks.indexOf('>>');
      if (indSal === -1) indSal = toks.indexOf('2>');

      var cleanArgs = toks.slice();
      var steps = [];
      // Procesar índice mayor primero para evitar desplazamiento
      if (indEnt !== -1 && indSal !== -1) {
        if (indSal > indEnt) {
          steps.push('1) Se procesa primero salida (índice mayor ' + indSal + ') con <code>redirec_salida()</code> &rarr; abre <code>' + escHtml(cleanArgs[indSal + 1] || '?') + '</code> y elimina posiciones ' + indSal + ' y ' + (indSal + 1) + '.');
          cleanArgs.splice(indSal, 2);
          steps.push('2) Se procesa entrada (índice ' + indEnt + ', intacto) con <code>redirec_entrada()</code> &rarr; abre <code>' + escHtml(cleanArgs[indEnt + 1] || '?') + '</code> y elimina posiciones ' + indEnt + ' y ' + (indEnt + 1) + '.');
          cleanArgs.splice(indEnt, 2);
        } else {
          steps.push('1) Se procesa primero entrada (índice mayor ' + indEnt + ') y luego salida (índice ' + indSal + ').');
          cleanArgs.splice(indEnt, 2);
          cleanArgs.splice(indSal, 2);
        }
      } else if (indEnt !== -1) {
        steps.push('1) <code>redirec_entrada()</code> abre <code>' + escHtml(cleanArgs[indEnt + 1] || '?') + '</code> (<code>O_RDONLY</code>) y elimina <code>&lt;</code> y el fichero de <code>args[]</code>.');
        cleanArgs.splice(indEnt, 2);
      } else if (indSal !== -1) {
        steps.push('1) <code>redirec_salida()</code> abre <code>' + escHtml(cleanArgs[indSal + 1] || '?') + '</code> (<code>O_WRONLY|O_CREAT|O_TRUNC</code>) y elimina <code>&gt;</code> y el fichero de <code>args[]</code>.');
        cleanArgs.splice(indSal, 2);
      } else {
        steps.push('Sin redirecciones de archivo: <code>args[]</code> pasa directamente a <code>execvp(args[0], args)</code>.');
      }

      var svg = SSOO.diagrams.renderDiagram({
        type: 'parser-array',
        orden: raw,
        tokens: toks,
        indentrada: indEnt,
        indsalida: indSal,
        background: bg
      });

      pOut.innerHTML =
        '<p><strong>Retorno de <code>parser_orden()</code>:</strong> <code>*indentrada = ' + indEnt + '</code> · <code>*indsalida = ' + indSal + '</code> · <code>*background = ' + bg + '</code></p>' +
        '<p><strong>Array final tras <code>redirec_*()</code> listo para <code>execvp()</code>:</strong> <code>{ ' +
        cleanArgs.map(function (t) { return '"' + escHtml(t) + '"'; }).concat(['NULL']).join(', ') + ' }</code></p>' +
        '<ul><li>' + steps.join('</li><li>') + '</li></ul>' +
        SSOO.diagrams.buildDiagramFrameHTML('Estructura devuelta por parser_orden("' + raw + '")', svg);
    }

    if (pBtn) pBtn.addEventListener('click', updateParserWidget);
    var pPresets = document.querySelectorAll('[data-parser-cmd]');
    for (var j = 0; j < pPresets.length; j++) {
      pPresets[j].addEventListener('click', function () {
        pInput.value = this.getAttribute('data-parser-cmd');
        updateParserWidget();
      });
    }
    updateParserWidget();

    // 3. PL2 Score Calculator
    var okIn = document.getElementById('pl2-ok');
    var errIn = document.getElementById('pl2-err');
    var shIn = document.getElementById('pl2-short');
    var calcBtn = document.getElementById('pl2-calc-btn');
    var calcOut = document.getElementById('pl2-calc-output');

    function updatePl2Calc() {
      if (!okIn || !errIn || !shIn || !calcOut) return;
      var ok = Math.max(0, Math.min(8, Number(okIn.value) || 0));
      var err = Math.max(0, Math.min(8 - ok, Number(errIn.value) || 0));
      var blank = 8 - ok - err;
      var sh = Math.max(0, Math.min(1, Number(shIn.value) || 0));
      var testPts = Math.max(0, ok - err * 0.20);
      var total9 = testPts + sh;
      var sobre10 = (total9 / 9) * 10;
      var aporte07 = (total9 / 9) * 0.7;
      calcOut.innerHTML =
        '<p><strong>Test (8 preg.):</strong> ' + ok + ' aciertos − (' + err + ' × 0,20) = <strong>' + testPts.toFixed(2) + ' / 8,00</strong> (' + blank + ' en blanco = 0)</p>' +
        '<p><strong>Total PL2 (9 preg. asumiendo igual peso por pregunta):</strong> ' + total9.toFixed(2) + ' / 9 &rarr; <strong>' + sobre10.toFixed(2) + ' / 10</strong> · Aporte a la asignatura (sobre 0,7 pts): <strong>' + aporte07.toFixed(3) + ' pts</strong></p>';
    }

    if (calcBtn) calcBtn.addEventListener('click', updatePl2Calc);
    if (okIn) okIn.addEventListener('input', updatePl2Calc);
    if (errIn) errIn.addEventListener('input', updatePl2Calc);
    if (shIn) shIn.addEventListener('input', updatePl2Calc);
    updatePl2Calc();
  }

  /* ==========================================================================
     Renderizado de Vista 2 (Ejercicios de Clase) y Vista 4 (Práctica PL2)
     ========================================================================== */

  function renderRichExerciseBody(item) {
    var html = '<div class="grid-2">';
    html += '<div class="callout"><strong>Decisiones de diseño / Planteamiento paso a paso</strong><ul>' +
      item.decisiones.map(function (d) { return '<li>' + escHtml(d) + '</li>'; }).join('') +
      '</ul></div>';
    html += '<div class="callout callout-danger"><strong>Posibles errores de examen</strong><ul>' +
      item.errores.map(function (e) { return '<li>' + escHtml(e) + '</li>'; }).join('') +
      '</ul></div>';
    html += '</div>';

    if (item.diagram) {
      html += SSOO.diagrams.buildDiagramFrameHTML(
        item.diagram.title,
        SSOO.diagrams.renderDiagram(item.diagram.spec)
      );
    }
    html += '<div class="mt-md">' + item.solucionHtml + '</div>';
    return html;
  }

  function buildExerciseCardHTML(item, isLazy) {
    var tags = (item.tags || []).map(function (t) { return '<span class="tag">' + escHtml(t) + '</span>'; }).join('');
    var body = isLazy
      ? '<div class="mt-md"><button class="btn btn-primary btn-toggle-sol" data-target="' + item.id + '" type="button">Mostrar solución</button></div>' +
        '<div id="sol-' + item.id + '" class="solution-panel" hidden></div>'
      : '<div class="solution-panel">' + renderRichExerciseBody(item) + '</div>';

    return (
      '<article id="' + item.id + '" class="exercise-article">' +
        '<div class="exercise-head">' +
          '<div>' +
            '<h2 class="exercise-title">' + escHtml(item.num + ' · ' + item.title) + '</h2>' +
            '<div class="tag-row">' + tags + '</div>' +
          '</div>' +
          '<div class="exercise-meta">' +
            '<span>' + escHtml(item.source) + '</span>' +
            '<span class="level-badge">' + escHtml(item.level) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="exercise-enunciado">' + escHtml(item.enunciado) + '</div>' +
        body +
      '</article>'
    );
  }

  function renderEjercicios() {
    var container = document.getElementById('ejercicios-container');
    var subToc = document.getElementById('toc-sub-ejercicios');
    if (!container || !subToc) return;

    var html = '';
    var toc = '';
    SSOO.ejercicios.forEach(function (ej) {
      html += buildExerciseCardHTML(ej, false);
      toc += '<li><a class="toc-sublink" href="#' + ej.id + '">' + escHtml(ej.num + ' · ' + ej.title) + '</a></li>';
      searchIndex.push({
        view: 'ejercicios',
        anchor: ej.id,
        category: 'Ejercicio de clase',
        title: ej.num + ' · ' + ej.title,
        text: ej.enunciado + ' ' + ej.tags.join(' ') + ' ' + ej.solucionHtml.replace(/<[^>]+>/g, ' ')
      });
    });

    container.innerHTML = html;
    subToc.innerHTML = toc;
  }

  function renderPractica() {
    var container = document.getElementById('practica-container');
    var subToc = document.getElementById('toc-sub-practica');
    if (!container || !subToc) return;

    var html = '';
    var toc = '';
    var mapById = {};
    SSOO.practica.forEach(function (pr) {
      mapById[pr.id] = pr;
      html += buildExerciseCardHTML(pr, true);
      toc += '<li><a class="toc-sublink" href="#' + pr.id + '">' + escHtml(pr.num + ' · ' + pr.title) + '</a></li>';
      searchIndex.push({
        view: 'practica',
        anchor: pr.id,
        category: 'Supuesto PL2',
        title: pr.num + ' · ' + pr.title,
        text: pr.enunciado + ' ' + pr.tags.join(' ')
      });
    });

    container.innerHTML = html;
    subToc.innerHTML = toc;

    function toggleOne(btn, forceState) {
      var id = btn.getAttribute('data-target');
      var panel = document.getElementById('sol-' + id);
      if (!panel) return;
      var willShow = forceState != null ? forceState : panel.hidden;
      if (willShow && !panel.getAttribute('data-rendered')) {
        panel.innerHTML = renderRichExerciseBody(mapById[id]);
        panel.setAttribute('data-rendered', '1');
        applySyntaxHighlighting(panel);
      }
      panel.hidden = !willShow;
      btn.textContent = willShow ? 'Ocultar solución' : 'Mostrar solución';
    }

    container.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.btn-toggle-sol');
      if (btn) toggleOne(btn);
    });

    var allShown = false;
    var allBtn = document.getElementById('btn-toggle-practica-all');
    if (allBtn) {
      allBtn.addEventListener('click', function () {
        allShown = !allShown;
        var btns = container.querySelectorAll('.btn-toggle-sol');
        for (var i = 0; i < btns.length; i++) {
          toggleOne(btns[i], allShown);
        }
        allBtn.textContent = allShown ? 'Ocultar todas las soluciones' : 'Mostrar todas las soluciones';
      });
    }
  }

  /* ==========================================================================
     Renderizado de Vista 3 (Catálogo Técnico con filtros y práctica)
     ========================================================================== */

  function renderCatalogo() {
    var filtersEl = document.getElementById('catalogo-filters');
    var container = document.getElementById('catalogo-container');
    var subToc = document.getElementById('toc-sub-catalogo');
    var toggleAllBtn = document.getElementById('btn-toggle-catalogo-all');
    if (!filtersEl || !container || !subToc) return;

    var categories = ['Todas'];
    SSOO.catalogo.forEach(function (c) {
      if (categories.indexOf(c.category) === -1) categories.push(c.category);
    });

    var activeCategory = 'Todas';
    var hideSolutions = false;

    function drawFilters() {
      filtersEl.innerHTML = categories.map(function (cat) {
        var cls = 'filter-pill' + (cat === activeCategory ? ' active' : '');
        return '<button class="' + cls + '" type="button" data-cat="' + escHtml(cat) + '">' + escHtml(cat) + '</button>';
      }).join('');
    }

    function drawCards() {
      var list = SSOO.catalogo.filter(function (c) {
        return activeCategory === 'Todas' || c.category === activeCategory;
      });
      var html = '';
      var toc = '';
      list.forEach(function (c) {
        toc += '<li><a class="toc-sublink" href="#' + c.id + '">' + escHtml(c.title) + '</a></li>';
        html += '<article id="' + c.id + '" class="query-card">';
        html += '<div class="query-head">';
        html += '<h2 class="query-title">' + escHtml(c.title) + '</h2>';
        html += '<span class="tag">' + escHtml(c.category) + '</span>';
        html += '</div>';
        html += '<div class="query-context">' + escHtml(c.context) + '</div>';

        html += '<div class="query-solution">';
        html += '<div class="query-col"><h4>' + escHtml(c.leftLabel) + '</h4><pre data-lang="' + escHtml(c.leftLang) + '"><code>' + escHtml(c.leftCode) + '</code></pre></div>';
        html += '<div class="query-col cat-sol-col"' + (hideSolutions ? ' hidden' : '') + '><h4>' + escHtml(c.rightLabel) + '</h4><pre data-lang="' + escHtml(c.rightLang) + '"><code>' + escHtml(c.rightCode) + '</code></pre></div>';
        html += '</div>';

        if (c.note) {
          html += '<div class="callout callout-warn cat-note-col"' + (hideSolutions ? ' hidden' : '') + '><strong>Nota:</strong> ' + escHtml(c.note) + '</div>';
        }
        if (hideSolutions) {
          html += '<div class="mt-md"><button class="btn btn-secondary btn-cat-card-sol" type="button">Mostrar solución</button></div>';
        }
        html += '</article>';
      });

      container.innerHTML = html;
      subToc.innerHTML = toc;
      applySyntaxHighlighting(container);
    }

    // Indexar catálogo para Ctrl+K una sola vez
    SSOO.catalogo.forEach(function (c) {
      searchIndex.push({
        view: 'catalogo',
        anchor: c.id,
        category: 'Catálogo · ' + c.category,
        title: c.title,
        text: c.context + ' ' + c.leftCode + ' ' + c.rightCode + ' ' + (c.note || '')
      });
    });

    filtersEl.addEventListener('click', function (ev) {
      var pill = ev.target.closest('.filter-pill');
      if (!pill) return;
      activeCategory = pill.getAttribute('data-cat');
      drawFilters();
      drawCards();
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', function () {
        hideSolutions = !hideSolutions;
        toggleAllBtn.textContent = hideSolutions ? 'Mostrar todas las soluciones' : 'Ocultar soluciones (practicar)';
        drawCards();
      });
    }

    container.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.btn-cat-card-sol');
      if (!btn) return;
      var card = btn.closest('.query-card');
      if (!card) return;
      var sol = card.querySelector('.cat-sol-col');
      var note = card.querySelector('.cat-note-col');
      var show = sol && sol.hidden;
      if (sol) sol.hidden = !show;
      if (note) note.hidden = !show;
      btn.textContent = show ? 'Ocultar solución' : 'Mostrar solución';
    });

    drawFilters();
    drawCards();
  }

  /* ==========================================================================
     Renderizado de Vista 5 (Test Teórico Interactivo con Fisher-Yates)
     ========================================================================== */

  function fisherYates(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function renderTestModule() {
    var container = document.getElementById('test-container');
    if (!container) return;

    var allQ = SSOO.testQuestions || [];
    var units = ['Todas'];
    var unitCounts = { Todas: allQ.length };
    allQ.forEach(function (q) {
      if (units.indexOf(q.unidad) === -1) units.push(q.unidad);
      unitCounts[q.unidad] = (unitCounts[q.unidad] || 0) + 1;
    });

    var state = {
      screen: 'config',
      selectedUnit: 'Todas',
      selectedCount: '8',
      failedIds: [],
      session: null
    };

    try {
      var savedFails = JSON.parse(localStorage.getItem('ssoo-pl2-failed-q') || '[]');
      if (Array.isArray(savedFails)) state.failedIds = savedFails;
    } catch (e) {}

    function saveFailedIds() {
      try { localStorage.setItem('ssoo-pl2-failed-q', JSON.stringify(state.failedIds)); } catch (e) {}
    }

    function startQuiz(questionPool) {
      var shuffled = fisherYates(questionPool).map(function (q) {
        var optObjs = q.opciones.map(function (txt, idx) {
          return { text: txt, isCorrect: idx === q.correcta };
        });
        var shOpts = fisherYates(optObjs);
        var correctIdx = 0;
        for (var k = 0; k < shOpts.length; k++) {
          if (shOpts[k].isCorrect) { correctIdx = k; break; }
        }
        return {
          id: q.id,
          unidad: q.unidad,
          ref: q.ref,
          pregunta: q.pregunta,
          opciones: shOpts.map(function (o) { return o.text; }),
          correcta: correctIdx,
          explicacion: q.explicacion,
          chosen: null
        };
      });

      state.session = {
        questions: shuffled,
        index: 0
      };
      state.screen = 'run';
      draw();
    }

    function draw() {
      if (state.screen === 'config') {
        var unitButtons = units.map(function (u) {
          var cls = 'filter-pill' + (u === state.selectedUnit ? ' active' : '');
          return '<button class="' + cls + '" type="button" data-q-unit="' + u + '">' + u + ' (' + unitCounts[u] + ')</button>';
        }).join('');

        var countOpts = [
          { val: '8', label: '8 (Formato test PL2)' },
          { val: '10', label: '10 preguntas' },
          { val: '20', label: '20 preguntas' },
          { val: 'all', label: 'Todas las del bloque' }
        ];
        var countButtons = countOpts.map(function (o) {
          var cls = 'filter-pill' + (o.val === state.selectedCount ? ' active' : '');
          return '<button class="' + cls + '" type="button" data-q-count="' + o.val + '">' + o.label + '</button>';
        }).join('');

        var validFailed = state.failedIds.filter(function (id) {
          return allQ.some(function (q) { return q.id === id; });
        });

        var failBanner = validFailed.length
          ? '<div class="callout callout-warn"><strong>Repaso inteligente:</strong> Tienes <strong>' + validFailed.length + '</strong> pregunta(s) fallada(s) en intentos anteriores. ' +
            '<button id="btn-retry-failed-cfg" class="btn btn-secondary" type="button" style="margin-left:0.5rem;">Repetir falladas</button></div>'
          : '';

        container.innerHTML =
          '<div class="test-card">' +
            failBanner +
            '<div class="config-group">' +
              '<span class="config-label">1. Selecciona unidad o bloque</span>' +
              '<div class="pill-select">' + unitButtons + '</div>' +
            '</div>' +
            '<div class="config-group">' +
              '<span class="config-label">2. Número de preguntas</span>' +
              '<div class="pill-select">' + countButtons + '</div>' +
            '</div>' +
            '<div class="callout"><strong>Nota PL2:</strong> Cada pregunta tiene 4 opciones con barajado aleatorio <em>Fisher-Yates</em>. En los resultados verás tanto la nota clásica como la nota con penalización oficial PL2 (<strong>-20%</strong> por error).</div>' +
            '<button id="btn-start-quiz" class="btn btn-primary" type="button">Comenzar test</button>' +
          '</div>';
      } else if (state.screen === 'run') {
        var qs = state.session.questions;
        var idx = state.session.index;
        var q = qs[idx];
        var pct = Math.round(((idx + 1) / qs.length) * 100);
        var answered = q.chosen !== null;
        var letters = ['A', 'B', 'C', 'D'];

        var optsHtml = q.opciones.map(function (txt, i) {
          var cls = 'quiz-option';
          if (answered) {
            if (i === q.correcta) cls += ' correct';
            else if (i === q.chosen) cls += ' wrong';
          }
          return '<button class="' + cls + '" type="button" data-opt="' + i + '"' + (answered ? ' disabled' : '') + '>' +
            '<strong>' + letters[i] + '.</strong> <span>' + escHtml(txt) + '</span></button>';
        }).join('');

        var feedbackHtml = '';
        if (answered) {
          var isOk = q.chosen === q.correcta;
          feedbackHtml = '<div class="callout ' + (isOk ? 'callout-ok' : 'callout-danger') + '">' +
            '<strong>' + (isOk ? 'Correcto' : 'Incorrecto') + '</strong> · <em>Ref: ' + escHtml(q.ref) + '</em><br>' +
            escHtml(q.explicacion) + '</div>';
        }

        container.innerHTML =
          '<div class="test-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">' +
              '<span class="tag">' + escHtml(q.unidad + ' · ' + q.ref) + '</span>' +
              '<strong>Pregunta ' + (idx + 1) + ' de ' + qs.length + '</strong>' +
            '</div>' +
            '<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:' + pct + '%;"></div></div>' +
            '<h2 style="margin:0.4rem 0 0.8rem;font-size:1.1rem;">' + escHtml(q.pregunta) + '</h2>' +
            '<div class="quiz-options">' + optsHtml + '</div>' +
            feedbackHtml +
            '<div class="quiz-nav">' +
              '<button id="btn-quiz-cancel" class="btn btn-secondary" type="button">Cancelar</button>' +
              '<div style="display:flex;gap:0.5rem;">' +
                '<button id="btn-quiz-prev" class="btn btn-secondary" type="button"' + (idx === 0 ? ' disabled' : '') + '>Anterior</button>' +
                '<button id="btn-quiz-next" class="btn btn-primary" type="button">' + (idx === qs.length - 1 ? 'Finalizar' : 'Siguiente') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else if (state.screen === 'results') {
        var list = state.session.questions;
        var hits = 0;
        var wrongs = 0;
        var newFailed = [];
        list.forEach(function (q) {
          if (q.chosen === q.correcta) {
            hits += 1;
          } else {
            if (q.chosen !== null) wrongs += 1;
            newFailed.push(q);
          }
        });

        // Actualizar registro persistido de falladas
        var updatedSet = {};
        state.failedIds.forEach(function (id) { updatedSet[id] = true; });
        list.forEach(function (q) {
          if (q.chosen === q.correcta) delete updatedSet[q.id];
          else updatedSet[q.id] = true;
        });
        state.failedIds = Object.keys(updatedSet);
        saveFailedIds();

        var total = list.length;
        var rawScore10 = (hits / total) * 10;
        var netPts = Math.max(0, hits - wrongs * 0.20);
        var pl2Score10 = (netPts / total) * 10;
        var lettersR = ['A', 'B', 'C', 'D'];

        var reviewHtml = list.map(function (q, i) {
          var ok = q.chosen === q.correcta;
          var chosenTxt = q.chosen === null ? 'Sin responder' : (lettersR[q.chosen] + '. ' + q.opciones[q.chosen]);
          return (
            '<div class="review-item">' +
              '<div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.3rem;">' +
                '<strong>' + (i + 1) + '. ' + escHtml(q.pregunta) + '</strong>' +
                '<span class="tag">' + (ok ? 'Acierto' : (q.chosen === null ? 'En blanco' : 'Fallo (-0,20)')) + '</span>' +
              '</div>' +
              '<p style="margin:0.25rem 0;font-size:0.86rem;"><strong>Tu respuesta:</strong> ' + escHtml(chosenTxt) + '</p>' +
              (!ok ? '<p style="margin:0.25rem 0;font-size:0.86rem;"><strong>Correcta:</strong> ' + escHtml(lettersR[q.correcta] + '. ' + q.opciones[q.correcta]) + '</p>' : '') +
              '<p style="margin:0.25rem 0 0;font-size:0.84rem;color:var(--text-muted);"><em>Ref: ' + escHtml(q.ref) + '</em> — ' + escHtml(q.explicacion) + '</p>' +
            '</div>'
          );
        }).join('');

        container.innerHTML =
          '<div class="test-card">' +
            '<h2 style="margin-top:0;">Resultados de la prueba</h2>' +
            '<div class="score-summary">' +
              '<div class="score-tile"><div class="score-val">' + rawScore10.toFixed(1) + ' / 10</div><div class="score-lbl">Nota estándar (' + hits + ' de ' + total + ')</div></div>' +
              '<div class="score-tile"><div class="score-val">' + pl2Score10.toFixed(2) + ' / 10</div><div class="score-lbl">Nota neta PL2 (-20% × ' + wrongs + ' fallos)</div></div>' +
              '<div class="score-tile"><div class="score-val">' + hits + ' / ' + total + '</div><div class="score-lbl">Aciertos totales</div></div>' +
            '</div>' +
            '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1.2rem;">' +
              '<button id="btn-new-quiz" class="btn btn-primary" type="button">Nueva prueba</button>' +
              (newFailed.length ? '<button id="btn-retry-session-failed" class="btn btn-secondary" type="button">Repetir ' + newFailed.length + ' falladas</button>' : '') +
            '</div>' +
            '<h3>Revisión detallada</h3>' +
            reviewHtml +
          '</div>';
      }
    }

    container.addEventListener('click', function (ev) {
      var unitBtn = ev.target.closest('[data-q-unit]');
      if (unitBtn) {
        state.selectedUnit = unitBtn.getAttribute('data-q-unit');
        draw();
        return;
      }

      var cntBtn = ev.target.closest('[data-q-count]');
      if (cntBtn) {
        state.selectedCount = cntBtn.getAttribute('data-q-count');
        draw();
        return;
      }

      if (ev.target.closest('#btn-start-quiz')) {
        var pool = state.selectedUnit === 'Todas'
          ? allQ
          : allQ.filter(function (q) { return q.unidad === state.selectedUnit; });
        var sh = fisherYates(pool);
        var lim = state.selectedCount === 'all' ? sh.length : Math.min(sh.length, Number(state.selectedCount));
        startQuiz(sh.slice(0, lim));
        return;
      }

      if (ev.target.closest('#btn-retry-failed-cfg')) {
        var fPool = allQ.filter(function (q) { return state.failedIds.indexOf(q.id) !== -1; });
        if (fPool.length) startQuiz(fPool);
        return;
      }

      var optBtn = ev.target.closest('[data-opt]');
      if (optBtn && state.screen === 'run') {
        var cur = state.session.questions[state.session.index];
        if (cur.chosen === null) {
          cur.chosen = Number(optBtn.getAttribute('data-opt'));
          draw();
        }
        return;
      }

      if (ev.target.closest('#btn-quiz-cancel')) {
        state.screen = 'config';
        state.session = null;
        draw();
        return;
      }

      if (ev.target.closest('#btn-quiz-prev')) {
        if (state.session.index > 0) {
          state.session.index -= 1;
          draw();
        }
        return;
      }

      if (ev.target.closest('#btn-quiz-next')) {
        if (state.session.index < state.session.questions.length - 1) {
          state.session.index += 1;
          draw();
        } else {
          state.screen = 'results';
          draw();
        }
        return;
      }

      if (ev.target.closest('#btn-new-quiz')) {
        state.screen = 'config';
        state.session = null;
        draw();
        return;
      }

      if (ev.target.closest('#btn-retry-session-failed')) {
        var missed = [];
        state.session.questions.forEach(function (sq) {
          if (sq.chosen !== sq.correcta) {
            var orig = allQ.find(function (oq) { return oq.id === sq.id; });
            if (orig) missed.push(orig);
          }
        });
        if (missed.length) startQuiz(missed);
      }
    });

    draw();
  }

  /* ==========================================================================
     Buscador Global Instantáneo (Ctrl+K / Cmd+K)
     ========================================================================== */

  function initSearch() {
    var input = document.getElementById('global-search');
    var resultsEl = document.getElementById('search-results');
    if (!input || !resultsEl) return;

    function runSearch() {
      var q = input.value.trim().toLowerCase();
      if (!q) {
        resultsEl.hidden = true;
        resultsEl.innerHTML = '';
        return;
      }
      var terms = q.split(/\s+/);
      var matches = searchIndex.filter(function (entry) {
        var hay = (entry.title + ' ' + entry.category + ' ' + entry.text).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      }).slice(0, 14);

      if (!matches.length) {
        resultsEl.innerHTML = '<div class="search-empty">Sin resultados para "' + escHtml(input.value) + '".</div>';
      } else {
        resultsEl.innerHTML = matches.map(function (m) {
          return '<button class="search-item" type="button" role="option" data-s-view="' + m.view + '" data-s-anchor="' + m.anchor + '">' +
            '<div class="search-item-meta">' + escHtml(m.category) + '</div>' +
            '<div class="search-item-title">' + escHtml(m.title) + '</div>' +
            '<div class="search-item-snippet">' + escHtml(m.text.trim().slice(0, 95)) + '…</div>' +
          '</button>';
        }).join('');
      }
      resultsEl.hidden = false;
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', function () {
      if (input.value.trim()) runSearch();
    });

    resultsEl.addEventListener('click', function (ev) {
      var item = ev.target.closest('.search-item');
      if (!item) return;
      var view = item.getAttribute('data-s-view');
      var anchor = item.getAttribute('data-s-anchor');
      resultsEl.hidden = true;
      setView(view, anchor);
    });

    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('.search-wrap')) resultsEl.hidden = true;
    });

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        input.focus();
        input.select();
      } else if (ev.key === 'Escape') {
        resultsEl.hidden = true;
        if (document.activeElement === input) input.blur();
      }
    });
  }

  /* ==========================================================================
     Visor Unificado de Diagramas (.diagram-frame) + Modal Pantalla Completa
     ========================================================================== */

  function enablePan(container) {
    var dragging = false;
    var startX = 0, startY = 0, sl = 0, st = 0;

    container.addEventListener('mousedown', function (ev) {
      if (!container.classList.contains('zoom-mode')) return;
      dragging = true;
      container.classList.add('dragging');
      startX = ev.pageX - container.offsetLeft;
      startY = ev.pageY - container.offsetTop;
      sl = container.scrollLeft;
      st = container.scrollTop;
    });

    window.addEventListener('mouseup', function () {
      dragging = false;
      container.classList.remove('dragging');
    });

    container.addEventListener('mousemove', function (ev) {
      if (!dragging) return;
      ev.preventDefault();
      var x = ev.pageX - container.offsetLeft;
      var y = ev.pageY - container.offsetTop;
      container.scrollLeft = sl - (x - startX);
      container.scrollTop = st - (y - startY);
    });
  }

  function applyZoomToCanvas(canvas, indEl, scale) {
    var svg = canvas.querySelector('svg');
    if (!svg) return;
    if (scale === null) {
      canvas.classList.remove('zoom-mode');
      canvas.classList.add('fit-mode');
      svg.style.width = '';
      svg.style.maxWidth = '';
      if (indEl) indEl.textContent = 'Ajuste';
      return;
    }
    var vb = (svg.getAttribute('viewBox') || '0 0 800 400').split(/\s+/);
    var baseW = Number(vb[2]) || 800;
    canvas.classList.remove('fit-mode');
    canvas.classList.add('zoom-mode');
    svg.style.width = Math.round(baseW * scale) + 'px';
    svg.style.maxWidth = 'none';
    if (indEl) indEl.textContent = Math.round(scale * 100) + '%';
  }

  function downloadSvgElement(svg, filename) {
    if (!svg) return;
    var xml = svg.outerHTML;
    var blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = (filename || 'diagrama') + '.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function initDiagramControls() {
    var zoomState = {};
    var modal = document.getElementById('diagram-modal');
    var modalBody = document.getElementById('modal-diagram-body');
    var modalTitle = document.getElementById('modal-diagram-title');
    var modalInd = document.getElementById('modal-zoom-ind');
    var modalScale = null;
    var modalFilename = 'diagrama';

    if (modalBody) enablePan(modalBody);

    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.diagram-frame .ctrl-btn');
      if (!btn) return;
      var frame = btn.closest('.diagram-frame');
      var diagId = frame.getAttribute('data-diag-id');
      var canvas = frame.querySelector('.diagram-canvas');
      var ind = frame.querySelector('[data-role="zoom-ind"]');
      var action = btn.getAttribute('data-action');
      if (!canvas.getAttribute('data-pan-ready')) {
        enablePan(canvas);
        canvas.setAttribute('data-pan-ready', '1');
      }

      var cur = zoomState[diagId] || null;
      if (action === 'fit') {
        cur = null;
        zoomState[diagId] = cur;
        applyZoomToCanvas(canvas, ind, cur);
      } else if (action === 'zoom-in') {
        cur = Math.min(3.0, (cur || 1.0) + 0.25);
        zoomState[diagId] = cur;
        applyZoomToCanvas(canvas, ind, cur);
      } else if (action === 'zoom-out') {
        cur = Math.max(0.5, (cur || 1.0) - 0.25);
        zoomState[diagId] = cur;
        applyZoomToCanvas(canvas, ind, cur);
      } else if (action === 'download') {
        downloadSvgElement(canvas.querySelector('svg'), frame.getAttribute('data-filename'));
      } else if (action === 'fullscreen' && modal && modalBody) {
        var svg = canvas.querySelector('svg');
        modalTitle.textContent = frame.querySelector('.diagram-title').textContent;
        modalFilename = frame.getAttribute('data-filename') || 'diagrama';
        modalBody.innerHTML = svg ? svg.outerHTML : '';
        modalScale = null;
        applyZoomToCanvas(modalBody, modalInd, null);
        modal.hidden = false;
      }
    });

    function closeModal() {
      if (modal) modal.hidden = true;
    }

    var mClose = document.getElementById('modal-close');
    var mFit = document.getElementById('modal-zoom-fit');
    var mIn = document.getElementById('modal-zoom-in');
    var mOut = document.getElementById('modal-zoom-out');
    var mDl = document.getElementById('modal-download-svg');

    if (mClose) mClose.addEventListener('click', closeModal);
    if (mFit) mFit.addEventListener('click', function () { modalScale = null; applyZoomToCanvas(modalBody, modalInd, null); });
    if (mIn) mIn.addEventListener('click', function () { modalScale = Math.min(3.0, (modalScale || 1.0) + 0.25); applyZoomToCanvas(modalBody, modalInd, modalScale); });
    if (mOut) mOut.addEventListener('click', function () { modalScale = Math.max(0.5, (modalScale || 1.0) - 0.25); applyZoomToCanvas(modalBody, modalInd, modalScale); });
    if (mDl) mDl.addEventListener('click', function () { downloadSvgElement(modalBody.querySelector('svg'), modalFilename); });

    if (modal) {
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modal && !modal.hidden) closeModal();
    });
  }

  /* ==========================================================================
     Bootstrap principal
     ========================================================================== */

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();

    // Indexar Vista 0
    searchIndex.push({
      view: 'referencia',
      anchor: 'view-referencia',
      category: 'Hoja de Referencia PL2',
      title: 'Reglas de oro, errores frecuentes, tabla de 7 Fases y formato PL2',
      text: 'exit cd pwd declare umask fork execvp waitpid sigaction SIGCHLD WNOHANG pipe dup2 close libshell.a Makefile'
    });

    renderReferencia();
    renderTeoria();
    renderEjercicios();
    renderCatalogo();
    renderPractica();
    renderTestModule();
    applySyntaxHighlighting(document);
    initSearch();
    initDiagramControls();

    // Navegación sidebar
    var tocNav = document.querySelector('.toc-nav');
    if (tocNav) {
      tocNav.addEventListener('click', function (ev) {
        var btn = ev.target.closest('.toc-link');
        if (btn) {
          setView(btn.getAttribute('data-view'));
          return;
        }
        var sub = ev.target.closest('.toc-sublink');
        if (sub) {
          ev.preventDefault();
          var targetId = sub.getAttribute('href').slice(1);
          var el = document.getElementById(targetId);
          closeMobileSidebar();
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    var openBtn = document.getElementById('sidebar-open');
    var closeBtn = document.getElementById('sidebar-close');
    var overlay = document.getElementById('sidebar-overlay');
    if (openBtn) openBtn.addEventListener('click', openMobileSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileSidebar);
    if (overlay) overlay.addEventListener('click', closeMobileSidebar);

    var printBtn = document.getElementById('btn-print-doc');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

    setView('referencia');
  });
})(window);
