/* Konfigurator: Felder zusammenstellen und sortieren, Vorschau, Einbett-Code, Bild-Export. */
(function () {
  'use strict';

  var C = window.TCTCard, X = window.TCTExport, CFG = window.TCT_CARD_CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  var el = C.el;
  var DEFAULT_FIELDS = ['website:thecraftedtech.github.io', 'github:TheCraftedTech'];
  var CREDIT = '<!-- Visitenkarte © TheCraftedTech · https://thecraftedtech.github.io/ -->\n';
  var UI_ICONS = {
    grip: '<svg class="ic fill" viewBox="0 0 24 24"><path d="M7 4h3v3H7zM14 4h3v3h-3zM7 10.500h3v3H7zM14 10.500h3v3h-3zM7 17h3v3H7zM14 17h3v3h-3z"/></svg>',
    up: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
    remove: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  function run(q) {
    var root = document.documentElement;
    root.classList.add('builder');
    document.title = 'Visitenkarten-Konfigurator - TheCraftedTech';
    $('builder').hidden = false;

    var form = $('form'), frame = $('preview'), list = $('fieldList'), measured = 420;
    var fields = [], nextId = 1, timer, imageTimer, imageRun = 0, keepAddress = true;

    /* ===== Formular <-> Parameter ========================================== */
    function load(source) {
      Object.keys(C.DEFAULTS).forEach(function (k) {
        var input = form.elements[k];
        if (!input) return;
        var v = source.has(k) ? source.get(k) : C.DEFAULTS[k];
        if (k === 'bgcolor' || k === 'textcolor') {
          var on = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
          form.elements[k + 'On'].checked = on;
          input.value = on ? fullHex(v) : (k === 'bgcolor' ? '#0d0f14' : '#f4f5f7');
        } else if (input.type === 'color') input.value = fullHex(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : C.DEFAULTS[k]);
        else if (k === 'logolink') {
          var other = v !== '0' && v !== '1' && v !== '';
          input.value = other ? 'own' : v || '0';
          form.elements.logolinkUrl.value = other ? v : '';
        } else if (k === 'avatar') {
          var own = ['logo', 'github', 'none'].indexOf(v) < 0;
          input.value = own ? 'own' : v;
          form.elements.avatarUrl.value = own ? v : '';
        } else input.value = v;
      });
      fields = C.rawFields(source).map(function (f) { return { id: nextId++, type: f.type, value: f.value, label: f.label }; });
      renderFields();
    }
    function fullHex(v) {
      v = v.replace('#', '');
      return '#' + (v.length === 3 ? v.replace(/./g, '$&$&') : v).toLowerCase();
    }

    function encodeField(f) {
      var def = C.TYPES[f.type];
      if (def.noValue) return f.type;
      var value = f.value.trim();
      if (!def.noLabel) {
        value = value.replace(/\|/g, '%7C');
        if (f.label.trim()) return f.type + ':' + value + '|' + f.label.trim();
      }
      return f.type + ':' + value;
    }

    function params() {
      var p = new URLSearchParams();
      Object.keys(C.DEFAULTS).forEach(function (k) {
        var input = form.elements[k];
        if (!input || input.disabled && k === 'height') return;
        if ((k === 'bgcolor' || k === 'textcolor') && !form.elements[k + 'On'].checked) return;
        var v = input.value.trim();
        if (k === 'avatar' && v === 'own') v = form.elements.avatarUrl.value.trim() || C.DEFAULTS.avatar;
        if (k === 'logolink' && v === 'own') v = form.elements.logolinkUrl.value.trim() || C.DEFAULTS.logolink;
        if (input.type === 'color') v = v.replace('#', '');
        if (v !== C.DEFAULTS[k]) p.set(k, v);
      });
      var encoded = fields.filter(function (f) { return C.TYPES[f.type].noValue || f.value.trim(); }).map(encodeField);
      if (encoded.join('\n') !== DEFAULT_FIELDS.join('\n')) {
        if (!encoded.length) p.append('f', '');
        encoded.forEach(function (f) { p.append('f', f); });
      }
      return p;
    }

    /* ===== Eigenes Bild ==================================================== */
    var checkedAvatar = null;
    function probe(src, cors, done) {
      var img = new Image();
      if (cors) img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = function () { done(true); };
      img.onerror = function () { done(false); };
      img.src = src;
    }
    function checkAvatar() {
      var choice = form.elements.avatar.value, value = form.elements.avatarUrl.value.trim(), warn = $('avatarWarn');
      $('avatarRow').hidden = choice !== 'own';
      var hasGithub = fields.some(function (f) { return f.type === 'github' && C.resolveField(f); });
      var key = choice === 'own' ? 'own:' + value : choice === 'github' ? 'github:' + hasGithub : choice;
      if (key === checkedAvatar) return;
      checkedAvatar = key;
      function say(text) { if (key === checkedAvatar) { warn.textContent = text; warn.hidden = !text; } }
      say('');
      if (choice === 'github' && !hasGithub) return say('Füge ein Feld „GitHub“ hinzu, dann wird das Profilbild geladen.');
      if (choice !== 'own' || !value) return;
      var src = C.model(new URLSearchParams({ avatar: value })).avatar;
      if (!src) return say('Nur Adressen, die mit https:// beginnen, sind möglich.');
      probe(src, false, function (ok) {
        if (!ok) return say('Das Bild lässt sich nicht laden. Nötig ist die direkte Adresse einer Bilddatei.');
        probe(src, true, function (exportable) {
          if (!exportable) say('Wird auf der Karte angezeigt, fehlt aber im Bild-Export: Der Server erlaubt das nicht.');
        });
      });
    }

    /* ===== Klick aufs Bild ================================================= */
    function checkLogoLink() {
      var choice = form.elements.logolink.value, value = form.elements.logolinkUrl.value.trim(), warn = $('logolinkWarn'), text = '';
      $('logolinkRow').hidden = choice !== 'own';
      var entered = choice === 'own' ? value : choice;
      var target = C.model(new URLSearchParams(params().toString())).logoLink;
      if (choice !== '0' && form.elements.avatar.value === 'none') text = 'Ohne Profilbild gibt es nichts zum Anklicken.';
      else if (choice === '1' && !target) text = 'Füge ein Feld „Website“ hinzu, dann wird das Bild anklickbar.';
      else if (choice === 'own' && entered && !target) text = 'Nur Adressen, die mit https:// beginnen, sind möglich.';
      warn.textContent = text;
      warn.hidden = !text;
    }

    /* ===== Feldliste ======================================================= */
    function renderFields(focusId) {
      list.textContent = '';
      fields.forEach(function (f, index) {
        var def = C.TYPES[f.type], li = el('li', 'frow');
        li.dataset.id = f.id;

        var grip = el('button', 'grip');
        grip.type = 'button'; grip.innerHTML = UI_ICONS.grip; grip.title = 'Ziehen zum Verschieben';
        grip.setAttribute('aria-label', def.label + ' verschieben (Pfeiltasten)');
        grip.addEventListener('pointerdown', function (e) { drag(e, li); });
        grip.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          move(f, e.key === 'ArrowUp' ? -1 : 1);
          list.querySelector('[data-id="' + f.id + '"] .grip').focus();
        });

        var body = el('div', 'fbody'), title = el('div', 'ftitle');
        title.innerHTML = C.iconSvg(def.icon);
        title.appendChild(el('span', '', def.label));
        body.appendChild(title);
        var warn = el('p', 'fwarn', 'Wird so nicht angezeigt. Erwartet: ' + (def.hint || 'ein Wert'));
        function check() { warn.hidden = !f.value.trim() || !!C.resolveField({ type: f.type, value: f.value.trim(), label: '' }); }

        if (f.type === 'qr') {
          var mode = el('select');
          mode.setAttribute('aria-label', 'Inhalt des QR-Codes');
          [['card', 'Link zur digitalen Karte'], ['contact', 'Kontaktdaten (zum Speichern)'], ['url', 'Eigener Link']].forEach(function (o) { mode.add(new Option(o[1], o[0])); });
          mode.value = f.value === 'card' || f.value === 'contact' ? f.value : 'url';
          var url = input(f.value === 'card' || f.value === 'contact' ? '' : f.value, def.hint, 'Ziel des QR-Codes');
          url.hidden = mode.value !== 'url';
          mode.addEventListener('change', function () {
            url.hidden = mode.value !== 'url';
            f.value = mode.value === 'url' ? url.value : mode.value;
            check();
          });
          url.addEventListener('input', function () { f.value = url.value; check(); });
          body.appendChild(mode);
          body.appendChild(url);
        } else if (!def.noValue) {
          var value = input(f.value, def.hint, def.label);
          value.dataset.main = '1';
          value.addEventListener('input', function () { f.value = value.value; check(); });
          body.appendChild(value);
        }
        if (!def.noLabel) {
          var label = input(f.label, f.type === 'qr' ? 'Text unter dem Code (optional)' : 'Eigene Beschriftung (optional)', 'Beschriftung');
          label.maxLength = 60;
          label.addEventListener('input', function () { f.label = label.value; });
          body.appendChild(label);
        }
        check();
        body.appendChild(warn);

        var tools = el('div', 'ftools');
        [['up', 'Nach oben', index === 0, function () { move(f, -1); }],
         ['down', 'Nach unten', index === fields.length - 1, function () { move(f, 1); }],
         ['remove', 'Entfernen', false, function () { fields.splice(fields.indexOf(f), 1); renderFields(); update(); }]
        ].forEach(function (t) {
          var b = el('button', t[0]);
          b.type = 'button'; b.innerHTML = UI_ICONS[t[0]]; b.title = t[1]; b.disabled = t[2];
          b.setAttribute('aria-label', def.label + ': ' + t[1]);
          b.addEventListener('click', t[3]);
          tools.appendChild(b);
        });

        li.appendChild(grip); li.appendChild(body); li.appendChild(tools);
        list.appendChild(li);
        if (f.id === focusId) {
          var first = body.querySelector('input:not([hidden]), select');
          if (first) first.focus();
        }
      });
      $('fieldEmpty').hidden = !!fields.length;
      $('addField').disabled = fields.length >= C.MAX_FIELDS;
    }
    function input(value, placeholder, name) {
      var node = el('input');
      node.value = value; node.placeholder = placeholder || ''; node.maxLength = 300;
      node.setAttribute('aria-label', name);
      return node;
    }
    function move(f, step) {
      var from = fields.indexOf(f), to = from + step;
      if (to < 0 || to >= fields.length) return;
      fields.splice(from, 1);
      fields.splice(to, 0, f);
      renderFields();
      update();
    }
    // Ziehen mit Maus oder Finger
    function drag(e, li) {
      if (e.button !== 0) return;
      e.preventDefault();
      li.classList.add('dragging');
      function onMove(ev) {
        var others = Array.prototype.filter.call(list.children, function (n) { return n !== li; });
        var before = others.filter(function (n) { var r = n.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; })[0] || null;
        if (li.nextElementSibling !== before) list.insertBefore(li, before);
        if (ev.clientY < 60) window.scrollBy(0, -14);
        else if (ev.clientY > window.innerHeight - 60) window.scrollBy(0, 14);
      }
      function onEnd() {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
        var order = Array.prototype.map.call(list.children, function (n) { return +n.dataset.id; });
        fields.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
        renderFields();
        update();
      }
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    }

    var menu = $('addMenu'), addButton = $('addField');
    function toggleMenu(open) {
      menu.hidden = !open;
      addButton.setAttribute('aria-expanded', String(open));
    }
    Object.keys(C.TYPES).forEach(function (type) {
      var def = C.TYPES[type], b = el('button');
      b.type = 'button'; b.innerHTML = C.iconSvg(def.icon); b.dataset.type = type;
      b.appendChild(el('span', '', def.label));
      b.addEventListener('click', function () {
        var f = { id: nextId++, type: type, value: type === 'qr' ? 'card' : '', label: '' };
        fields.push(f);
        toggleMenu(false);
        renderFields(f.id);
        update();
      });
      menu.appendChild(b);
    });
    addButton.addEventListener('click', function () { toggleMenu(menu.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { toggleMenu(false); addButton.focus(); } });

    /* ===== Vorschau und Einbett-Code ======================================= */
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
    function sizes() {
      var layout = form.elements.layout.value, fixed = C.FIXED[layout];
      var w = C.parseSize(form.elements.width.value, 160, 1200), h = fixed ? null : C.parseSize(form.elements.height.value, 56, 1600);
      var base = C.LAYOUT_WIDTH[layout] * (fixed ? 1 : Math.max(1, form.elements.scale.value / 100));
      return {
        width: !w ? 'width:100%;max-width:' + (Math.round(base) + 4) + 'px'
          : w.unit === '%' ? 'width:' + w.n + '%' : 'width:100%;max-width:' + (w.n + 4) + 'px',
        height: h,
        ratio: fixed ? ';height:auto;aspect-ratio:' + (fixed.w + 4) + '/' + (fixed.h + 4) : ''
      };
    }
    function iframeCode(url, title, style) {
      return CREDIT + '<iframe src="' + esc(url) + '"\n        title="' + esc(title) + '" loading="lazy" allow="clipboard-write"\n        style="border:0;' + style + '"></iframe>';
    }
    function autoScript() {
      return '\n<script>\naddEventListener("message", function (e) {\n  if (e.origin !== "' + new URL(CFG.publicUrl).origin + '" || !e.data || e.data.type !== "tct-card") return;\n  document.querySelectorAll("iframe").forEach(function (f) {\n    if (f.contentWindow === e.source) f.style.height = e.data.height + "px";\n  });\n});\n<\/script>';
    }
    function outputs() {
      var query = C.query(params()), url = CFG.publicUrl + query;
      var size = sizes(), h = size.height, canAdjust = !size.ratio && !h;
      var height = !h ? measured + 'px' : h.unit === '%' ? h.n + '%' : (h.n + 4) + 'px';
      var who = form.elements.name.value.trim() || 'TheCraftedTech';
      var code = iframeCode(url, 'Visitenkarte von ' + who, size.width + (size.ratio || ';height:' + height));
      if (h && h.unit === '%') code = '<!-- Höhe in %: Das umgebende Element braucht eine feste Höhe. -->\n' + code;
      if (canAdjust && $('autoHeight').checked) code += autoScript();
      $('autoRow').hidden = !canAdjust;
      $('outLink').value = url;
      $('openLink').href = location.pathname + query;
      $('outFrame').value = code;
      $('longHint').hidden = url.length < 700;
    }

    // Adresszeile mitführen: Neuladen behält die Karte, der Stand lässt sich als Lesezeichen merken.
    function syncAddress(p) {
      var query = C.query(p).slice(1) || 'name=' + encodeURIComponent(form.elements.name.value);
      history.replaceState(null, '', location.pathname + '?builder&' + query + location.hash);
    }

    function update() {
      $('radiusOut').textContent = form.elements.radius.value + ' px';
      $('scaleOut').textContent = form.elements.scale.value + ' %';
      $('qrsizeOut').textContent = form.elements.qrsize.value + ' px';
      var fixed = !!C.FIXED[form.elements.layout.value];
      form.elements.height.disabled = fixed;
      form.elements.height.placeholder = fixed ? 'fest durch Layout' : 'automatisch';
      checkAvatar();
      checkLogoLink();
      clearTimeout(timer);
      timer = setTimeout(function () {
        var p = params(), size = sizes(), h = size.height;
        frame.style.cssText = size.width + size.ratio;
        if (!size.ratio) frame.style.height = h ? (h.unit === '%' ? h.n * 5 : h.n + 4) + 'px' : measured + 'px';   // % bezogen auf 500 px Vorschau
        frame.src = location.pathname + (C.query(p) || '?');
        if (keepAddress) keepAddress = false; else syncAddress(p);
        outputs();
        updateImage();
      }, 250);
    }

    /* ===== Bild-Export ===================================================== */
    var formatSelect = $('imgFormat'), qrSelect = $('imgQr'), picture = $('imgPreview');
    Object.keys(X.FORMATS).forEach(function (k) { formatSelect.add(new Option(X.FORMATS[k].label, k)); });

    function imageModel() { return C.model(new URLSearchParams(params().toString())); }
    function updateImage() {
      var format = formatSelect.value, run = ++imageRun;
      var link = params();
      link.set('image', format);
      var url = CFG.publicUrl + C.query(link);
      $('outImage').value = iframeCode(url, 'Visitenkarte als Bild', 'width:100%;max-width:' + X.FORMATS[format].show + 'px;height:300px') + autoScript();
      $('imgNote').textContent = '';
      clearTimeout(imageTimer);
      imageTimer = setTimeout(function () {
        X.render(imageModel(), format, { qr: qrSelect.value }).then(function (canvas) {
          if (run !== imageRun) return;
          picture.src = canvas.toDataURL('image/png');
          picture.hidden = false;
          var note = canvas.width + ' × ' + canvas.height + ' Pixel' + (X.FORMATS[format].dpi ? ' · ' + X.FORMATS[format].dpi + ' dpi' : '');
          if (X.qrVersion(imageModel(), format, qrSelect.value) > 12) note += ' · Der QR-Code ist sehr fein: vor dem Drucken testen oder „Kontaktdaten“ bzw. weniger Felder wählen.';
          if (canvas.dataset.avatarFailed) note += ' · Das eigene Bild fehlt hier: Sein Server erlaubt den Export nicht. Ein Bild von der eigenen Website oder von GitHub klappt.';
          $('imgNote').textContent = note;
        }).catch(function () {
          if (run !== imageRun) return;
          picture.hidden = true;
          $('imgNote').textContent = 'Der Bild-Export funktioniert online oder über einen lokalen Server, nicht per Doppelklick auf die Datei.';
        });
      }, 150);
    }
    function save(promise) {
      promise.catch(function () { $('imgNote').textContent = 'Das Bild konnte nicht erzeugt werden.'; });
    }
    $('imgDownload').addEventListener('click', function () {
      var format = formatSelect.value, m = imageModel();
      save(X.render(m, format, { qr: qrSelect.value })
        .then(function (canvas) { return X.png(canvas, format); })
        .then(function (blob) { C.download(blob, C.fileName(m) + '-' + format + '.png'); }));
    });
    $('imgCopy').addEventListener('click', function () {
      var format = formatSelect.value, m = imageModel();
      copyPicture(this, X.render(m, format, { qr: qrSelect.value }).then(function (canvas) { return X.png(canvas, format); }));
    });
    function copyPicture(button, blob) {
      C.copyImage(blob).then(function () { flash(button, 'Kopiert ✓'); }, function () {
        flash(button, 'Nicht möglich');
        $('imgNote').textContent = 'Das Bild ließ sich nicht kopieren. Nutze stattdessen „PNG herunterladen“.';
      });
    }
    $('svgDownload').addEventListener('click', function () {
      var m = imageModel();
      try { C.download(X.qrFile(m, qrSelect.value), C.fileName(m) + '-qr.svg'); }
      catch (e) { $('imgNote').textContent = e.message; }
    });
    formatSelect.addEventListener('change', updateImage);
    qrSelect.addEventListener('change', updateImage);

    /* ===== Öffentliche Karten ============================================== */
    var gallery = $('gallery');
    var barTheme = 'dark';
    function buildGallery(shape) {
      gallery.textContent = '';
      gallery.dataset.shape = shape;
      Object.keys(CFG.publicCards).forEach(function (name) { gallery.appendChild(publicItem(name, shape, barTheme)); });
    }
    // Leisten gibt es nur in einem Format, dafür dunkel und hell.
    function publicItem(name, shape, theme) {
      var preset = CFG.publicCards[name], bar = C.isBar(name), item = el('article', bar ? 'pub bar' : 'pub');
      var light = bar && theme === 'light', suffix = bar ? (light ? '&theme=light' : '') : shape === 'square' ? '&layout=square' : '';
      var size = bar ? { w: +preset.width, h: 68 } : C.FIXED[shape];
      var url = C.publicUrl(name, bar ? 'badge' : shape) + (light ? suffix : ''), local = location.pathname + '?' + encodeURIComponent(name) + suffix;
      var file = 'assets/img/cards/' + name + (light ? '-light' : !bar && shape === 'square' ? '-square' : '') + '.png';
      var imageUrl = CFG.publicUrl.replace(/[^\/]*$/, '') + file;
      var box = 'width:100%;max-width:' + (size.w + 4) + 'px;' + (bar ? 'height:' + (size.h + 4) + 'px' : 'height:auto;aspect-ratio:' + (size.w + 4) + '/' + (size.h + 4));

      var what = bar ? preset.title + ' ' + preset.name : 'Visitenkarte ' + preset.label;

      var title = el('div', 'pub-title'), open = el('a', '', 'Öffnen ↗');
      open.href = local; open.target = '_blank'; open.rel = 'noopener';
      title.appendChild(el('h3', '', preset.label));
      if (bar) {
        var themes = el('div', 'seg small');
        themes.setAttribute('role', 'group');
        themes.setAttribute('aria-label', 'Farbschema der Leiste');
        [['dark', 'Dunkel'], ['light', 'Hell']].forEach(function (choice) {
          var b = el('button', '', choice[1]);
          b.type = 'button';
          b.setAttribute('aria-pressed', String((choice[0] === 'light') === light));
          b.addEventListener('click', function () {
            barTheme = choice[0];
            var next = publicItem(name, shape, barTheme);
            item.replaceWith(next);
            next.querySelector('[aria-pressed=true]').focus();
          });
          themes.appendChild(b);
        });
        title.appendChild(themes);
      }
      title.appendChild(open);

      var view = el('iframe');
      view.title = 'Öffentliche Karte ' + preset.label;
      view.src = local;

      var address = el('div', 'pub-url');
      address.appendChild(el('code', '', url.replace('https://', '')));
      address.firstChild.title = url;
      address.appendChild(action('Link kopieren', function () { return url; }));

      var buttons = el('div', 'pub-buttons');
      buttons.appendChild(action('iframe-Code', function () {
        return iframeCode(url, what, box);
      }));
      var picture = el('button', 'btn', 'Bild kopieren');
      picture.type = 'button';
      picture.title = 'Das Bild selbst in die Zwischenablage kopieren';
      picture.addEventListener('click', function () {
        C.copyImage(fetch(file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }))
          .then(function () { flash(picture, 'Kopiert ✓'); }, function () { flash(picture, 'Nicht möglich'); });
      });
      buttons.appendChild(picture);
      buttons.appendChild(action('Bild-Code', function () {
        return CREDIT + '<a href="' + esc(url) + '"><img src="' + imageUrl + '" alt="' + esc(what) + '" width="' + size.w + '"></a>';
      }));
      buttons.children[0].title = 'Code zum Einbetten der Karte kopieren';
      buttons.children[2].title = 'HTML-Code für die Karte als Bild kopieren';
      var use = el('button', 'btn ghost', 'Als Vorlage');
      use.type = 'button';
      use.title = 'In den Konfigurator laden';
      use.addEventListener('click', function () {
        var preset = C.publicParams(name, shape);
        if (light) preset.set('theme', 'light');
        load(preset);
        update();
        $('form').scrollIntoView({ behavior: 'smooth' });
      });
      buttons.appendChild(use);

      [title, view, address, buttons].forEach(function (node) { item.appendChild(node); });
      return item;
    }
    function action(label, value) {
      var button = el('button', 'btn', label);
      button.type = 'button';
      button.addEventListener('click', function () { copyButton(button, value()); });
      return button;
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-shape][aria-pressed]'), function (button) {
      button.addEventListener('click', function () {
        Array.prototype.forEach.call(button.parentNode.children, function (other) { other.setAttribute('aria-pressed', String(other === button)); });
        buildGallery(button.dataset.shape);
      });
    });
    var startShape = window.innerWidth < 600 ? 'square' : 'compact';     // am Handy ist das Quadrat besser lesbar
    Array.prototype.forEach.call(document.querySelectorAll('[data-shape][aria-pressed]'), function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.shape === startShape));
    });
    buildGallery(startShape);

    function flash(button, text) {               // kurze Rückmeldung auf dem Button
      if (!button.dataset.label) button.dataset.label = button.textContent;
      button.textContent = text;
      clearTimeout(button.flashTimer);
      button.flashTimer = setTimeout(function () { button.textContent = button.dataset.label; }, 1600);
    }
    function copyButton(button, value) {
      C.copyText(value).then(function () { flash(button, 'Kopiert ✓'); }, function () { window.prompt('Zum Kopieren markieren:', value); });
    }

    window.addEventListener('message', function (e) {
      if (!e.data || e.data.type !== 'tct-card') return;
      var size = sizes();
      if (e.source !== frame.contentWindow || size.ratio) return;
      if (size.height) return;
      measured = e.data.height;
      frame.style.height = measured + 'px';
      outputs();
    });

    /* ===== Start ============================================================ */
    load(q);                      // ohne Parameter: das Standardprofil
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('reset').addEventListener('click', function () {
      if (!window.confirm('Alle Änderungen verwerfen und zum Standardprofil zurückkehren?')) return;
      load(new URLSearchParams());
      keepAddress = true;
      history.replaceState(null, '', location.pathname + '?builder');
      update();
    });
    $('autoHeight').addEventListener('change', outputs);
    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
      btn.addEventListener('click', function () { copyButton(btn, $(btn.getAttribute('data-copy')).value); });
    });
    update();
  }

  window.TCTBuilder = { run: run };
})();
