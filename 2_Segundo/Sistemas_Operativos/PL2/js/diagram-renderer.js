(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});
  var _diagCounter = 0;

  function escSvg(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createTracker() {
    return {
      minX: Infinity,
      minY: Infinity,
      maxX: -Infinity,
      maxY: -Infinity,
      track: function (x, y) {
        if (x < this.minX) this.minX = x;
        if (y < this.minY) this.minY = y;
        if (x > this.maxX) this.maxX = x;
        if (y > this.maxY) this.maxY = y;
      },
      trackRect: function (x, y, w, h) {
        this.track(x, y);
        this.track(x + w, y + h);
      }
    };
  }

  function sanitizeFilename(title) {
    return (
      String(title || 'diagrama')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'diagrama'
    );
  }

  function buildDiagramFrameHTML(title, svgString) {
    _diagCounter += 1;
    var safeTitle = escSvg(title || 'Diagrama');
    var fileBase = escSvg(sanitizeFilename(title));
    return (
      '<div class="diagram-frame" data-diag-id="diag-' + _diagCounter + '" data-filename="' + fileBase + '">' +
        '<div class="diagram-toolbar">' +
          '<div class="diagram-title">' + safeTitle + '</div>' +
          '<div class="diagram-controls">' +
            '<button class="ctrl-btn" data-action="fit" type="button">Ajustar</button>' +
            '<button class="ctrl-btn" data-action="zoom-out" type="button" aria-label="Alejar">−</button>' +
            '<span class="zoom-ind" data-role="zoom-ind">Ajuste</span>' +
            '<button class="ctrl-btn" data-action="zoom-in" type="button" aria-label="Acercar">+</button>' +
            '<button class="ctrl-btn" data-action="fullscreen" type="button">Pantalla completa</button>' +
            '<button class="ctrl-btn" data-action="download" type="button">Descargar SVG</button>' +
          '</div>' +
        '</div>' +
        '<div class="diagram-canvas fit-mode">' + svgString + '</div>' +
      '</div>'
    );
  }

  var PALETTE = {
    blue:   { fill: '#e8f1fb', stroke: '#1e3a5f', text: '#0f253d' },
    teal:   { fill: '#e6f6f4', stroke: '#0f766e', text: '#0b4f4a' },
    amber:  { fill: '#fef5e7', stroke: '#b45309', text: '#6b3406' },
    green:  { fill: '#ecfdf3', stroke: '#15803d', text: '#14532d' },
    purple: { fill: '#f3effb', stroke: '#6d28d9', text: '#3b0764' },
    red:    { fill: '#fef2f2', stroke: '#b91c1c', text: '#7f1d1d' },
    gray:   { fill: '#f3f4f6', stroke: '#4b5563', text: '#111827' },
    white:  { fill: '#ffffff', stroke: '#334155', text: '#0f172a' }
  };

  function getStyle(tone) {
    return PALETTE[tone] || PALETTE.blue;
  }

  function svgDefs() {
    return (
      '<defs>' +
        '<marker id="ssoo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
          '<path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1e293b"/>' +
        '</marker>' +
        '<marker id="ssoo-arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
          '<path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1e3a5f"/>' +
        '</marker>' +
        '<marker id="ssoo-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
          '<path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#b91c1c"/>' +
        '</marker>' +
      '</defs>'
    );
  }

  function wrapSvg(body, box, extraAttr) {
    var pad = 32;
    if (!isFinite(box.minX)) {
      box.minX = 0; box.minY = 0; box.maxX = 800; box.maxY = 360;
    }
    var vx = Math.floor(box.minX - pad);
    var vy = Math.floor(box.minY - pad);
    var vw = Math.ceil(box.maxX - box.minX + pad * 2);
    var vh = Math.ceil(box.maxY - box.minY + pad * 2);
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vx + ' ' + vy + ' ' + vw + ' ' + vh + '" ' +
      'width="' + vw + '" height="' + vh + '" style="font-family:system-ui,-apple-system,sans-serif;background:#ffffff;" ' +
      (extraAttr || '') + '>' +
      '<rect x="' + vx + '" y="' + vy + '" width="' + vw + '" height="' + vh + '" fill="#ffffff"/>' +
      svgDefs() +
      body +
      '</svg>'
    );
  }

  function renderMultiLineText(cx, cy, lines, opts) {
    opts = opts || {};
    var fs = opts.fontSize || 12;
    var lh = opts.lineHeight || Math.round(fs * 1.32);
    var fill = opts.fill || '#0f172a';
    var weight = opts.weight || '600';
    var mono = opts.mono ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : '';
    var arr = Array.isArray(lines) ? lines : String(lines).split('\n');
    var startY = cy - ((arr.length - 1) * lh) / 2;
    var out = '';
    for (var i = 0; i < arr.length; i++) {
      var y = startY + i * lh;
      var lineWeight = (i > 0 && opts.subWeight) ? opts.subWeight : weight;
      var lineFs = (i > 0 && opts.subFontSize) ? opts.subFontSize : fs;
      var lineFill = (i > 0 && opts.subFill) ? opts.subFill : fill;
      out += '<text x="' + cx + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" ' +
        'font-size="' + lineFs + '" font-weight="' + lineWeight + '" fill="' + lineFill + '"' + mono + '>' +
        escSvg(arr[i]) + '</text>';
    }
    return out;
  }

  function drawCross(cx, cy, size) {
    var r = size || 8;
    return (
      '<g stroke="#dc2626" stroke-width="3" stroke-linecap="round">' +
        '<line x1="' + (cx - r) + '" y1="' + (cy - r) + '" x2="' + (cx + r) + '" y2="' + (cy + r) + '"/>' +
        '<line x1="' + (cx + r) + '" y1="' + (cy - r) + '" x2="' + (cx - r) + '" y2="' + (cy + r) + '"/>' +
      '</g>'
    );
  }

  function drawLabelPill(x, y, text, box, opts) {
    if (!text) return '';
    opts = opts || {};
    var fs = opts.fontSize || 11;
    var w = Math.max(26, text.length * (fs * 0.62) + 12);
    var h = fs + 8;
    box.trackRect(x - w / 2, y - h / 2, w, h);
    var color = opts.color || '#1e293b';
    var mono = opts.mono ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : '';
    return (
      '<rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="4" ' +
      'fill="rgba(255,255,255,0.94)" stroke="' + (opts.border || '#cbd5e1') + '" stroke-width="0.8"/>' +
      '<text x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" ' +
      'font-size="' + fs + '" font-weight="600" fill="' + color + '"' + mono + '>' + escSvg(text) + '</text>'
    );
  }

  function boundaryPoint(node, tx, ty) {
    var cx = node.x + node.w / 2;
    var cy = node.y + node.h / 2;
    var dx = tx - cx;
    var dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };
    var rx = node.w / 2;
    var ry = node.h / 2;

    if (node.shape === 'ellipse' || node.shape === 'circle') {
      var scale = 1 / Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
      return { x: cx + dx * scale, y: cy + dy * scale };
    }
    if (node.shape === 'diamond') {
      var denom = Math.abs(dx) / rx + Math.abs(dy) / ry;
      return { x: cx + dx / denom, y: cy + dy / denom };
    }
    // rect / pill / cylinder
    var sx = dx !== 0 ? rx / Math.abs(dx) : Infinity;
    var sy = dy !== 0 ? ry / Math.abs(dy) : Infinity;
    var t = Math.min(sx, sy);
    return { x: cx + dx * t, y: cy + dy * t };
  }

  /* --------------------------------------------------------------------------
     1. Flow / Architecture Diagram Renderer
     -------------------------------------------------------------------------- */
  function renderFlowDiagram(spec) {
    var box = createTracker();
    var out = '';
    var nodeMap = {};
    var groups = spec.groups || [];
    var nodes = spec.nodes || [];
    var edges = spec.edges || [];
    var notes = spec.notes || [];

    // Groups (background containers)
    groups.forEach(function (g) {
      var st = getStyle(g.tone || 'gray');
      box.trackRect(g.x, g.y, g.w, g.h);
      out += '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" rx="8" ' +
        'fill="' + (g.fill || '#f8fafc') + '" stroke="' + st.stroke + '" stroke-width="1.3" ' +
        (g.dashed ? 'stroke-dasharray="6 4"' : '') + '/>';
      if (g.label) {
        out += '<text x="' + (g.x + 12) + '" y="' + (g.y + 18) + '" font-size="12" font-weight="700" fill="' + st.text + '">' +
          escSvg(g.label) + '</text>';
      }
    });

    nodes.forEach(function (n) {
      nodeMap[n.id] = n;
      box.trackRect(n.x, n.y, n.w, n.h);
    });

    // Edges first (under labels)
    edges.forEach(function (e) {
      var from = nodeMap[e.from];
      var to = nodeMap[e.to];
      if (!from || !to) return;
      var cx1 = from.x + from.w / 2;
      var cy1 = from.y + from.h / 2;
      var cx2 = to.x + to.w / 2;
      var cy2 = to.y + to.h / 2;
      var p1 = e.fromPt ? { x: e.fromPt[0], y: e.fromPt[1] } : boundaryPoint(from, cx2, cy2);
      var p2 = e.toPt ? { x: e.toPt[0], y: e.toPt[1] } : boundaryPoint(to, cx1, cy1);
      var stroke = e.color || '#1e293b';
      var dash = e.dashed ? ' stroke-dasharray="5 4"' : '';
      var marker = e.noArrow ? '' : ' marker-end="url(#ssoo-arrow)"';
      var d;

      if (e.points && e.points.length) {
        d = 'M ' + p1.x + ' ' + p1.y;
        e.points.forEach(function (pt) {
          d += ' L ' + pt[0] + ' ' + pt[1];
          box.track(pt[0], pt[1]);
        });
        d += ' L ' + p2.x + ' ' + p2.y;
      } else if (e.curve) {
        var mx = (p1.x + p2.x) / 2 + (e.curveDx || 0);
        var my = (p1.y + p2.y) / 2 + (e.curveDy || 0);
        box.track(mx, my);
        d = 'M ' + p1.x + ' ' + p1.y + ' Q ' + mx + ' ' + my + ' ' + p2.x + ' ' + p2.y;
      } else {
        d = 'M ' + p1.x + ' ' + p1.y + ' L ' + p2.x + ' ' + p2.y;
      }

      out += '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (e.width || 1.7) + '"' + dash + marker + '/>';

      var lx = e.labelX != null ? e.labelX : (p1.x + p2.x) / 2;
      var ly = e.labelY != null ? e.labelY : (p1.y + p2.y) / 2;
      if (e.cross) {
        out += drawCross(lx, ly, 8);
      }
      if (e.label) {
        out += drawLabelPill(lx, ly + (e.cross ? 16 : 0), e.label, box, { mono: e.mono, color: e.labelColor });
      }
    });

    // Nodes on top
    nodes.forEach(function (n) {
      var st = getStyle(n.tone || 'blue');
      var cx = n.x + n.w / 2;
      var cy = n.y + n.h / 2;
      var sw = n.strokeWidth || 1.6;
      var dash = n.dashed ? ' stroke-dasharray="5 3"' : '';

      if (n.shape === 'ellipse' || n.shape === 'circle') {
        out += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (n.w / 2) + '" ry="' + (n.h / 2) + '" ' +
          'fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + sw + '"' + dash + '/>';
      } else if (n.shape === 'diamond') {
        var pts = [
          cx + ',' + n.y,
          (n.x + n.w) + ',' + cy,
          cx + ',' + (n.y + n.h),
          n.x + ',' + cy
        ].join(' ');
        out += '<polygon points="' + pts + '" fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + sw + '"/>';
      } else if (n.shape === 'cylinder') {
        var ry = 8;
        out += '<path d="M ' + n.x + ' ' + (n.y + ry) +
          ' A ' + (n.w / 2) + ' ' + ry + ' 0 0 1 ' + (n.x + n.w) + ' ' + (n.y + ry) +
          ' L ' + (n.x + n.w) + ' ' + (n.y + n.h - ry) +
          ' A ' + (n.w / 2) + ' ' + ry + ' 0 0 1 ' + n.x + ' ' + (n.y + n.h - ry) + ' Z" ' +
          'fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + sw + '"/>' +
          '<ellipse cx="' + cx + '" cy="' + (n.y + ry) + '" rx="' + (n.w / 2) + '" ry="' + ry + '" ' +
          'fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + sw + '"/>';
      } else {
        var rx = n.shape === 'pill' ? n.h / 2 : 7;
        out += '<rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="' + rx + '" ' +
          'fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + sw + '"' + dash + '/>';
      }

      out += renderMultiLineText(cx, cy + (n.shape === 'cylinder' ? 4 : 0), n.label || '', {
        fontSize: n.fontSize || 12,
        subFontSize: n.subFontSize || 10.5,
        fill: st.text,
        subFill: '#334155',
        subWeight: '500',
        mono: n.mono
      });
    });

    notes.forEach(function (nt) {
      box.track(nt.x, nt.y);
      box.track(nt.x + (nt.w || 180), nt.y + 20);
      out += '<text x="' + nt.x + '" y="' + nt.y + '" font-size="' + (nt.fontSize || 11.5) + '" ' +
        'font-weight="' + (nt.weight || '600') + '" fill="' + (nt.color || '#334155') + '">' + escSvg(nt.text) + '</text>';
    });

    return wrapSvg(out, box);
  }

  /* --------------------------------------------------------------------------
     2. Pipe & Descriptor Diagram Renderer
     -------------------------------------------------------------------------- */
  function renderPipeDiagram(spec) {
    var box = createTracker();
    var out = '';
    var stages = spec.stages || [];
    var showParent = spec.showParent !== false;
    var n = stages.length;

    var stageW = 148;
    var pipeW = 112;
    var gap = 28;
    var totalW = n * stageW + Math.max(0, n - 1) * (pipeW + gap * 2);
    var startX = 70;
    var parentW = 190;
    var parentH = 68;
    var parentX = startX + (totalW - parentW) / 2;
    var parentY = 20;
    var stageY = showParent ? 155 : 40;
    var stageH = 104;

    if (showParent) {
      box.trackRect(parentX, parentY, parentW, parentH);
      out += '<rect x="' + parentX + '" y="' + parentY + '" width="' + parentW + '" height="' + parentH + '" rx="10" ' +
        'fill="#e6f6f4" stroke="#0f766e" stroke-width="1.8"/>';
      out += renderMultiLineText(parentX + parentW / 2, parentY + parentH / 2,
        spec.parentLines || ['Proceso padre (minishell)', 'Cierra pipefd[0] y pipefd[1]'],
        { fontSize: 12.5, subFontSize: 10.5, fill: '#0b4f4a', subFill: '#334155', subWeight: '600' });
    }

    for (var i = 0; i < n; i++) {
      var stg = stages[i];
      var sx = startX + i * (stageW + pipeW + gap * 2);
      var tone = stg.tone || (i % 2 === 0 ? 'blue' : 'purple');
      var pal = getStyle(tone);

      box.trackRect(sx, stageY, stageW, stageH);
      out += '<rect x="' + sx + '" y="' + stageY + '" width="' + stageW + '" height="' + stageH + '" rx="10" ' +
        'fill="' + pal.fill + '" stroke="' + pal.stroke + '" stroke-width="1.8"/>';

      var lines = [stg.title || ('Hijo ' + (i + 1)), stg.cmd || ''];
      if (stg.fdNote) lines.push(stg.fdNote);
      out += renderMultiLineText(sx + stageW / 2, stageY + stageH / 2, lines, {
        fontSize: 12.5,
        subFontSize: 11,
        fill: pal.text,
        subFill: '#1e293b',
        subWeight: '600'
      });

      // fork() arrow from parent
      if (showParent) {
        var fx1 = parentX + parentW / 2;
        var fy1 = parentY + parentH;
        var fx2 = sx + stageW / 2;
        var fy2 = stageY;
        out += '<path d="M ' + fx1 + ' ' + fy1 + ' L ' + fx2 + ' ' + fy2 + '" fill="none" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#ssoo-arrow)"/>';
        out += drawLabelPill((fx1 + fx2) / 2, (fy1 + fy2) / 2, 'fork()', box, { mono: true, fontSize: 10.5 });
      }

      // Redirection badges (top/bottom of stage)
      if (stg.stdinNote) {
        var inY = stageY + stageH + 46;
        box.trackRect(sx + 10, inY, stageW - 20, 34);
        out += '<rect x="' + (sx + 10) + '" y="' + inY + '" width="' + (stageW - 20) + '" height="34" rx="6" fill="#ecfdf3" stroke="#15803d" stroke-width="1.4"/>';
        out += renderMultiLineText(sx + stageW / 2, inY + 17, stg.stdinNote, { fontSize: 10.5, fill: '#14532d', mono: true });
        out += '<path d="M ' + (sx + stageW / 2) + ' ' + inY + ' L ' + (sx + stageW / 2) + ' ' + (stageY + stageH) + '" fill="none" stroke="#15803d" stroke-width="1.6" marker-end="url(#ssoo-arrow)"/>';
        if (stg.closeStdin) {
          out += drawCross(sx + stageW / 2, (inY + stageY + stageH) / 2, 7);
        }
      }

      if (stg.stdoutNote) {
        var outY = stageY + stageH + 46;
        box.trackRect(sx + 10, outY, stageW - 20, 34);
        out += '<rect x="' + (sx + 10) + '" y="' + outY + '" width="' + (stageW - 20) + '" height="34" rx="6" fill="#fef5e7" stroke="#b45309" stroke-width="1.4"/>';
        out += renderMultiLineText(sx + stageW / 2, outY + 17, stg.stdoutNote, { fontSize: 10.5, fill: '#6b3406', mono: true });
        out += '<path d="M ' + (sx + stageW / 2) + ' ' + (stageY + stageH) + ' L ' + (sx + stageW / 2) + ' ' + outY + '" fill="none" stroke="#b45309" stroke-width="1.6" marker-end="url(#ssoo-arrow)"/>';
        if (stg.closeStdout) {
          out += drawCross(sx + stageW / 2, (outY + stageY + stageH) / 2, 7);
        }
      }

      // Pipe cylinder to next stage
      if (i < n - 1) {
        var px = sx + stageW + gap;
        var py = stageY + 24;
        var ph = 56;
        var pipeLabel = (spec.pipes && spec.pipes[i]) ? spec.pipes[i] : ('pipe[' + i + ']');
        box.trackRect(px, py, pipeW, ph);

        // Cylinder shape
        out += '<ellipse cx="' + (px + 10) + '" cy="' + (py + ph / 2) + '" rx="10" ry="' + (ph / 2) + '" fill="#dbeafe" stroke="#1e3a5f" stroke-width="1.5"/>';
        out += '<rect x="' + (px + 10) + '" y="' + py + '" width="' + (pipeW - 20) + '" height="' + ph + '" fill="#e8f1fb" stroke="none"/>';
        out += '<line x1="' + (px + 10) + '" y1="' + py + '" x2="' + (px + pipeW - 10) + '" y2="' + py + '" stroke="#1e3a5f" stroke-width="1.5"/>';
        out += '<line x1="' + (px + 10) + '" y1="' + (py + ph) + '" x2="' + (px + pipeW - 10) + '" y2="' + (py + ph) + '" stroke="#1e3a5f" stroke-width="1.5"/>';
        out += '<ellipse cx="' + (px + pipeW - 10) + '" cy="' + (py + ph / 2) + '" rx="10" ry="' + (ph / 2) + '" fill="#bfdbfe" stroke="#1e3a5f" stroke-width="1.5"/>';
        out += renderMultiLineText(px + pipeW / 2, py + ph / 2, [pipeLabel, 'FIFO byte stream'], {
          fontSize: 11.5, subFontSize: 9.5, fill: '#0f253d', subFill: '#334155', mono: true
        });

        // Write arrow (stage i -> pipe)
        var wy = stageY + stageH * 0.65;
        out += '<path d="M ' + (sx + stageW) + ' ' + wy + ' L ' + px + ' ' + wy + '" fill="none" stroke="#15803d" stroke-width="2" marker-end="url(#ssoo-arrow)"/>';
        out += drawLabelPill(sx + stageW + gap / 2, wy + 16, 'fd[1]', box, { mono: true, fontSize: 10, color: '#14532d' });

        // Closed read end on left stage
        var cry = stageY + stageH * 0.35;
        out += '<path d="M ' + px + ' ' + cry + ' L ' + (sx + stageW) + ' ' + cry + '" fill="none" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4 3"/>';
        out += drawCross(sx + stageW + gap / 2, cry, 6);
        out += drawLabelPill(sx + stageW + gap / 2, cry - 15, 'close(fd[0])', box, { mono: true, fontSize: 9.5, color: '#991b1b' });

        // Read arrow (pipe -> stage i+1)
        var nx = px + pipeW + gap;
        out += '<path d="M ' + (px + pipeW) + ' ' + cry + ' L ' + nx + ' ' + cry + '" fill="none" stroke="#1e3a5f" stroke-width="2" marker-end="url(#ssoo-arrow)"/>';
        out += drawLabelPill(px + pipeW + gap / 2, cry - 16, 'fd[0]', box, { mono: true, fontSize: 10, color: '#1e3a5f' });

        // Closed write end on right stage
        out += '<path d="M ' + nx + ' ' + wy + ' L ' + (px + pipeW) + ' ' + wy + '" fill="none" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4 3"/>';
        out += drawCross(px + pipeW + gap / 2, wy, 6);
        out += drawLabelPill(px + pipeW + gap / 2, wy + 16, 'close(fd[1])', box, { mono: true, fontSize: 9.5, color: '#991b1b' });

        // Parent closes both ends
        if (showParent) {
          var pcx = px + pipeW / 2;
          out += '<path d="M ' + (parentX + parentW / 2) + ' ' + (parentY + parentH) + ' L ' + pcx + ' ' + py + '" fill="none" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="3 3"/>';
          out += drawCross(pcx, (parentY + parentH + py) / 2, 7);
          out += drawLabelPill(pcx, (parentY + parentH + py) / 2 + 16, 'Padre: close(fd[0], fd[1])', box, { mono: true, fontSize: 9.5, color: '#991b1b' });
        }
      }
    }

    if (spec.footerNote) {
      var fy = stageY + stageH + 104;
      box.trackRect(startX, fy - 12, totalW, 24);
      out += '<text x="' + (startX + totalW / 2) + '" y="' + fy + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">' +
        escSvg(spec.footerNote) + '</text>';
    }

    return wrapSvg(out, box);
  }

  /* --------------------------------------------------------------------------
     3. Parser_orden() Data Structure Renderer (Fig. 9)
     -------------------------------------------------------------------------- */
  function renderParserArrayDiagram(spec) {
    var box = createTracker();
    var out = '';
    var inputStr = spec.orden || 'ls -l > archivo &';
    var tokens = spec.tokens || ['ls', '-l', '>', 'archivo'];
    var indEnt = spec.indentrada != null ? spec.indentrada : -1;
    var indSal = spec.indsalida != null ? spec.indsalida : -1;
    var bg = spec.background ? 1 : 0;

    // Top box: input string
    var cellW = 24;
    var startX = 40;
    var topY = 36;
    out += '<text x="' + startX + '" y="' + (topY - 12) + '" font-size="12" font-weight="700" fill="#1e3a5f">Cadena de entrada orden:</text>';
    var chars = inputStr.split('');
    chars.push('\\0');
    box.trackRect(startX, topY, chars.length * cellW, 28);
    for (var i = 0; i < chars.length; i++) {
      var cx = startX + i * cellW;
      var isAmp = chars[i] === '&';
      out += '<rect x="' + cx + '" y="' + topY + '" width="' + cellW + '" height="28" fill="' + (isAmp ? '#fef2f2' : '#f8fafc') + '" stroke="#475569" stroke-width="1.1"/>';
      out += '<text x="' + (cx + cellW / 2) + '" y="' + (topY + 14) + '" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace,Menlo,monospace" font-size="11.5" font-weight="600" fill="' + (isAmp ? '#b91c1c' : '#0f172a') + '">' + escSvg(chars[i]) + '</text>';
    }

    // Bottom: args[] pointer array + char strings
    var arrY = 108;
    var ptrW = 86;
    var rowH = 30;
    out += '<text x="' + startX + '" y="' + (arrY - 14) + '" font-size="12" font-weight="700" fill="#0f766e">Array dinámico args[] devuelto por parser_orden():</text>';

    for (var t = 0; t <= tokens.length; t++) {
      var ry = arrY + t * rowH;
      var isNull = t === tokens.length;
      var isRedir = (t === indEnt || t === indSal);
      var fill = isNull ? '#f1f5f9' : (isRedir ? '#fef5e7' : '#e8f1fb');
      box.trackRect(startX, ry, ptrW, rowH);
      out += '<rect x="' + startX + '" y="' + ry + '" width="' + ptrW + '" height="' + rowH + '" fill="' + fill + '" stroke="#1e3a5f" stroke-width="1.3"/>';
      out += '<text x="' + (startX + ptrW / 2) + '" y="' + (ry + rowH / 2) + '" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace,Menlo,monospace" font-size="11" font-weight="700" fill="#0f253d">' +
        (isNull ? 'NULL' : ('args[' + t + ']')) + '</text>';

      if (!isNull) {
        var strX = startX + ptrW + 54;
        var tokChars = tokens[t].split('');
        tokChars.push('\\0');
        out += '<path d="M ' + (startX + ptrW) + ' ' + (ry + rowH / 2) + ' L ' + strX + ' ' + (ry + rowH / 2) + '" fill="none" stroke="#1e3a5f" stroke-width="1.5" marker-end="url(#ssoo-arrow)"/>';
        for (var k = 0; k < tokChars.length; k++) {
          var kx = strX + k * 24;
          box.trackRect(kx, ry + 2, 24, rowH - 4);
          out += '<rect x="' + kx + '" y="' + (ry + 2) + '" width="24" height="' + (rowH - 4) + '" fill="#ffffff" stroke="#475569" stroke-width="1.1"/>';
          out += '<text x="' + (kx + 12) + '" y="' + (ry + rowH / 2) + '" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace,Menlo,monospace" font-size="11" fill="#0f172a">' + escSvg(tokChars[k]) + '</text>';
        }
        if (t === indEnt || t === indSal) {
          var badgeX = strX + tokChars.length * 24 + 14;
          var lbl = t === indEnt ? 'indentrada = ' + t : 'indsalida = ' + t;
          box.trackRect(badgeX, ry + 4, 118, 22);
          out += '<rect x="' + badgeX + '" y="' + (ry + 4) + '" width="118" height="22" rx="4" fill="#fef5e7" stroke="#b45309" stroke-width="1"/>';
          out += '<text x="' + (badgeX + 59) + '" y="' + (ry + 15) + '" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="700" fill="#6b3406">' + lbl + '</text>';
        }
      }
    }

    // Metadata box
    var metaY = arrY + (tokens.length + 1) * rowH + 18;
    var metaText = '*indentrada = ' + indEnt + '   |   *indsalida = ' + indSal + '   |   *background = ' + bg + '   (& eliminado de args[])';
    box.trackRect(startX, metaY, 540, 28);
    out += '<rect x="' + startX + '" y="' + metaY + '" width="540" height="28" rx="6" fill="#ecfdf3" stroke="#15803d" stroke-width="1.2"/>';
    out += '<text x="' + (startX + 270) + '" y="' + (metaY + 14) + '" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace,Menlo,monospace" font-size="11.5" font-weight="700" fill="#14532d">' + escSvg(metaText) + '</text>';

    return wrapSvg(out, box);
  }

  /* --------------------------------------------------------------------------
     4. Reference Master Sheet (Vista 0)
     -------------------------------------------------------------------------- */
  function renderReferenceMasterDiagram() {
    return renderFlowDiagram({
      groups: [
        { x: 20, y: 18, w: 280, h: 285, label: '1. Ciclo GCC · Make · GDB', tone: 'teal' },
        { x: 320, y: 18, w: 310, h: 285, label: '2. Ciclo Minishell y Procesos POSIX', tone: 'blue' },
        { x: 650, y: 18, w: 310, h: 285, label: '3. Descriptores, Redirecciones y Pipes', tone: 'amber' }
      ],
      nodes: [
        // Col 1
        { id: 'c1', x: 42, y: 55, w: 236, h: 46, label: 'Edición (.c / .h)\nvi · gvim', tone: 'green' },
        { id: 'c2', x: 42, y: 118, w: 236, h: 52, label: 'cpp (-E .i) → comp (-S .s) → as (-c .o)\ngcc -g -Wall -c modulo.c', tone: 'teal' },
        { id: 'c3', x: 42, y: 188, w: 236, h: 48, label: 'ar -rs libshell.a parser.o internas.o\nld: gcc ... -L. -lshell -o minishell', tone: 'purple' },
        { id: 'c4', x: 42, y: 250, w: 236, h: 38, label: 'gdb: break · run · next · step · print · x', tone: 'gray' },

        // Col 2
        { id: 'p1', x: 342, y: 55, w: 266, h: 46, label: 'main(): imprimir_prompt() → leer_linea_ordenes()\nSi "exit" → salir | Si interna → sin fork()', tone: 'blue' },
        { id: 'p2', x: 342, y: 118, w: 266, h: 48, label: 'Orden externa: parser_orden()\npid = fork()  [0=hijo, >0=padre, -1=err]', tone: 'blue' },
        { id: 'p3', x: 342, y: 184, w: 126, h: 52, label: 'Hijo (pid==0)\ndup2() + execvp()\n_exit(FAIL) si err', tone: 'green' },
        { id: 'p4', x: 482, y: 184, w: 126, h: 52, label: 'Padre (pid>0)\nFG: waitpid(pid)\nBG (&): sigue', tone: 'amber' },
        { id: 'p5', x: 342, y: 250, w: 266, h: 38, label: 'SIGCHLD + sigaction() + waitpid(-1, WNOHANG)', tone: 'red' },

        // Col 3
        { id: 'd1', x: 672, y: 55, w: 266, h: 46, label: 'TDA: 0=stdin · 1=stdout · 2=stderr\nopen() devuelve menor descriptor libre', tone: 'amber' },
        { id: 'd2', x: 672, y: 118, w: 266, h: 52, label: 'Redirecciones (< y >): redirec_entrada/salida\nAbren fichero + eliminan op y ruta de args[]', tone: 'amber' },
        { id: 'd3', x: 672, y: 188, w: 266, h: 48, label: 'pipe(fd): fd[0]=lectura · fd[1]=escritura\ndup2(fd[1],1) en escritor · dup2(fd[0],0) en lector', tone: 'purple' },
        { id: 'd4', x: 672, y: 250, w: 266, h: 38, label: 'Cerrar extremos sin uso (EOF=0 y evitar bloqueo)', tone: 'red' }
      ],
      edges: [
        { from: 'c1', to: 'c2' },
        { from: 'c2', to: 'c3' },
        { from: 'c3', to: 'c4', dashed: true },
        { from: 'p1', to: 'p2' },
        { from: 'p2', to: 'p3' },
        { from: 'p2', to: 'p4' },
        { from: 'p4', to: 'p5', dashed: true },
        { from: 'd1', to: 'd2' },
        { from: 'd2', to: 'd3' },
        { from: 'd3', to: 'd4' }
      ]
    });
  }

  function renderDiagram(spec) {
    if (!spec) return '';
    if (spec.type === 'reference-master') return renderReferenceMasterDiagram();
    if (spec.type === 'pipe-scene') return renderPipeDiagram(spec);
    if (spec.type === 'parser-array') return renderParserArrayDiagram(spec);
    return renderFlowDiagram(spec);
  }

  SSOO.diagrams = {
    renderDiagram: renderDiagram,
    buildDiagramFrameHTML: buildDiagramFrameHTML,
    escSvg: escSvg
  };
})(window);
