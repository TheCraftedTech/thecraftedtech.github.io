/* Visitenkarte als Bild: zeichnet das Modell auf eine Zeichenfläche (PNG, Druckformate, QR-Code). */
(function () {
  'use strict';

  var C = window.TCTCard;
  var DPI = 600;
  var MM = DPI / 25.4;                 // Pixel je Millimeter

  // Druckformate rechnen in 1/10 mm. show = Anzeigebreite in der Bild-Ansicht.
  var FORMATS = {
    card: { label: 'Wie die Karte', scale: 3, show: 400 },
    print: { label: 'Visitenkarte 85 × 55 mm', w: 850, h: 550, margin: 45, scale: MM / 10, dpi: DPI, show: 640 },
    bleed: { label: '85 × 55 mm mit 3 mm Beschnitt', w: 910, h: 610, margin: 75, scale: MM / 10, dpi: DPI, show: 640 },
    square: { label: 'Quadrat-Sticker 60 × 60 mm', w: 600, h: 600, margin: 36, scale: MM / 10, dpi: DPI, show: 460 },
    qr: { label: 'Nur QR-Code', show: 360 }
  };

  var SANS = "'Plus Jakarta Sans', system-ui, sans-serif";
  var MONO = "'IBM Plex Mono', ui-monospace, monospace";

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['500', '700', '800'].map(function (w) { return document.fonts.load(w + " 20px 'Plus Jakarta Sans'"); })
      .concat(document.fonts.load("400 20px 'IBM Plex Mono'"))).catch(function () {});
  }

  /* ===== Zeichenhilfen ===================================================== */
  function rounded(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function font(m, weight, size, mono) { return weight + ' ' + size + 'px ' + (mono || m.font === 'mono' ? MONO : SANS); }
  function spacing(ctx, value) { if ('letterSpacing' in ctx) ctx.letterSpacing = value + 'px'; }
  function wrap(ctx, text, width) {
    var lines = [], line = '';
    String(text).split(/\s+/).forEach(function (word) {
      var next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width <= width) { line = next; return; }
      if (line) lines.push(line);
      line = word;
      while (ctx.measureText(line).width > width && line.length > 1) {   // sehr lange Wörter umbrechen
        var cut = line.length - 1;
        while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > width) cut--;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    });
    if (line) lines.push(line);
    return lines;
  }
  function ellipsis(ctx, text, width) {
    if (ctx.measureText(text).width <= width) return text;
    while (text.length > 1 && ctx.measureText(text + '…').width > width) text = text.slice(0, -1);
    return text + '…';
  }
  function icon(ctx, name, x, y, size, color) {
    var def = C.ICONS[name], box = def.box || 24, path = new Path2D(def.d);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / box, size / box);
    color = def.color || color;
    if (def.fill) { ctx.fillStyle = color; ctx.fill(path); }
    else { ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
    ctx.restore();
  }
  // Module auf ganze Gerätepixel runden, damit keine feinen Fugen entstehen.
  function drawQR(ctx, matrix, x, y, size, radius) {
    var quiet = 3, n = matrix.length + quiet * 2;
    ctx.save();
    ctx.fillStyle = '#fff';
    rounded(ctx, x, y, size, size, radius);
    ctx.fill();
    var t = ctx.getTransform();
    var left = t.a * x + t.e, top = t.d * y + t.f, step = t.a * size / n;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0a0b0e';
    matrix.forEach(function (row, my) {
      row.forEach(function (dark, mx) {
        if (!dark) return;
        var x0 = Math.round(left + (mx + quiet) * step), y0 = Math.round(top + (my + quiet) * step);
        ctx.fillRect(x0, y0, Math.round(left + (mx + quiet + 1) * step) - x0, Math.round(top + (my + quiet + 1) * step) - y0);
      });
    });
    ctx.restore();
  }

  /* ===== Hintergrund ======================================================= */
  function layer(ctx, w, h) {
    var c = document.createElement('canvas');
    c.width = ctx.canvas.width; c.height = ctx.canvas.height;
    var l = c.getContext('2d');
    l.scale(c.width / w, c.height / h);
    return l;
  }
  function fade(l, w, h, from, to) {          // nach unten ausblenden
    var g = l.createLinearGradient(0, 0, 0, h);
    g.addColorStop(from, '#000'); g.addColorStop(to, 'rgba(0,0,0,0)');
    l.globalCompositeOperation = 'destination-in';
    l.fillStyle = g; l.fillRect(0, 0, w, h);
    l.globalCompositeOperation = 'source-over';
  }
  function glow(ctx, cx, cy, rx, ry, color) {
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, color); g.addColorStop(0.7, color.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = g;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }
  function paste(ctx, l, w, h) { ctx.drawImage(l.canvas, 0, 0, w, h); }

  function background(ctx, m, w, h, logo) {
    var p = m.palette, k = Math.max(1, w / 400);
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, w, h);
    var kind = m.bg;
    if (kind === 'beams' && !ctx.createConicGradient) kind = 'glow';
    if (kind === 'glow' || kind === 'grid') {
      glow(ctx, 0, 0, 320 * k, 220 * k, C.rgba(m.accent, 0.26));
      glow(ctx, w, h, 340 * k, 260 * k, C.rgba(m.accent2, 0.24));
    }
    if (kind === 'grid') {
      var l = layer(ctx, w, h), step = 32 * k;
      l.fillStyle = p.grid;
      for (var x = 0; x < w; x += step) l.fillRect(x, 0, k, h);
      for (var y = 0; y < h; y += step) l.fillRect(0, y, w, k);
      fade(l, w, h, 0, 0.75);
      ctx.globalAlpha = 0.75; paste(ctx, l, w, h); ctx.globalAlpha = 1;
    }
    if (kind === 'beams') {
      var b = layer(ctx, w, h);
      [[0.18, 150, 8, 22, 36, m.accent, 0.45], [0.5, 162, 6, 18, 30, m.accent2, 0.36], [0.82, 174, 8, 22, 36, m.accent, 0.38]].forEach(function (s) {
        var g = b.createConicGradient((s[1] - 90) * Math.PI / 180, w * s[0], -h * 0.06);
        var clear = C.rgba(s[5], 0);
        g.addColorStop(0, clear); g.addColorStop(s[2] / 360, clear); g.addColorStop(s[3] / 360, C.rgba(s[5], s[6]));
        g.addColorStop(s[4] / 360, clear); g.addColorStop(1, clear);
        b.fillStyle = g; b.fillRect(0, 0, w, h);
      });
      fade(b, w, h, 0.2, 0.9);
      paste(ctx, b, w, h);
    }
    if (kind === 'logo' && logo) {
      var tiny = document.createElement('canvas');     // verkleinern + vergrößern = weichgezeichnet
      tiny.width = tiny.height = 24;
      tiny.getContext('2d').drawImage(logo, 0, 0, 24, 24);
      var side = Math.max(w, h) + 60;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tiny, (w - side) / 2, (h - side) / 2, side, side);
      ctx.fillStyle = C.rgba(p.bg, 0.78);
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* ===== Bausteine: jeder liefert { h, draw(x, y) } ======================== */
  function builders(ctx, m, assets, s) {
    var p = m.palette, r = Math.min(m.radius, 12) * s, center = m.align === 'center';
    function textBlock(text, o) {
      ctx.font = font(m, o.weight, o.size * s, o.mono);
      spacing(ctx, (o.spacing || 0) * s);
      var lines = wrap(ctx, o.upper ? text.toUpperCase() : text, o.width), lh = o.size * s * (o.leading || 1.45);
      spacing(ctx, 0);
      return {
        h: lines.length * lh, gap: (o.gap || 0) * s,
        draw: function (x, y) {
          ctx.font = font(m, o.weight, o.size * s, o.mono);
          spacing(ctx, (o.spacing || 0) * s);
          ctx.textBaseline = 'middle';
          ctx.textAlign = o.center ? 'center' : 'left';
          var color = o.color;
          if (o.gradient) {
            var widest = Math.max.apply(null, lines.map(function (line) { return ctx.measureText(line).width; }));
            var start = o.center ? x + (o.width - widest) / 2 : x;
            color = ctx.createLinearGradient(start, y, start + widest, y);
            color.addColorStop(0.05, m.accent); color.addColorStop(0.5, C.mix(m.accent, '#ff4f6d', 0.45)); color.addColorStop(1, m.accent2);
          }
          ctx.fillStyle = color;
          lines.forEach(function (line, i) { ctx.fillText(line, o.center ? x + o.width / 2 : x, y + lh * (i + 0.5)); });
          spacing(ctx, 0);
        }
      };
    }
    function avatar(size, look) {     // look: eigener Eckenradius, ohne Schatten (Leiste)
      return function (x, y) {
        var rad = m.shape === 'circle' ? size / 2 : m.shape === 'square' ? 0 : look ? look.radius : Math.min(m.radius, 30) * size / 104;
        var img = assets.avatar, side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
        ctx.save();
        rounded(ctx, x, y, size, size, rad);
        ctx.shadowColor = look ? 'transparent' : 'rgba(0,0,0,.28)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
        ctx.fillStyle = p.bg; ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.clip();
        ctx.drawImage(img, ((img.naturalWidth || side) - side) / 2, ((img.naturalHeight || side) - side) / 2, side, side, x, y, size, size);
        ctx.restore();
        rounded(ctx, x, y, size, size, rad);
        ctx.strokeStyle = C.rgba(p.fg, 0.14); ctx.lineWidth = Math.max(1, size / 52); ctx.stroke();
      };
    }
    // Kontaktzeile; boxed = mit Rahmen wie in der Karte
    function row(f, width, o) {
      var size = o.size * s, ic = size * 1.2, h = (o.boxed ? size * (o.tight ? 2.9 : 3.07) : size * 1.75);
      var padding = o.boxed ? size * (o.tight ? 0.78 : 0.93) : 0;
      return {
        h: h, gap: o.gap * s,
        draw: function (x, y) {
          if (o.boxed) {
            rounded(ctx, x, y, width, h, r); ctx.fillStyle = p.field; ctx.fill();
            ctx.strokeStyle = p.line; ctx.lineWidth = s; ctx.stroke();
          }
          ctx.font = font(m, 500, size);
          ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
          var space = size * (o.tight ? 0.64 : 0.78), room = width - padding * 2 - ic - space;
          // Druckformate (o.value): Das Discord-Logo ist nur digital erlaubt, daher neutrales Symbol + Name.
          var printed = o.value && f.type === 'discord';
          var label = ellipsis(ctx, printed ? 'Discord: ' + f.plain : o.value ? f.plain : f.text, room);
          var shift = o.center ? Math.max(0, (room - ctx.measureText(label).width) / 2) : 0;
          icon(ctx, printed ? 'users' : f.icon, x + padding + shift, y + (h - ic) / 2, ic, p.accentText);
          ctx.fillStyle = p.fg;
          ctx.fillText(label, x + padding + shift + ic + space, y + h / 2 + size * 0.04);
        }
      };
    }
    function bubbles(fields, width, centered) {
      var size = 46 * s, gap = 8 * s, per = Math.max(1, Math.floor((width + gap) / (size + gap))), rows = Math.ceil(fields.length / per);
      return {
        h: rows * size + (rows - 1) * gap, gap: 8 * s,
        draw: function (x, y) {
          fields.forEach(function (f, i) {
            var line = Math.floor(i / per), inLine = Math.min(per, fields.length - line * per);
            var offset = centered ? (width - inLine * size - (inLine - 1) * gap) / 2 : 0;
            var bx = x + offset + (i % per) * (size + gap), by = y + line * (size + gap);
            rounded(ctx, bx, by, size, size, size / 2); ctx.fillStyle = p.field; ctx.fill();
            ctx.strokeStyle = p.line; ctx.lineWidth = s; ctx.stroke();
            icon(ctx, f.icon, bx + size * 0.28, by + size * 0.28, size * 0.44, p.accentText);
          });
        }
      };
    }
    function qr(content, size, width, caption, centered) {
      var matrix;
      try { matrix = C.qrMatrix(content); } catch (e) { return textBlock(e.message, { size: 12, weight: 500, color: p.dim, width: width, center: centered }); }
      var cap = caption ? textBlock(caption, { size: 12 * size / (148 * s), weight: 700, color: p.dim, width: width, center: centered }) : null;
      return {
        h: size + (cap ? 8 * s + cap.h : 0), gap: 14 * s,
        draw: function (x, y) {
          drawQR(ctx, matrix, x + (centered ? (width - size) / 2 : 0), y, size, Math.min(m.radius, 12) * s);
          if (cap) cap.draw(x, y + size + 8 * s);
        }
      };
    }
    function divider(width) {
      return { h: s, gap: 14 * s, draw: function (x, y) { ctx.fillStyle = p.line; ctx.fillRect(x, y, width, s); } };
    }
    return { textBlock: textBlock, avatar: avatar, row: row, bubbles: bubbles, qr: qr, divider: divider, center: center };
  }

  function height(list) { return list.reduce(function (sum, b, i) { return sum + b.h + (i ? b.gap : 0); }, 0); }
  function stack(list, x, y) { list.forEach(function (b, i) { if (i) y += b.gap; b.draw(x, y); y += b.h; }); }

  /* ===== Format "wie die Karte" =========================================== */
  function headBlocks(b, m, assets, s, width, look) {
    var p = m.palette, center = b.center, head = [];
    if (assets.avatar) {
      var size = Math.min((m.logosize || look.avatar) * s, width), draw = b.avatar(size);
      head.push({ h: size, gap: 0, draw: function (x, y) { draw(center ? x + (width - size) / 2 : x, y); } });
    }
    var first = look.avatarGap;
    if (m.title) head.push(b.textBlock(m.title, { size: 12.5, weight: 700, spacing: 1.5, upper: true, color: p.accentText, width: width, center: center, gap: first }));
    if (m.name) head.push(b.textBlock(m.name, { size: look.name, weight: 800, leading: 1.2, color: p.fg, gradient: m.namestyle === 'gradient', width: width, center: center, gap: m.title ? 4 : first }));
    if (m.text) head.push(b.textBlock(m.text, { size: 14, weight: 500, color: p.dim, width: width, center: center, gap: 8 }));
    return head;
  }
  function cardFields(m, qrChoice) {
    var fields = m.fields.slice();
    if (qrChoice === 'none') fields = fields.filter(function (f) { return f.type !== 'qr'; });
    else if (qrChoice === 'card' || qrChoice === 'contact') {
      fields = fields.filter(function (f) { return f.type !== 'qr'; });
      fields.push({ type: 'qr', block: true, plain: qrChoice, label: '' });
    }
    return fields;
  }
  // columns = 2: Kontaktfelder nebeneinander (Quadrat)
  function bodyBlocks(b, m, s, fields, width, columns) {
    var p = m.palette, center = b.center, body = [], links = [];
    function row(f, w) {
      return b.row(f, w, { size: 14, boxed: m.style === 'boxes', tight: columns > 1, center: m.style === 'plain' && center, gap: m.style === 'boxes' ? 8 : 6 });
    }
    function flush() {
      if (!links.length) return;
      if (m.style === 'icons') body.push(b.bubbles(links, width, center));
      else if (columns < 2) links.forEach(function (f) { body.push(row(f, width)); });
      else {
        var half = (width - 8 * s) / 2;
        for (var i = 0; i < links.length; i++) {
          var next = links[i + 1];
          if (!next || !C.isShort(links[i]) || !C.isShort(next)) { body.push(row(links[i], width)); continue; }
          (function (left, right) {
            body.push({ h: left.h, gap: left.gap, draw: function (x, y) { left.draw(x, y); right.draw(x + half + 8 * s, y); } });
          })(row(links[i], half), row(next, half));
          i++;
        }
      }
      links = [];
    }
    fields.forEach(function (f) {
      if (!f.block) { links.push(f); return; }
      flush();
      if (f.type === 'text') body.push(b.textBlock(f.plain, { size: 13.5, weight: 500, color: p.dim, width: width, center: center, gap: 10 }));
      else if (f.type === 'heading') body.push(b.textBlock(f.plain, { size: 11.5, weight: 700, spacing: 1.4, upper: true, color: p.accentText, width: width, center: center, gap: 18 }));
      else if (f.type === 'divider') body.push(b.divider(width));
      else body.push(b.qr(C.qrContent(m, f.plain), Math.min(m.qrsize * s, width), width, f.label, center));
    });
    flush();
    return body;
  }
  function footBlock(b, m, width) {
    return m.footer ? b.textBlock('thecraftedtech.github.io', { size: 11, weight: 400, mono: true, color: m.palette.dim, width: width, center: b.center }) : null;
  }

  // Hochkant und quer: Höhe ergibt sich aus dem Inhalt
  function cardLayout(ctx, m, assets, qrChoice) {
    var s = m.scale, side = m.layout === 'row', width = m.width && m.width.unit === 'px' ? m.width.n : C.LAYOUT_WIDTH[side ? 'row' : 'card'];
    width = Math.max(240, width);
    var b = builders(ctx, m, assets, s);
    var padX = 24, padTop = side ? 22 : 28, padBottom = side ? 14 : 18;
    var full = width - padX * 2;
    var leftW = side ? Math.floor((full - 22) / 2.2) : full, rightW = side ? full - 22 - leftW : full;
    var head = headBlocks(b, m, assets, s, leftW, { avatar: 104, avatarGap: 16, name: 24 });
    var body = bodyBlocks(b, m, s, cardFields(m, qrChoice), rightW, 1);
    var foot = footBlock(b, m, full);
    var headH = height(head), bodyH = height(body), gapBody = !side && headH && bodyH ? 20 * s : 0;
    var mainH = side ? Math.max(headH, bodyH) : headH + gapBody + bodyH;
    var total = Math.ceil(padTop + mainH + (foot ? 14 * s + foot.h : 0) + padBottom);

    return {
      w: width, h: total,
      draw: function () {
        if (side) {
          stack(head, padX, padTop + (mainH - headH) / 2);
          stack(body, padX + leftW + 22, padTop + (mainH - bodyH) / 2);
        } else {
          stack(head, padX, padTop);
          stack(body, padX, padTop + headH + gapBody);
        }
        if (foot) foot.draw(padX, padTop + mainH + 14 * s);
      }
    };
  }

  // Schmale Leiste: Bild, Titel und Name, rechts die Links als Symbole
  function badgeLayout(ctx, m, assets) {
    var s = m.scale, p = m.palette, W = m.width && m.width.unit === 'px' ? m.width.n : C.LAYOUT_WIDTH.badge;
    var b = builders(ctx, m, assets, s);
    var links = m.fields.filter(function (f) { return !f.block && f.href; }).slice(0, 5);
    var pic = assets.avatar ? (m.logosize || 46) * s : 0, box = 36 * s, gap = 6 * s, space = 12 * s, padX = 13, padY = 11;
    var linksW = links.length ? links.length * box + (links.length - 1) * gap : 0;
    var textW = Math.max(20, W - padX * 2 - (pic ? pic + space : 0) - (linksW ? linksW + space : 0));
    var roleH = m.title ? 15.75 * s : 0, nameH = m.name ? 19.2 * s : 0;
    var H = Math.ceil(Math.max(pic, box, roleH + nameH) + padY * 2);

    function line(text, x, y, o) {              // eine Zeile, zu Langes wird gekürzt
      ctx.font = font(m, o.weight, o.size * s);
      spacing(ctx, (o.spacing || 0) * s);
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      var shown = ellipsis(ctx, o.upper ? text.toUpperCase() : text, textW);
      var color = o.color;
      if (o.gradient) {
        color = ctx.createLinearGradient(x, y, x + ctx.measureText(shown).width, y);
        color.addColorStop(0.05, m.accent); color.addColorStop(0.5, C.mix(m.accent, '#ff4f6d', 0.45)); color.addColorStop(1, m.accent2);
      }
      ctx.fillStyle = color;
      ctx.fillText(shown, x, y);
      spacing(ctx, 0);
    }
    return {
      w: W, h: H,
      draw: function () {
        var x = padX;
        if (pic) { b.avatar(pic, { radius: Math.min(m.radius, 13) * s })(x, (H - pic) / 2); x += pic + space; }
        var y = (H - roleH - nameH) / 2;
        if (m.title) line(m.title, x, y + roleH / 2, { size: 10.5, weight: 700, spacing: 1.26, upper: true, color: p.accentText });
        if (m.name) line(m.name, x, y + roleH + nameH / 2, { size: 16, weight: 800, color: p.fg, gradient: m.namestyle === 'gradient' });
        links.forEach(function (f, i) {
          var bx = W - padX - linksW + i * (box + gap), by = (H - box) / 2;
          rounded(ctx, bx, by, box, box, Math.min(m.radius, 12) * s); ctx.fillStyle = p.field; ctx.fill();
          ctx.strokeStyle = p.line; ctx.lineWidth = s; ctx.stroke();
          icon(ctx, f.icon, bx + (box - 17 * s) / 2, by + (box - 17 * s) / 2, 17 * s, p.accentText);
        });
      }
    };
  }

  // Feste Formate: Größe steht fest, der Inhalt wird eingepasst
  function fixedLayout(ctx, m, assets, qrChoice) {
    var W = m.fixed.w, H = m.fixed.h, side = m.layout === 'compact', padX = side ? 24 : 22, padY = side ? 20 : 22;
    var fields = cardFields(m, qrChoice), full = W - padX * 2, split = side && fields.length;
    var leftW = split ? Math.floor((full - 22) / 2.2) : full, rightW = split ? full - 22 - leftW : full;
    var head, body, foot, headH, bodyH, gapBody, mainH, total;
    for (var s = m.scale; ; s *= 0.95) {
      var b = builders(ctx, m, assets, s);
      head = headBlocks(b, m, assets, s, leftW, { avatar: side ? 92 : 88, avatarGap: 10, name: 22 });
      body = bodyBlocks(b, m, s, fields, rightW, side ? 1 : 2);
      foot = footBlock(b, m, full);
      headH = height(head); bodyH = height(body);
      gapBody = !side && headH && bodyH ? 16 * s : 0;
      mainH = side ? Math.max(headH, bodyH) : headH + gapBody + bodyH;
      total = mainH + (foot ? 12 * s + foot.h : 0);
      if (total <= H - padY * 2 - 2 || s < 0.3) break;
    }
    var top = padY + (H - padY * 2 - total) / 2;
    return {
      w: W, h: H,
      draw: function () {
        if (side) {
          stack(head, padX, top + (mainH - headH) / 2);
          stack(body, padX + leftW + 22, top + (mainH - bodyH) / 2);
        } else {
          stack(head, padX, top);
          stack(body, padX, top + headH + gapBody);
        }
        if (foot) foot.draw(padX, top + mainH + 12 * s);
      }
    };
  }

  /* ===== Druckformate ====================================================== */
  function pickQR(m, choice) {
    var inCard = m.fields.filter(function (f) { return f.type === 'qr'; })[0];
    if (choice === 'none') return null;
    if (choice === 'card') return { content: m.cardUrl, label: 'Digitale Karte' };
    if (choice === 'contact') return { content: C.vcard(m), label: 'Kontakt speichern' };
    return inCard ? { content: C.qrContent(m, inCard.plain), label: inCard.label } : { content: m.cardUrl, label: 'Digitale Karte' };
  }

  // Querformat: links Name und Kontakte, rechts der QR-Code
  function printLayout(ctx, m, assets, format, qrChoice) {
    var f = FORMATS[format], p = m.palette, x = f.margin, innerW = f.w - f.margin * 2, innerH = f.h - f.margin * 2;
    var code = pickQR(m, qrChoice), columnGap = 34;
    var qrSize = code && code.content.length > 150 ? 260 : 220;    // feine Codes brauchen mehr Fläche
    var leftW = innerW - (code ? qrSize + columnGap : 0);
    var fields = m.fields.filter(function (item) { return !item.block || item.type === 'text' || item.type === 'heading'; });
    var s, head, headH, list;

    for (s = 1; ; s *= 0.94) {                // verkleinern, bis alles auf die Karte passt
      var b = builders(ctx, m, assets, s);
      var pic = assets.avatar ? Math.min(240, (m.logosize ? m.logosize * 1.1 : 118)) * s : 0;
      var textX = pic ? pic + 26 * s : 0, textW = leftW - textX;
      var who = [];
      if (m.title) who.push(b.textBlock(m.title, { size: 20, weight: 700, spacing: 2, upper: true, color: p.accentText, width: textW }));
      if (m.name) who.push(b.textBlock(m.name, { size: 42, weight: 800, leading: 1.18, color: p.fg, gradient: m.namestyle === 'gradient', width: textW, gap: 4 }));
      if (m.text) who.push(b.textBlock(m.text, { size: 20, weight: 500, color: p.dim, width: textW, gap: 5 }));
      var whoH = height(who);
      headH = Math.max(pic, whoH);
      head = (function (b, pic, who, whoH, headH, textX) {
        return function (hx, hy) {
          if (pic) b.avatar(pic)(hx, hy + (headH - pic) / 2);
          stack(who, hx + textX, hy + (headH - whoH) / 2);
        };
      })(b, pic, who, whoH, headH, textX);
      list = fields.map(function (item) {
        if (item.type === 'text') return b.textBlock(item.plain, { size: 20, weight: 500, color: p.dim, width: leftW, gap: 12 });
        if (item.type === 'heading') return b.textBlock(item.plain, { size: 18, weight: 700, spacing: 2, upper: true, color: p.accentText, width: leftW, gap: 18 });
        return b.row(item, leftW, { size: 24, boxed: false, value: true, gap: 4 });
      });
      var footNeeded = m.footer && !m.fields.some(function (item) { return item.type === 'website'; });
      if (footNeeded) list.push(b.textBlock('thecraftedtech.github.io', { size: 17, weight: 400, mono: true, color: p.dim, width: leftW, gap: 14 }));
      var total = headH + (list.length ? 30 * s + height(list) : 0);
      if (total <= innerH || s < 0.4) break;
    }
    var contentH = headH + (list.length ? 30 * s + height(list) : 0);
    var codeBlock = code ? builders(ctx, m, assets, 1).qr(code.content, qrSize, qrSize, code.label, true) : null;

    return {
      w: f.w, h: f.h,
      draw: function () {
        var y = f.margin + Math.max(0, (innerH - contentH) / 2);
        head(x, y);
        stack(list, x, y + headH + 30 * s);
        if (codeBlock) codeBlock.draw(f.w - f.margin - qrSize, f.margin + (innerH - codeBlock.h) / 2);
      }
    };
  }

  // Quadrat: Bild, Name, großer QR-Code, wenige Kontakte
  function squareLayout(ctx, m, assets, qrChoice) {
    var f = FORMATS.square, p = m.palette, width = f.w - f.margin * 2, room = f.h - f.margin * 2;
    var code = pickQR(m, qrChoice), items = m.fields.filter(function (item) { return !item.block; }).slice(0, code ? 2 : 5);
    var list;
    for (var s = 1; ; s *= 0.94) {
      var b = builders(ctx, m, assets, s);
      list = [];
      if (assets.avatar) (function () {
        var pic = (code ? 104 : 170) * s, draw = b.avatar(pic);
        list.push({ h: pic, gap: 0, draw: function (x, y) { draw(x + (width - pic) / 2, y); } });
      })();
      if (m.title) list.push(b.textBlock(m.title, { size: 17, weight: 700, spacing: 2, upper: true, color: p.accentText, width: width, center: true, gap: 16 }));
      if (m.name) list.push(b.textBlock(m.name, { size: 38, weight: 800, leading: 1.18, color: p.fg, gradient: m.namestyle === 'gradient', width: width, center: true, gap: 4 }));
      if (code) {
        var q = b.qr(code.content, Math.max(190, 260 * s), width, '', true);
        q.gap = 18 * s;
        list.push(q);
      }
      items.forEach(function (item, i) {
        var line = b.row(item, width, { size: 20, boxed: false, value: true, center: true, gap: 3 });
        if (!i) line.gap = 18 * s;
        list.push(line);
      });
      if (height(list) <= room || s < 0.45) break;
    }
    return { w: f.w, h: f.h, draw: function () { stack(list, f.margin, f.margin + Math.max(0, (room - height(list)) / 2)); } };
  }

  /* ===== Öffentliche Funktionen =========================================== */
  function canvasOf(w, h, scale) {
    var c = document.createElement('canvas');
    c.width = Math.round(w * scale); c.height = Math.round(h * scale);
    var ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    return ctx;
  }

  // options: { qr: 'auto' | 'card' | 'contact' | 'none', scale: Pixel je Einheit (nur "card") }
  function render(m, format, options) {
    var o = options || {}, choice = o.qr || 'auto';
    if (format === 'qr') {
      return new Promise(function (resolve) {
        var code = pickQR(m, choice === 'none' ? 'auto' : choice), matrix = C.qrMatrix(code.content);
        var n = matrix.length + 6, step = Math.max(1, Math.floor(1200 / n)), ctx = canvasOf(n * step, n * step, 1);
        drawQR(ctx, matrix, 0, 0, n * step, 0);
        resolve(ctx.canvas);
      });
    }
    var needsLogo = m.bg === 'logo';
    return Promise.all([loadFonts(), loadImage(m.avatar), needsLogo ? loadImage('assets/img/logo-512.png') : null]).then(function (res) {
      var avatar = res[1], failed = !avatar && m.avatarCustom;     // fremder Server ohne Freigabe
      return (!avatar && m.avatar && !m.avatarCustom ? loadImage('assets/img/logo-512.png') : Promise.resolve(avatar)).then(function (img) {
        var assets = { avatar: img, logo: res[2] }, f = FORMATS[format] || FORMATS.card;
        var measure = canvasOf(10, 10, 1);
        if (format === 'card' || !FORMATS[format]) {
          var scale = o.scale || f.scale, build = m.fixed ? fixedLayout : m.layout === 'badge' ? badgeLayout : cardLayout, size = build(measure, m, assets, choice);
          var ctx = canvasOf(size.w, size.h, scale), layout = build(ctx, m, assets, choice);
          if (failed) ctx.canvas.dataset.avatarFailed = '1';
          rounded(ctx, 0, 0, layout.w, layout.h, m.radius);
          ctx.save(); ctx.clip();
          background(ctx, m, layout.w, layout.h, assets.logo);
          layout.draw();
          ctx.restore();
          if (m.border) {
            rounded(ctx, 0.5, 0.5, layout.w - 1, layout.h - 1, m.radius);
            ctx.strokeStyle = m.palette.line; ctx.lineWidth = 1; ctx.stroke();
          }
          return ctx.canvas;
        }
        var print = canvasOf(f.w, f.h, f.scale);
        var page = format === 'square' ? squareLayout(print, m, assets, choice) : printLayout(print, m, assets, format, choice);
        background(print, m, f.w, f.h, assets.logo);
        page.draw();
        if (failed) print.canvas.dataset.avatarFailed = '1';
        return print.canvas;
      });
    });
  }

  /* ----- PNG-Zusatzangaben: Herkunft und (für den Druck) Auflösung -------- */
  var CREDIT = 'TheCraftedTech Business Card - https://thecraftedtech.github.io/business-card.html';

  function crc32(bytes) {
    var c, crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      c = (crc ^ bytes[i]) & 0xff;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crc = (crc >>> 8) ^ c;
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  function pngChunk(type, data) {
    var chunk = new Uint8Array(data.length + 12), view = new DataView(chunk.buffer);
    view.setUint32(0, data.length);
    for (var i = 0; i < 4; i++) chunk[4 + i] = type.charCodeAt(i);
    chunk.set(data, 8);
    view.setUint32(data.length + 8, crc32(chunk.subarray(4, data.length + 8)));
    return chunk;
  }
  function withMeta(buffer, dpi) {
    var text = 'Software\u0000' + CREDIT, extra = [pngChunk('tEXt', Uint8Array.from(text, function (c) { return c.charCodeAt(0); }))];
    if (dpi) {
      var size = new Uint8Array(9), view = new DataView(size.buffer), perMetre = Math.round(dpi / 0.0254);
      view.setUint32(0, perMetre); view.setUint32(4, perMetre); size[8] = 1;
      extra.push(pngChunk('pHYs', size));
    }
    // direkt hinter dem Kopfblock (IHDR) einfügen
    return new Blob([buffer.slice(0, 33)].concat(extra, [buffer.slice(33)]), { type: 'image/png' });
  }
  function png(canvas, format) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) return reject(new Error('Export fehlgeschlagen'));
        var dpi = FORMATS[format] && FORMATS[format].dpi;
        blob.arrayBuffer().then(function (buffer) { resolve(withMeta(buffer, dpi)); }, reject);
      }, 'image/png');
    });
  }
  function qrFile(m, choice) {                  // QR-Code als SVG (beliebig skalierbar)
    var code = pickQR(m, choice === 'none' ? 'auto' : choice);
    var svg = C.qrSvg(code.content).replace('class="qr" ', 'width="1000" height="1000" ');
    return new Blob(['<!-- ' + CREDIT + ' -->\n', svg], { type: 'image/svg+xml' });
  }

  // Version des QR-Codes im Bild (1–40, je höher desto feiner); 0 = keiner
  function qrVersion(m, format, choice) {
    var inCard = m.fields.some(function (f) { return f.type === 'qr'; });
    if (format === 'card' && (choice === 'none' || (choice === 'auto' && !inCard))) return 0;
    var code = pickQR(m, format === 'qr' && choice === 'none' ? 'auto' : choice);
    try { return code ? C.qrMatrix(code.content).version : 0; } catch (e) { return 0; }
  }

  window.TCTExport = { FORMATS: FORMATS, render: render, png: png, qrFile: qrFile, qrVersion: qrVersion };
})();
