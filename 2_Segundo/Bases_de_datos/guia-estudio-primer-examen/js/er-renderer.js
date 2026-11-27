/* ==========================================================================
   Motor SVG para Diagramas MER / MERE y Esquemas Relacionales (Notación UAH)
   Estilo técnico editorial con ajuste automático de viewBox (sin scroll)
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function splitLines(label) {
    return String(label || '').split('\n');
  }

  function textWidthApprox(lines, fontSize) {
    var maxLen = 0;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].length > maxLen) maxLen = lines[i].length;
    }
    return maxLen * (fontSize * 0.58);
  }

  function borderPoint(shape, tx, ty) {
    var dx = tx - shape.x;
    var dy = ty - shape.y;
    if (dx === 0 && dy === 0) return { x: shape.x, y: shape.y };

    if (shape.kind === 'rect' || shape.kind === 'triangle') {
      var hw = shape.w / 2;
      var hh = shape.h / 2;
      var sx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
      var sy = dy !== 0 ? hh / Math.abs(dy) : Infinity;
      var t = Math.min(sx, sy);
      return { x: shape.x + dx * t, y: shape.y + dy * t };
    }

    if (shape.kind === 'diamond') {
      var rw = shape.w / 2;
      var rh = shape.h / 2;
      var denom = Math.abs(dx) / rw + Math.abs(dy) / rh;
      var td = denom > 0 ? 1 / denom : 0;
      return { x: shape.x + dx * td, y: shape.y + dy * td };
    }

    if (shape.kind === 'ellipse') {
      var rx = shape.rx;
      var ry = shape.ry;
      var denomE = Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
      var te = denomE > 0 ? 1 / denomE : 0;
      return { x: shape.x + dx * te, y: shape.y + dy * te };
    }

    return { x: shape.x, y: shape.y };
  }

  function drawLineWithOptions(p1, p2, opts) {
    opts = opts || {};
    var stroke = opts.stroke || '#1e293b';
    var width = opts.strokeWidth || 1.65;
    var dashed = opts.dashed ? ' stroke-dasharray="6 4"' : '';
    var out = '';

    var dx = p2.x - p1.x;
    var dy = p2.y - p1.y;
    var len = Math.hypot(dx, dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    var nx = -uy;
    var ny = ux;

    var arrowLen = 10;
    var endX = opts.arrow ? p2.x - ux * (arrowLen - 2) : p2.x;
    var endY = opts.arrow ? p2.y - uy * (arrowLen - 2) : p2.y;

    if (opts.double) {
      var off = 2.6;
      out +=
        '<line x1="' + (p1.x + nx * off).toFixed(1) + '" y1="' + (p1.y + ny * off).toFixed(1) +
        '" x2="' + (endX + nx * off).toFixed(1) + '" y2="' + (endY + ny * off).toFixed(1) +
        '" stroke="' + stroke + '" stroke-width="' + width + '"' + dashed + ' />';
      out +=
        '<line x1="' + (p1.x - nx * off).toFixed(1) + '" y1="' + (p1.y - ny * off).toFixed(1) +
        '" x2="' + (endX - nx * off).toFixed(1) + '" y2="' + (endY - ny * off).toFixed(1) +
        '" stroke="' + stroke + '" stroke-width="' + width + '"' + dashed + ' />';
    } else {
      out +=
        '<line x1="' + p1.x.toFixed(1) + '" y1="' + p1.y.toFixed(1) +
        '" x2="' + endX.toFixed(1) + '" y2="' + endY.toFixed(1) +
        '" stroke="' + stroke + '" stroke-width="' + width + '"' + dashed + ' />';
    }

    if (opts.arrow) {
      var tipX = p2.x;
      var tipY = p2.y;
      var baseX = tipX - ux * arrowLen;
      var baseY = tipY - uy * arrowLen;
      var wing = 5.0;
      var w1x = baseX + nx * wing;
      var w1y = baseY + ny * wing;
      var w2x = baseX - nx * wing;
      var w2y = baseY - ny * wing;
      out +=
        '<polygon points="' +
        tipX.toFixed(1) + ',' + tipY.toFixed(1) + ' ' +
        w1x.toFixed(1) + ',' + w1y.toFixed(1) + ' ' +
        w2x.toFixed(1) + ',' + w2y.toFixed(1) +
        '" fill="' + stroke + '" />';
    }

    return out;
  }

  function renderTextLines(x, y, lines, opts) {
    opts = opts || {};
    var fs = opts.fontSize || 12;
    var lh = opts.lineHeight || fs * 1.22;
    var fill = opts.fill || '#111827';
    var weight = opts.bold ? ' font-weight="700"' : '';
    var deco = opts.underline ? ' text-decoration="underline"' : '';
    var startY = y - ((lines.length - 1) * lh) / 2 + fs * 0.35;
    var out = '';
    for (var i = 0; i < lines.length; i++) {
      var ly = startY + i * lh;
      out +=
        '<text x="' + x.toFixed(1) + '" y="' + ly.toFixed(1) +
        '" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="' + fs +
        '" fill="' + fill + '"' + weight + deco + '>' + esc(lines[i]) + '</text>';
      if (opts.dashedUnderline) {
        var tw = lines[i].length * fs * 0.56;
        out +=
          '<line x1="' + (x - tw / 2).toFixed(1) + '" y1="' + (ly + 3).toFixed(1) +
          '" x2="' + (x + tw / 2).toFixed(1) + '" y2="' + (ly + 3).toFixed(1) +
          '" stroke="' + fill + '" stroke-width="1.3" stroke-dasharray="3 2" />';
      }
    }
    return out;
  }

  function trackBox(bounds, x1, y1, x2, y2) {
    if (x1 < bounds.minX) bounds.minX = x1;
    if (y1 < bounds.minY) bounds.minY = y1;
    if (x2 > bounds.maxX) bounds.maxX = x2;
    if (y2 > bounds.maxY) bounds.maxY = y2;
  }

  function renderAttributeNode(attr, parentShape, nodeMap, bounds) {
    var out = '';
    var lines = splitLines(attr.label);
    var fs = 11.5;
    var rx = attr.rx || Math.max(40, textWidthApprox(lines, fs) / 2 + 16);
    var ry = attr.ry || Math.max(17, (lines.length * 14) / 2 + 8);
    var shape = { kind: 'ellipse', x: attr.x, y: attr.y, rx: rx, ry: ry };
    if (attr.id) nodeMap[attr.id] = shape;
    trackBox(bounds, attr.x - rx, attr.y - ry, attr.x + rx, attr.y + ry);

    var pStart = borderPoint(parentShape, shape.x, shape.y);
    var pEnd = borderPoint(shape, parentShape.x, parentShape.y);
    out += '<line x1="' + pStart.x.toFixed(1) + '" y1="' + pStart.y.toFixed(1) +
      '" x2="' + pEnd.x.toFixed(1) + '" y2="' + pEnd.y.toFixed(1) +
      '" stroke="#475569" stroke-width="1.25" />';

    var dash = attr.type === 'derived' ? ' stroke-dasharray="5 3"' : '';
    var fill = attr.type === 'pk' ? '#eff3f8' : '#ffffff';
    var stroke = attr.type === 'pk' ? '#1e3a5f' : '#334155';

    out += '<ellipse cx="' + attr.x + '" cy="' + attr.y + '" rx="' + rx + '" ry="' + ry +
      '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"' + dash + ' />';

    if (attr.type === 'multivalued') {
      out += '<ellipse cx="' + attr.x + '" cy="' + attr.y + '" rx="' + (rx - 4) + '" ry="' + (ry - 4) +
        '" fill="none" stroke="' + stroke + '" stroke-width="1.15" />';
    }

    out += renderTextLines(attr.x, attr.y, lines, {
      fontSize: fs,
      bold: attr.type === 'pk' || attr.type === 'partial',
      underline: attr.type === 'pk',
      dashedUnderline: attr.type === 'partial',
      fill: '#111827'
    });

    if (attr.children && attr.children.length) {
      for (var c = 0; c < attr.children.length; c++) {
        out += renderAttributeNode(attr.children[c], shape, nodeMap, bounds);
      }
    }
    return out;
  }

  /**
   * Renderiza un diagrama MER / MERE siguiendo exactamente la notación UAH.
   * Calcula automáticamente un viewBox ajustado para aprovechar toda la pantalla.
   */
  BBDD.renderERDiagram = function (spec) {
    var bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    var nodeMap = {};
    var layerBg = '';
    var layerLinks = '';
    var layerNodes = '';
    var layerAttrs = '';

    // 1. Agregaciones
    if (spec.aggregations) {
      for (var i = 0; i < spec.aggregations.length; i++) {
        var agg = spec.aggregations[i];
        var aggShape = {
          kind: 'rect',
          x: agg.x + agg.w / 2,
          y: agg.y + agg.h / 2,
          w: agg.w,
          h: agg.h
        };
        nodeMap[agg.id] = aggShape;
        trackBox(bounds, agg.x, agg.y, agg.x + agg.w, agg.y + agg.h);
        layerBg +=
          '<rect x="' + agg.x + '" y="' + agg.y + '" width="' + agg.w + '" height="' + agg.h +
          '" rx="5" fill="#f1f5f9" stroke="#1e3a5f" stroke-width="1.65" />' +
          '<text x="' + (agg.x + 12) + '" y="' + (agg.y + 20) +
          '" font-family="system-ui, sans-serif" font-size="12.5" font-weight="800" fill="#1e3a5f">' +
          esc(agg.label) + '</text>';
      }
    }

    // 2. Registrar entidades, relaciones y jerarquías
    var entities = spec.entities || [];
    for (var e = 0; e < entities.length; e++) {
      var ent = entities[e];
      var eLines = splitLines(ent.label);
      var ew = ent.w || Math.max(106, textWidthApprox(eLines, 13) + 28);
      var eh = ent.h || Math.max(44, eLines.length * 16 + 20);
      nodeMap[ent.id] = { kind: 'rect', x: ent.x, y: ent.y, w: ew, h: eh, ref: ent, lines: eLines };
      trackBox(bounds, ent.x - ew / 2, ent.y - eh / 2, ent.x + ew / 2, ent.y + eh / 2);
    }

    var rels = spec.relationships || [];
    for (var r = 0; r < rels.length; r++) {
      var rel = rels[r];
      var rLines = splitLines(rel.label);
      var rw = rel.w || Math.max(110, textWidthApprox(rLines, 12.5) + 46);
      var rh = rel.h || Math.max(58, rLines.length * 15 + 34);
      nodeMap[rel.id] = { kind: 'diamond', x: rel.x, y: rel.y, w: rw, h: rh, ref: rel, lines: rLines };
      trackBox(bounds, rel.x - rw / 2, rel.y - rh / 2, rel.x + rw / 2, rel.y + rh / 2);
    }

    var isas = spec.isaHierarchies || [];
    for (var s = 0; s < isas.length; s++) {
      var isa = isas[s];
      nodeMap[isa.id] = { kind: 'triangle', x: isa.x, y: isa.y, w: 54, h: 42, ref: isa };
      trackBox(bounds, isa.x - 45, isa.y - 22, isa.x + 90, isa.y + 42);
    }

    // 3. Enlaces
    var links = spec.links || [];
    for (var l = 0; l < links.length; l++) {
      var lk = links[l];
      var fromNode = nodeMap[lk.from];
      var toNode = nodeMap[lk.to];
      if (!fromNode || !toNode) continue;

      var pts = lk.waypoints || [];
      if (pts.length === 0) {
        var p1 = borderPoint(fromNode, toNode.x, toNode.y);
        var p2 = borderPoint(toNode, fromNode.x, fromNode.y);
        layerLinks += drawLineWithOptions(p1, p2, {
          double: lk.participation === 'total',
          arrow: !!lk.arrow,
          stroke: lk.stroke || '#1e293b'
        });

        if (lk.role) {
          var mx = (p1.x + p2.x) / 2 + (lk.roleDx || 0);
          var my = (p1.y + p2.y) / 2 + (lk.roleDy || -8);
          var rbw = lk.role.length * 6.8 + 8;
          trackBox(bounds, mx - rbw / 2, my - 12, mx + rbw / 2, my + 4);
          layerLinks +=
            '<rect x="' + (mx - rbw / 2).toFixed(1) + '" y="' + (my - 10).toFixed(1) +
            '" width="' + rbw.toFixed(1) + '" height="14" rx="2" fill="rgba(255,255,255,0.92)" />' +
            '<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) +
            '" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#1e293b">' +
            esc(lk.role) + '</text>';
        }
      } else {
        var fullPts = [];
        var firstTarget = pts[0];
        var lastSource = pts[pts.length - 1];
        fullPts.push(borderPoint(fromNode, firstTarget[0], firstTarget[1]));
        for (var wi = 0; wi < pts.length; wi++) {
          fullPts.push({ x: pts[wi][0], y: pts[wi][1] });
          trackBox(bounds, pts[wi][0] - 8, pts[wi][1] - 8, pts[wi][0] + 8, pts[wi][1] + 8);
        }
        fullPts.push(borderPoint(toNode, lastSource[0], lastSource[1]));

        for (var pi = 0; pi < fullPts.length - 1; pi++) {
          var isLastSeg = pi === fullPts.length - 2;
          layerLinks += drawLineWithOptions(fullPts[pi], fullPts[pi + 1], {
            double: lk.participation === 'total',
            arrow: isLastSeg && !!lk.arrow,
            stroke: lk.stroke || '#1e293b'
          });
        }

        if (lk.role) {
          var midIdx = Math.floor(fullPts.length / 2);
          var rmx = fullPts[midIdx].x + (lk.roleDx || 0);
          var rmy = fullPts[midIdx].y + (lk.roleDy || -8);
          var rbw2 = lk.role.length * 6.8 + 8;
          trackBox(bounds, rmx - rbw2 / 2, rmy - 12, rmx + rbw2 / 2, rmy + 4);
          layerLinks +=
            '<rect x="' + (rmx - rbw2 / 2).toFixed(1) + '" y="' + (rmy - 10).toFixed(1) +
            '" width="' + rbw2.toFixed(1) + '" height="14" rx="2" fill="rgba(255,255,255,0.92)" />' +
            '<text x="' + rmx.toFixed(1) + '" y="' + rmy.toFixed(1) +
            '" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#1e293b">' +
            esc(lk.role) + '</text>';
        }
      }
    }

    // 4. Jerarquías ES
    for (var j = 0; j < isas.length; j++) {
      var hIsa = isas[j];
      var parentShape = nodeMap[hIsa.parent];
      if (parentShape) {
        var topVertex = { x: hIsa.x, y: hIsa.y - 18 };
        var pStartP = borderPoint(parentShape, topVertex.x, topVertex.y);
        layerLinks += drawLineWithOptions(pStartP, topVertex, {
          double: !!hIsa.total,
          stroke: '#1e293b'
        });
      }

      var childTargets = [];
      for (var ch = 0; ch < hIsa.children.length; ch++) {
        var childShape = nodeMap[hIsa.children[ch]];
        if (!childShape) continue;
        var branchStart = { x: hIsa.x, y: hIsa.y + 6 };
        var childBorder = borderPoint(childShape, branchStart.x, branchStart.y);
        childTargets.push(childBorder);
        layerLinks += drawLineWithOptions(branchStart, childBorder, { stroke: '#1e293b' });
      }

      if (hIsa.disjoint && childTargets.length >= 2) {
        var arcY = hIsa.y + 34;
        var leftX = hIsa.x - 36;
        var rightX = hIsa.x + 36;
        layerLinks +=
          '<path d="M ' + leftX + ' ' + arcY + ' Q ' + hIsa.x + ' ' + (arcY + 18) + ' ' + rightX + ' ' + arcY +
          '" fill="none" stroke="#991b1b" stroke-width="1.6" />' +
          '<text x="' + (hIsa.x + 28) + '" y="' + (hIsa.y - 2) +
          '" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#991b1b">disjunta</text>';
      } else if (!hIsa.disjoint) {
        layerLinks +=
          '<text x="' + (hIsa.x + 30) + '" y="' + (hIsa.y - 2) +
          '" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="#475569">solapada</text>';
      }

      if (hIsa.discriminator) {
        trackBox(bounds, hIsa.x + 20, hIsa.y, hIsa.x + 125, hIsa.y + 18);
        layerLinks +=
          '<line x1="' + (hIsa.x + 22) + '" y1="' + (hIsa.y + 8) + '" x2="' + (hIsa.x + 42) + '" y2="' + (hIsa.y + 8) +
          '" stroke="#1e293b" stroke-width="1.3" />' +
          '<text x="' + (hIsa.x + 46) + '" y="' + (hIsa.y + 12) +
          '" font-family="system-ui, sans-serif" font-size="11" font-style="italic" fill="#111827">' +
          esc(hIsa.discriminator) + '</text>';
      }

      var triPts =
        (hIsa.x - 27) + ',' + (hIsa.y - 18) + ' ' +
        (hIsa.x + 27) + ',' + (hIsa.y - 18) + ' ' +
        hIsa.x + ',' + (hIsa.y + 22);
      layerNodes +=
        '<polygon points="' + triPts + '" fill="#f8fafc" stroke="#1e293b" stroke-width="1.75" />' +
        '<text x="' + hIsa.x + '" y="' + (hIsa.y - 2) +
        '" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#1e293b">ES</text>';
    }

    // 5. Restricciones entre relaciones
    var relConsts = spec.relConstraints || [];
    for (var rc = 0; rc < relConsts.length; rc++) {
      var cObj = relConsts[rc];
      var sFrom = nodeMap[cObj.from];
      var sTo = nodeMap[cObj.to];
      if (!sFrom || !sTo) continue;

      if (cObj.type === 'inclusion' || cObj.type === 'exclusion') {
        var cp1 = borderPoint(sFrom, sTo.x, sTo.y);
        var cp2 = borderPoint(sTo, sFrom.x, sFrom.y);
        layerLinks += drawLineWithOptions(cp1, cp2, {
          dashed: true,
          arrow: cObj.type === 'inclusion',
          stroke: '#991b1b',
          strokeWidth: 1.75
        });
        var cmx = (cp1.x + cp2.x) / 2 + (cObj.labelDx || 10);
        var cmy = (cp1.y + cp2.y) / 2 + (cObj.labelDy || 0);
        var cLbl = cObj.label || (cObj.type === 'inclusion' ? '{Inclusión}' : '{Exclusión}');
        trackBox(bounds, cmx - 42, cmy - 10, cmx + 42, cmy + 8);
        layerLinks +=
          '<rect x="' + (cmx - 42) + '" y="' + (cmy - 10) + '" width="84" height="16" rx="3" fill="rgba(255,255,255,0.95)" stroke="#fecaca" />' +
          '<text x="' + cmx + '" y="' + (cmy + 2) +
          '" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#991b1b">' +
          esc(cLbl) + '</text>';
      } else if (cObj.type === 'exclusivity' || cObj.type === 'inclusivity') {
        var ax = cObj.x || (sFrom.x + sTo.x) / 2;
        var ay = cObj.y || (sFrom.y + sTo.y) / 2;
        var rArc = cObj.radius || 34;
        trackBox(bounds, ax - rArc, ay - rArc, ax + rArc + 40, ay + rArc);
        layerLinks +=
          '<path d="M ' + (ax - rArc * 0.5) + ' ' + (ay - rArc * 0.8) +
          ' Q ' + (ax + rArc * 0.7) + ' ' + ay + ' ' + (ax - rArc * 0.5) + ' ' + (ay + rArc * 0.8) +
          '" fill="none" stroke="#991b1b" stroke-width="1.75" />';
        if (cObj.type === 'inclusivity') {
          layerLinks += '<polygon points="' + (ax - rArc * 0.5) + ',' + (ay + rArc * 0.8) + ' ' +
            (ax - rArc * 0.5 - 6) + ',' + (ay + rArc * 0.8 - 8) + ' ' +
            (ax - rArc * 0.5 + 4) + ',' + (ay + rArc * 0.8 - 7) + '" fill="#991b1b" />';
        }
        if (cObj.label) {
          layerLinks +=
            '<text x="' + (ax + 24) + '" y="' + (ay + 4) +
            '" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#991b1b">' +
            esc(cObj.label) + '</text>';
        }
      }
    }

    // 6. Dibujar Entidades y atributos
    for (var ei = 0; ei < entities.length; ei++) {
      var en = entities[ei];
      var sh = nodeMap[en.id];
      var x0 = sh.x - sh.w / 2;
      var y0 = sh.y - sh.h / 2;
      var isWeak = en.type === 'weak';

      layerNodes +=
        '<rect x="' + x0 + '" y="' + y0 + '" width="' + sh.w + '" height="' + sh.h +
        '" rx="2" fill="#ffffff" stroke="#1e3a5f" stroke-width="1.9" />';
      if (isWeak) {
        layerNodes +=
          '<rect x="' + (x0 + 4) + '" y="' + (y0 + 4) + '" width="' + (sh.w - 8) + '" height="' + (sh.h - 8) +
          '" rx="1.5" fill="none" stroke="#1e3a5f" stroke-width="1.35" />';
      }
      layerNodes += renderTextLines(sh.x, sh.y, sh.lines, {
        fontSize: 13,
        bold: true,
        fill: '#111827'
      });

      if (en.attributes) {
        for (var ai = 0; ai < en.attributes.length; ai++) {
          layerAttrs += renderAttributeNode(en.attributes[ai], sh, nodeMap, bounds);
        }
      }
    }

    // 7. Dibujar Relaciones y atributos
    for (var ri = 0; ri < rels.length; ri++) {
      var rl = rels[ri];
      var rsh = nodeMap[rl.id];
      var rxH = rsh.w / 2;
      var ryH = rsh.h / 2;
      var ptsD =
        rsh.x + ',' + (rsh.y - ryH) + ' ' +
        (rsh.x + rxH) + ',' + rsh.y + ' ' +
        rsh.x + ',' + (rsh.y + ryH) + ' ' +
        (rsh.x - rxH) + ',' + rsh.y;

      layerNodes +=
        '<polygon points="' + ptsD + '" fill="#f8fafc" stroke="#1e293b" stroke-width="1.75" />';

      if (rl.type === 'identifying') {
        var rxIn = rxH - 6;
        var ryIn = ryH - 4.5;
        var ptsIn =
          rsh.x + ',' + (rsh.y - ryIn) + ' ' +
          (rsh.x + rxIn) + ',' + rsh.y + ' ' +
          rsh.x + ',' + (rsh.y + ryIn) + ' ' +
          (rsh.x - rxIn) + ',' + rsh.y;
        layerNodes +=
          '<polygon points="' + ptsIn + '" fill="none" stroke="#1e293b" stroke-width="1.3" />';
      }

      layerNodes += renderTextLines(rsh.x, rsh.y, rsh.lines, {
        fontSize: 12,
        bold: true,
        fill: '#111827'
      });

      if (rl.attributes) {
        for (var rai = 0; rai < rl.attributes.length; rai++) {
          layerAttrs += renderAttributeNode(rl.attributes[rai], rsh, nodeMap, bounds);
        }
      }
    }

    // 8. Notas
    var layerNotes = '';
    if (spec.notes) {
      for (var ni = 0; ni < spec.notes.length; ni++) {
        var nt = spec.notes[ni];
        trackBox(bounds, nt.x, nt.y - 14, nt.x + nt.text.length * 6.5, nt.y + 4);
        layerNotes +=
          '<text x="' + nt.x + '" y="' + nt.y +
          '" font-family="system-ui, sans-serif" font-size="11.5" font-style="italic" fill="#475569">' +
          esc(nt.text) + '</text>';
      }
    }

    if (!isFinite(bounds.minX)) {
      bounds = { minX: 0, minY: 0, maxX: spec.width || 960, maxY: spec.height || 540 };
    }
    var pad = 26;
    var vx = Math.floor(bounds.minX - pad);
    var vy = Math.floor(bounds.minY - pad);
    var vw = Math.ceil(bounds.maxX - bounds.minX + pad * 2);
    var vh = Math.ceil(bounds.maxY - bounds.minY + pad * 2);

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vx + ' ' + vy + ' ' + vw + ' ' + vh +
      '" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="' + vx + '" y="' + vy + '" width="' + vw + '" height="' + vh + '" fill="#ffffff" />' +
      layerBg +
      layerAttrs +
      layerLinks +
      layerNodes +
      layerNotes +
      '</svg>'
    );
  };

  /**
   * Renderiza un Diagrama de Esquema Relacional con auto-ajuste estricto de viewBox.
   */
  BBDD.renderRelationalDiagram = function (spec) {
    var bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    var tables = spec.tables || [];
    var tableBoxes = {};
    var colPositions = {};
    var svg = '';

    var rowH = 22;
    var headerH = 24;
    for (var i = 0; i < tables.length; i++) {
      var tb = tables[i];
      var maxLen = tb.name.length;
      for (var c = 0; c < tb.cols.length; c++) {
        var labelLen = tb.cols[c].name.length + (tb.cols[c].fk ? 5 : 0);
        if (labelLen > maxLen) maxLen = labelLen;
      }
      var boxW = tb.w || Math.max(152, maxLen * 7.2 + 28);
      var boxH = tb.cols.length * rowH + 6;
      tableBoxes[tb.id] = { x: tb.x, y: tb.y, w: boxW, h: boxH + headerH, boxBodyH: boxH, cols: tb.cols, name: tb.name };
      trackBox(bounds, tb.x, tb.y - 20, tb.x + boxW, tb.y + boxH + 6);

      for (var ci = 0; ci < tb.cols.length; ci++) {
        var col = tb.cols[ci];
        colPositions[tb.id + '.' + col.name] = {
          xLeft: tb.x,
          xRight: tb.x + boxW,
          yMid: tb.y + ci * rowH + 13
        };
      }
    }

    for (var ti = 0; ti < tables.length; ti++) {
      var tObj = tables[ti];
      var bx = tableBoxes[tObj.id];
      svg +=
        '<text x="' + bx.x + '" y="' + (bx.y - 6) +
        '" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#1e3a5f">' +
        esc(bx.name) + '</text>';

      svg +=
        '<rect x="' + bx.x + '" y="' + bx.y + '" width="' + bx.w + '" height="' + bx.boxBodyH +
        '" fill="#ffffff" stroke="#334155" stroke-width="1.5" rx="2" />';

      var pkCount = 0;
      for (var k = 0; k < bx.cols.length; k++) {
        if (bx.cols[k].pk) pkCount++;
      }
      if (pkCount > 0) {
        svg +=
          '<rect x="' + (bx.x + 1) + '" y="' + (bx.y + 1) + '" width="' + (bx.w - 2) + '" height="' + (pkCount * rowH + 2) +
          '" fill="#eff3f8" rx="1" />' +
          '<line x1="' + bx.x + '" y1="' + (bx.y + pkCount * rowH + 3) + '" x2="' + (bx.x + bx.w) + '" y2="' + (bx.y + pkCount * rowH + 3) +
          '" stroke="#475569" stroke-width="1.15" />';
      }

      for (var cIdx = 0; cIdx < bx.cols.length; cIdx++) {
        var colItem = bx.cols[cIdx];
        var cy = bx.y + cIdx * rowH + 16;
        var deco = colItem.pk ? ' text-decoration="underline"' : '';
        var wt = colItem.pk ? ' font-weight="700"' : '';
        var suffix = colItem.fk ? ' (FK)' : '';
        svg +=
          '<text x="' + (bx.x + 10) + '" y="' + cy +
          '" font-family="ui-monospace, Consolas, monospace" font-size="11.5" fill="#111827"' + wt + deco + '>' +
          esc(colItem.name + suffix) + '</text>';
      }
    }

    var fks = spec.fks || [];
    for (var f = 0; f < fks.length; f++) {
      var fk = fks[f];
      var fromBox = tableBoxes[fk.fromTable];
      var toBox = tableBoxes[fk.toTable];
      if (!fromBox || !toBox) continue;

      var fromYs = [];
      for (var fc = 0; fc < fk.fromCols.length; fc++) {
        var posF = colPositions[fk.fromTable + '.' + fk.fromCols[fc]];
        if (posF) fromYs.push(posF.yMid);
      }
      var fy = fromYs.length ? fromYs.reduce(function (a, b) { return a + b; }, 0) / fromYs.length : fromBox.y + 18;

      var toYs = [];
      for (var tc = 0; tc < fk.toCols.length; tc++) {
        var posT = colPositions[fk.toTable + '.' + fk.toCols[tc]];
        if (posT) toYs.push(posT.yMid);
      }
      var ty = toYs.length ? toYs.reduce(function (a, b) { return a + b; }, 0) / toYs.length : toBox.y + 13;

      var fromRight = fromBox.x + fromBox.w <= toBox.x;
      var fromLeft = toBox.x + toBox.w <= fromBox.x;
      var sx, tx;
      if (fromRight) {
        sx = fromBox.x + fromBox.w;
        tx = toBox.x;
      } else if (fromLeft) {
        sx = fromBox.x;
        tx = toBox.x + toBox.w;
      } else {
        sx = fromBox.x + fromBox.w;
        tx = toBox.x + toBox.w;
      }

      if (fk.fromTable === fk.toTable) {
        sx = fromBox.x + fromBox.w;
        tx = toBox.x + toBox.w;
      }

      var laneOffset = fk.lane || (18 + (f % 4) * 10);
      var midX;
      if (fromRight || fromLeft) {
        midX = (sx + tx) / 2 + (fk.dx || 0);
      } else {
        midX = Math.max(sx, tx) + laneOffset;
      }
      trackBox(bounds, Math.min(sx, midX, tx) - 4, Math.min(fy, ty) - 6, Math.max(sx, midX, tx) + 4, Math.max(fy, ty) + 6);

      var pathD =
        'M ' + sx.toFixed(1) + ' ' + fy.toFixed(1) +
        ' L ' + midX.toFixed(1) + ' ' + fy.toFixed(1) +
        ' L ' + midX.toFixed(1) + ' ' + ty.toFixed(1) +
        ' L ' + tx.toFixed(1) + ' ' + ty.toFixed(1);

      svg += '<path d="' + pathD + '" fill="none" stroke="#1e3a5f" stroke-width="1.45" />';

      var dir = tx > midX ? 1 : -1;
      svg +=
        '<polygon points="' +
        tx.toFixed(1) + ',' + ty.toFixed(1) + ' ' +
        (tx - dir * 8).toFixed(1) + ',' + (ty - 4.2).toFixed(1) + ' ' +
        (tx - dir * 8).toFixed(1) + ',' + (ty + 4.2).toFixed(1) +
        '" fill="#1e3a5f" />';
    }

    if (!isFinite(bounds.minX)) {
      bounds = { minX: 0, minY: 0, maxX: spec.width || 900, maxY: spec.height || 420 };
    }
    var pad = 24;
    var vx = Math.floor(bounds.minX - pad);
    var vy = Math.floor(bounds.minY - pad);
    var vw = Math.ceil(bounds.maxX - bounds.minX + pad * 2);
    var vh = Math.ceil(bounds.maxY - bounds.minY + pad * 2);

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vx + ' ' + vy + ' ' + vw + ' ' + vh +
      '" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="' + vx + '" y="' + vy + '" width="' + vw + '" height="' + vh + '" fill="#ffffff" />' +
      svg +
      '</svg>'
    );
  };

  /**
   * Chuleta visual técnica de Notación Oficial UAH (MER, MERE y Relacional).
   */
  BBDD.renderNotationCheatSheet = function () {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 905 375" preserveAspectRatio="xMidYMid meet">' +
      '<rect x="0" y="0" width="905" height="375" fill="#ffffff" />' +
      '<text x="20" y="26" font-family="system-ui, sans-serif" font-size="13.5" font-weight="800" fill="#1e3a5f">Notación Oficial de Diagramas E-R / E-R Extendido (UAH · Silberschatz)</text>' +

      '<rect x="25" y="45" width="110" height="38" rx="2" fill="#ffffff" stroke="#1e3a5f" stroke-width="1.9" />' +
      '<text x="80" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#111827">Entidad Fuerte</text>' +

      '<rect x="165" y="45" width="110" height="38" rx="2" fill="#ffffff" stroke="#1e3a5f" stroke-width="1.9" />' +
      '<rect x="169" y="49" width="102" height="30" rx="1.5" fill="none" stroke="#1e3a5f" stroke-width="1.3" />' +
      '<text x="220" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#111827">Entidad Débil</text>' +

      '<polygon points="360,40 415,64 360,88 305,64" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7" />' +
      '<text x="360" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#111827">Relación</text>' +

      '<polygon points="500,38 560,64 500,90 440,64" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7" />' +
      '<polygon points="500,43 552,64 500,85 448,64" fill="none" stroke="#1e293b" stroke-width="1.25" />' +
      '<text x="500" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#111827">Identificadora</text>' +

      '<ellipse cx="645" cy="64" rx="45" ry="18" fill="#eff3f8" stroke="#1e3a5f" stroke-width="1.5" />' +
      '<text x="645" y="68" text-anchor="middle" font-size="11.5" font-weight="700" text-decoration="underline" fill="#111827">PK</text>' +

      '<ellipse cx="775" cy="64" rx="58" ry="18" fill="#ffffff" stroke="#334155" stroke-width="1.5" />' +
      '<ellipse cx="775" cy="64" rx="54" ry="14" fill="none" stroke="#334155" stroke-width="1.1" />' +
      '<text x="775" y="68" text-anchor="middle" font-size="11" fill="#111827">Multivaluado</text>' +

      '<ellipse cx="80" cy="130" rx="52" ry="18" fill="#ffffff" stroke="#334155" stroke-width="1.5" stroke-dasharray="5 3" />' +
      '<text x="80" y="134" text-anchor="middle" font-size="11" fill="#111827">Calculado</text>' +

      '<ellipse cx="220" cy="130" rx="60" ry="18" fill="#ffffff" stroke="#334155" stroke-width="1.5" />' +
      '<text x="220" y="133" text-anchor="middle" font-size="11" font-weight="700" fill="#111827">Discriminante</text>' +
      '<line x1="184" y1="137" x2="256" y2="137" stroke="#111827" stroke-width="1.3" stroke-dasharray="3 2" />' +

      '<line x1="320" y1="130" x2="410" y2="130" stroke="#1e293b" stroke-width="1.75" />' +
      '<text x="365" y="152" text-anchor="middle" font-size="11" fill="#334155">Participación Parcial</text>' +

      '<line x1="450" y1="127" x2="540" y2="127" stroke="#1e293b" stroke-width="1.75" />' +
      '<line x1="450" y1="133" x2="540" y2="133" stroke="#1e293b" stroke-width="1.75" />' +
      '<text x="495" y="152" text-anchor="middle" font-size="11" font-weight="700" fill="#111827">Participación Total</text>' +

      '<rect x="580" y="112" width="280" height="64" rx="4" fill="#f8fafc" stroke="#cbd5e1" />' +
      '<text x="720" y="130" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a5f">Cardinalidad: la flecha apunta al lado 1</text>' +
      '<text x="720" y="148" text-anchor="middle" font-size="11" fill="#334155">N:M = sin flechas · 1:1 = flechas ambos lados</text>' +
      '<text x="720" y="164" text-anchor="middle" font-size="11" fill="#334155">1:N = A ◀━━ ◇ ━━ B (1 de A tiene muchos B)</text>' +

      '<text x="20" y="206" font-size="13" font-weight="800" fill="#1e3a5f">MERE: Jerarquías ES y Restricciones entre Relaciones</text>' +
      '<line x1="80" y1="222" x2="80" y2="248" stroke="#1e293b" stroke-width="1.7" />' +
      '<polygon points="55,248 105,248 80,284" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7" />' +
      '<text x="80" y="265" text-anchor="middle" font-size="11.5" font-weight="800" fill="#111827">ES</text>' +
      '<line x1="68" y1="272" x2="45" y2="302" stroke="#1e293b" stroke-width="1.5" />' +
      '<line x1="92" y1="272" x2="115" y2="302" stroke="#1e293b" stroke-width="1.5" />' +
      '<text x="80" y="326" text-anchor="middle" font-size="11" fill="#111827">Parcial y Solapada</text>' +
      '<text x="80" y="340" text-anchor="middle" font-size="10" fill="#64748b">(por defecto)</text>' +

      '<line x1="237" y1="222" x2="237" y2="248" stroke="#1e293b" stroke-width="1.7" />' +
      '<line x1="243" y1="222" x2="243" y2="248" stroke="#1e293b" stroke-width="1.7" />' +
      '<polygon points="215,248 265,248 240,284" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7" />' +
      '<text x="240" y="265" text-anchor="middle" font-size="11.5" font-weight="800" fill="#111827">ES</text>' +
      '<line x1="228" y1="272" x2="205" y2="302" stroke="#1e293b" stroke-width="1.5" />' +
      '<line x1="252" y1="272" x2="275" y2="302" stroke="#1e293b" stroke-width="1.5" />' +
      '<path d="M 205 290 Q 240 306 275 290" fill="none" stroke="#991b1b" stroke-width="1.7" />' +
      '<text x="240" y="326" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Total y Disjunta</text>' +
      '<text x="240" y="340" text-anchor="middle" font-size="10" fill="#64748b">(doble línea + arco)</text>' +

      '<rect x="330" y="228" width="160" height="80" rx="4" fill="#f1f5f9" stroke="#1e3a5f" stroke-width="1.6" />' +
      '<text x="410" y="246" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a5f">Agregación</text>' +
      '<text x="410" y="271" text-anchor="middle" font-size="10.5" fill="#334155">Trata una relación</text>' +
      '<text x="410" y="286" text-anchor="middle" font-size="10.5" fill="#334155">como entidad superior</text>' +
      '<text x="410" y="328" text-anchor="middle" font-size="11" fill="#334155">Evita cuaternarias y redundancia</text>' +

      '<rect x="520" y="228" width="365" height="122" rx="4" fill="#f8fafc" stroke="#cbd5e1" />' +
      '<text x="536" y="250" font-size="11.5" font-weight="700" fill="#991b1b">• {Inclusión}: R1 - - ▶ R2</text>' +
      '<text x="546" y="266" font-size="10.5" fill="#334155">Tupla (e1, e2) en R2 exige existir antes en R1 (ambas entidades).</text>' +
      '<text x="536" y="288" font-size="11.5" font-weight="700" fill="#991b1b">• {Exclusión}: R1 - - - R2</text>' +
      '<text x="546" y="304" font-size="10.5" fill="#334155">Tupla (e1, e2) en R1 NO puede estar en R2 (y viceversa).</text>' +
      '<text x="536" y="326" font-size="11" fill="#334155"><tspan font-weight="700">• Inclusividad / Exclusividad:</tspan> sobre UNA sola entidad común.</text>' +
      '</svg>'
    );
  };
})(window);
