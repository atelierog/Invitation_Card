/* Luxury Invitation Studio – no backend, no third-party requests. */
/* Android QA preview build: isolated Cloudflare Pages project. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var DRAFT_KEY = 'invitationStudioDraft';
  var MAX_IMAGE_BYTES = 15 * 1024 * 1024;
  var MAX_IMAGE_DIM = 2400;

  /* ---------- Static data ---------- */
  var FORMATS = {
    portrait:  { w: 540, h: 756 },
    square:    { w: 540, h: 540 },
    landscape: { w: 756, h: 540 }
  };

  // ink = text colour, accent = highlight colour, bg = [angle, stop1, stop2] or solid string
  var THEMES = {
    classic: { bg: [145, '#fffdf8', '#eee6d7'], ink: '#29251f', accent: '#b89a62' },
    modern:  { bg: [145, '#24282c', '#101316'], ink: '#f6f0e4', accent: '#b89a62' },
    floral:  { bg: [145, '#fff9f5', '#f1e2e3'], ink: '#29251f', accent: '#a87983' },
    emerald: { bg: [145, '#183b32', '#0c2822'], ink: '#f5ecd9', accent: '#d0b77d' },
    minimal: { bg: '#ffffff',                    ink: '#262626', accent: '#8c795d' },
    gold:    { bg: [135, '#fff9e9', '#e7d4a8'], ink: '#29251f', accent: '#9b7940' }
  };

  var OCCASIONS = {
    'Wedding':        ['YOU ARE CORDIALLY INVITED', 'A Celebration of Love', 'An evening to remember', 'We would be delighted to have you join us as we celebrate a special moment. Your presence will make the occasion even more memorable.'],
    'Engagement':     ['TOGETHER WITH THEIR FAMILIES', 'An Engagement Celebration', 'The beginning of forever', 'Please join us as we celebrate the engagement of two hearts. Your blessings will mean the world to us.'],
    'Birthday':       ['YOU ARE INVITED TO', 'A Birthday Celebration', 'Cake, laughter and good company', 'Come celebrate with us for an evening of joy, good food and wonderful company.'],
    'Anniversary':    ['JOIN US TO CELEBRATE', 'An Anniversary Celebration', 'Years of love, laughter and togetherness', 'Share this milestone with us as we celebrate a beautiful journey together.'],
    'Baby Shower':    ['YOU ARE INVITED TO', 'A Baby Shower', 'Sweet little things are on the way', 'Please join us in celebrating the arrival of our little one with an afternoon of joy and blessings.'],
    'Housewarming':   ['PLEASE JOIN US FOR', 'A Housewarming Celebration', 'Our new home, our new beginning', 'We are delighted to invite you to bless our new home with your presence.'],
    'Graduation':     ['YOU ARE INVITED TO', 'A Graduation Celebration', 'A milestone worth celebrating', 'Join us as we celebrate this proud achievement and the exciting journey ahead.'],
    'Corporate Event':['YOU ARE CORDIALLY INVITED', 'An Evening of Connection', 'Insights, ideas and networking', 'We are pleased to invite you to join us for an exclusive evening with industry peers and leaders.'],
    'Product Launch': ['EXCLUSIVE INVITATION', 'The Launch', 'Be the first to experience it', 'Join us for the unveiling of something extraordinary. Your presence will make the evening complete.'],
    'Festive Celebration': ['WITH JOY AND BLESSINGS', 'A Festive Celebration', 'Light, love and togetherness', 'We would be honoured to celebrate this festive occasion with you and your family.'],
    'Private Party':  ['YOU ARE INVITED TO', 'An Intimate Evening', 'By invitation only', 'Join us for an exclusive evening of good company, great conversation and memories to cherish.'],
    'Diamond Awareness Session': ['EXCLUSIVE INVITATION', 'Diamond Awareness Session', 'Discover the brilliance. Understand the value.', 'Explore the 4Cs of diamonds — cut, colour, clarity and carat — and understand how they influence a diamond’s beauty and value. Learn about certification, discover what makes each diamond unique, and get your questions answered by our diamond experts. Join us for an engaging session designed to help you choose with confidence.'],
    'Custom Event':   ['YOU ARE CORDIALLY INVITED', 'Your Event Title', 'A subtitle for your event', 'We would be delighted to have you join us. Your presence will make the occasion even more memorable.']
  };

  var DEFAULTS = {
    occasion: 'Wedding',
    eyebrow: OCCASIONS.Wedding[0], title: OCCASIONS.Wedding[1], subtitle: OCCASIONS.Wedding[2],
    greeting: 'Dear', recipient: '', message: OCCASIONS.Wedding[3],
    date: '', time: '', venue: '', rsvp: '', dress: '', host: 'With warm regards', footer: '',
    headingFont: "'Playfair Display',Georgia,serif", bodyFont: "'Cormorant Garamond',Georgia,serif",
    headingSize: 38, headingWeight: '600', headingStyle: 'normal', headingCase: 'none', headingSpacing: 0,
    bodySize: 15, bodyWeight: '400', headingColor: '#29251f', recipientColor: '#b89a62', bodyColor: '#29251f', detailsColor: '#29251f', closingColor: '#29251f', accentColor: '#b89a62', alignment: 'center',
    theme: 'classic', bgMode: 'theme', bgColor: '#fbf7ed', border: 'double',
    overlayOpacity: 25, overlayColor: '#ffffff',
    format: 'portrait', spacing: 58, gap: 13, quality: '2'
  };

  // Field schema: used to bind inputs, validate drafts and clamp values.
  var TEXT_MAX = { eyebrow: 80, title: 80, subtitle: 100, greeting: 40, recipient: 80, message: 600, date: 60, time: 40, venue: 140, rsvp: 80, dress: 60, host: 80, footer: 120 };
  var RANGES = { headingSize: [22, 54], headingSpacing: [0, 4], bodySize: [10, 22], overlayOpacity: [0, 85], spacing: [28, 85], gap: [5, 25] };
  var COLORS = ['headingColor', 'recipientColor', 'bodyColor', 'detailsColor', 'closingColor', 'accentColor', 'bgColor', 'overlayColor'];
  var HEADING_FONTS = ["'Playfair Display',Georgia,serif", "'Cormorant Garamond',Georgia,serif", "'Great Vibes','Brush Script MT',cursive", "'Montserrat',Arial,sans-serif", "Georgia,'Times New Roman',serif"];
  var BODY_FONTS = ["'Cormorant Garamond',Georgia,serif", "'DM Sans',Arial,sans-serif", "'Montserrat',Arial,sans-serif", "Georgia,'Times New Roman',serif"];
  var ENUMS = {
    occasion: Object.keys(OCCASIONS), alignment: ['center', 'left', 'right'], theme: Object.keys(THEMES),
    bgMode: ['theme', 'custom'], border: ['double', 'solid', 'none'], format: Object.keys(FORMATS),
    quality: ['2', '3'], headingFont: HEADING_FONTS, bodyFont: BODY_FONTS,
    headingWeight: ['400', '500', '600', '700'], headingStyle: ['normal', 'italic'], headingCase: ['none', 'uppercase', 'capitalize'],
    bodyWeight: ['400', '500', '600']
  };
  var BIND_IDS = Object.keys(DEFAULTS).filter(function (k) { return k !== 'theme' && k !== 'bgMode'; });

  var state = JSON.parse(JSON.stringify(DEFAULTS));
  var photo = null;          // HTMLImageElement for the uploaded background (never persisted)
  var photoUrl = null;
  var scale = 1;
  var printing = false;

  /* ---------- Helpers ---------- */
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function hexToRgb(hex) {
    var h = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : '000000';
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) {
    var c = hexToRgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function toast(msg, isErr) {
    var t = $('toast');
    t.textContent = msg; t.classList.toggle('err', !!isErr); t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };

  /** Validate untrusted data (e.g. a saved draft) into a safe state object. */
  function sanitize(raw) {
    var out = JSON.parse(JSON.stringify(DEFAULTS));
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(TEXT_MAX).forEach(function (k) {
      if (typeof raw[k] === 'string') out[k] = raw[k].slice(0, TEXT_MAX[k]);
    });
    Object.keys(RANGES).forEach(function (k) {
      var n = Number(raw[k]);
      if (isFinite(n)) out[k] = clamp(Math.round(n), RANGES[k][0], RANGES[k][1]);
    });
    COLORS.forEach(function (k) {
      if (typeof raw[k] === 'string' && /^#[0-9a-f]{6}$/i.test(raw[k])) out[k] = raw[k].toLowerCase();
    });
    Object.keys(ENUMS).forEach(function (k) {
      if (typeof raw[k] === 'string' && ENUMS[k].indexOf(raw[k]) !== -1) out[k] = raw[k];
    });
    return out;
  }

  /* ---------- Form <-> state ---------- */
  function writeForm() {
    BIND_IDS.forEach(function (k) { var el = $(k); if (el) el.value = state[k]; });
  }
  function readField(el) {
    var k = el.id;
    if (!(k in DEFAULTS)) return;
    var v = el.value;
    if (k in TEXT_MAX) { state[k] = v.slice(0, TEXT_MAX[k]); return; }
    if (k in RANGES) { var n = Number(v); state[k] = isFinite(n) ? clamp(n, RANGES[k][0], RANGES[k][1]) : DEFAULTS[k]; return; }
    state[k] = v;
  }

  /* ---------- Theme / background ---------- */
  function themeBgCss(t) {
    return typeof t.bg === 'string' ? t.bg : 'linear-gradient(' + t.bg[0] + 'deg,' + t.bg[1] + ',' + t.bg[2] + ')';
  }
  function applyTheme(name) {
    var t = THEMES[name]; if (!t) return;
    state.theme = name; state.bgMode = 'theme';
    state.headingColor = t.ink; state.recipientColor = t.accent; state.bodyColor = t.ink;
    state.detailsColor = t.ink; state.closingColor = t.ink; state.accentColor = t.accent;
    ['headingColor','recipientColor','bodyColor','detailsColor','closingColor','accentColor'].forEach(function (k) { $(k).value = state[k]; });
  }
  function applyCustomBg(hex) {
    state.bgMode = 'custom'; state.bgColor = hex;
    var readable = luminance(hex) > 0.4 ? '#29251f' : '#f6f0e4';
    state.headingColor = readable; state.bodyColor = readable; state.detailsColor = readable; state.closingColor = readable;
    ['headingColor','bodyColor','detailsColor','closingColor'].forEach(function (k) { $(k).value = state[k]; });
  }
  function currentBgFill() {
    return state.bgMode === 'custom' ? state.bgColor : THEMES[state.theme].bg;
  }
  function bgCss() {
    var f = currentBgFill();
    return typeof f === 'string' ? f : 'linear-gradient(' + f[0] + 'deg,' + f[1] + ',' + f[2] + ')';
  }

  /* ---------- Render ---------- */
  function formatInvitationDate(value) {
    var raw = String(value || '').trim();
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) return raw;
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) return raw;
    return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  }

  function setText(id, value, placeholder) {
    var el = $(id);
    el.textContent = value || placeholder || '';
    el.classList.toggle('hidden', !value && !placeholder);
    el.classList.toggle('is-placeholder', !value && !!placeholder);
  }

  function render() {
    var s = state, inv = $('invite'), content = $('previewContent');
    var f = FORMATS[s.format];

    ['eyebrow', 'title', 'subtitle', 'message', 'host', 'footer'].forEach(function (k) {
      setText('p-' + k, s[k].trim());
    });
    var hasName = !!s.recipient.trim();
    setText('p-greeting', s.greeting.trim(), '');
    setText('p-recipient', s.recipient.trim(), 'Your Guest');
    $('p-greeting').classList.toggle('is-placeholder', !hasName && !!s.greeting.trim());

    // Structured event details: every value is visibly identified on the invitation.
    var det = $('p-details');
    while (det.firstChild) det.removeChild(det.firstChild);
    var detailItems = [
      ['DATE', formatInvitationDate(s.date)],
      ['TIME', s.time.trim()],
      ['VENUE', s.venue.trim()],
      ['DRESS CODE', s.dress.trim()],
      ['RSVP', s.rsvp.trim()]
    ].filter(function (item) { return !!item[1]; });
    detailItems.forEach(function (item) {
      var row = document.createElement('div');
      var label = document.createElement('span');
      var value = document.createElement('span');
      row.className = 'detail-row';
      label.className = 'detail-label'; label.textContent = item[0];
      value.className = 'detail-value'; value.textContent = item[1];
      row.appendChild(label); row.appendChild(value); det.appendChild(row);
    });
    det.classList.toggle('hidden', !detailItems.length);
    $('detailsRule').classList.toggle('hidden', !detailItems.length);

    var st = inv.style;
    st.setProperty('--inv-bg', bgCss());
    st.setProperty('--heading-color', s.headingColor);
    st.setProperty('--recipient-color', s.recipientColor);
    st.setProperty('--body-color', s.bodyColor);
    st.setProperty('--details-color', s.detailsColor);
    st.setProperty('--closing-color', s.closingColor);
    st.setProperty('--accent', s.accentColor);
    st.setProperty('--h-font', s.headingFont);
    st.setProperty('--b-font', s.bodyFont);
    st.setProperty('--h', s.headingSize);
    st.setProperty('--h-weight', s.headingWeight);
    st.setProperty('--h-style', s.headingStyle);
    st.setProperty('--h-case', s.headingCase);
    st.setProperty('--h-spacing', s.headingSpacing + 'px');
    st.setProperty('--b-weight', s.bodyWeight);
    st.setProperty('--k', (s.bodySize / 15).toFixed(4));
    st.setProperty('--gap', s.gap + 'px');
    st.setProperty('--pad', s.spacing + 'px');
    st.setProperty('--align', s.alignment);
    st.width = f.w + 'px'; st.height = f.h + 'px';
    inv.dataset.border = s.border;
    content.dataset.align = s.alignment;

    // Photo + overlay (overlay only applies when a photo is present)
    var hasPhoto = !!photo;
    $('bgphoto').classList.toggle('hidden', !hasPhoto);
    var o = hexToRgb(s.overlayColor);
    st.setProperty('--overlay', hasPhoto ? 'rgba(' + o.join(',') + ',' + (s.overlayOpacity / 100) + ')' : 'transparent');
    $('bgRemove').classList.toggle('hidden', !hasPhoto);

    // Selected states
    document.querySelectorAll('.style, .swatch').forEach(function (b) {
      var name = b.dataset.style || b.dataset.bg;
      b.setAttribute('aria-pressed', String(s.bgMode === 'theme' && s.theme === name));
    });

    fitContent();
    layoutScale();
  }

  /** Shrink text uniformly when the content is taller than the card. */
  function fitContent() {
    var inv = $('invite'), content = $('previewContent'), f = FORMATS[state.format];
    var avail = f.h - 2 * state.spacing;
    var set = function (v) { inv.style.setProperty('--fit', v.toFixed(3)); };
    set(1);
    var note = $('fitNote');
    if (content.offsetHeight <= avail) { note.textContent = 'Personalised invitation'; return; }
    var lo = 0.4, hi = 1;
    for (var i = 0; i < 9; i++) {
      var mid = (lo + hi) / 2; set(mid);
      if (content.offsetHeight <= avail) lo = mid; else hi = mid;
    }
    set(lo);
    note.textContent = content.offsetHeight > avail
      ? 'Too much text – please shorten it'
      : 'Text auto-sized to fit the card';
  }

  /** Scale the fixed-size card to the available width. */
  function layoutScale() {
    var f = FORMATS[state.format], wrap = $('canvasWrap');
    var avail = printing ? 680 : wrap.clientWidth;
    scale = avail > 0 ? Math.min(1, avail / f.w) : 1;
    var sc = $('scaler');
    sc.style.width = Math.floor(f.w * scale) + 'px';
    sc.style.height = Math.floor(f.h * scale) + 'px';
    $('invite').style.transform = 'scale(' + scale + ')';
  }

  /* ---------- Tabs ---------- */
  function selectTab(btn, focus) {
    document.querySelectorAll('.tab').forEach(function (t) {
      var on = t === btn;
      t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('.tabpage').forEach(function (p) { p.classList.add('hidden'); });
    $(btn.dataset.tab).classList.remove('hidden');
    if (focus) btn.focus();
  }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Input wiring ---------- */
  function onInput(e) {
    var el = e.target;
    if (el.id === 'bgUpload') return;
    if (el.id === 'occasion') { applyOccasion(el.value); render(); return; }
    if (el.id === 'bgColor') { applyCustomBg(el.value); render(); return; }
    if (['headingColor','recipientColor','bodyColor','detailsColor','closingColor','accentColor'].indexOf(el.id) !== -1) { readField(el); render(); return; }
    readField(el); render();
  }
  ['input', 'change'].forEach(function (ev) {
    document.querySelector('.panel').addEventListener(ev, onInput);
  });

  document.querySelectorAll('.style, .swatch').forEach(function (b) {
    b.addEventListener('click', function () {
      applyTheme(b.dataset.style || b.dataset.bg);
      render();
    });
  });

  /** Changing occasion rewrites the copy, but only for fields the user has not edited. */
  function applyOccasion(next) {
    var prev = OCCASIONS[state.occasion] || [], nxt = OCCASIONS[next];
    ['eyebrow', 'title', 'subtitle', 'message'].forEach(function (k, i) {
      if (!state[k].trim() || state[k] === prev[i]) { state[k] = nxt[i]; $(k).value = nxt[i]; }
    });
    if (next === 'Diamond Awareness Session') {
      if (!state.host.trim() || state.host === 'With warm regards') {
        state.host = 'With warm regards'; $('host').value = state.host;
      }
      if (!state.footer.trim()) {
        state.footer = 'We look forward to welcoming you.'; $('footer').value = state.footer;
      }
    }
    state.occasion = next;
  }

  /* ---------- Background image ---------- */
  $('bgUpload').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) { toast('Please choose a PNG, JPG, WebP or GIF image.', true); e.target.value = ''; return; }
    if (file.size > MAX_IMAGE_BYTES) { toast('That image is larger than 15 MB.', true); e.target.value = ''; return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      // Downscale very large photos so the editor and export stay fast on phones.
      var w = img.naturalWidth, h = img.naturalHeight, r = Math.min(1, MAX_IMAGE_DIM / Math.max(w, h));
      var done = function (finalImg, finalUrl) {
        clearPhoto(); photo = finalImg; photoUrl = finalUrl;
        $('bgphoto').src = finalUrl; render(); toast('Background image added.');
      };
      if (r < 1) {
        var c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(h * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (blob) {
          URL.revokeObjectURL(url);
          if (!blob) { toast('Could not process that image.', true); return; }
          var u2 = URL.createObjectURL(blob), i2 = new Image();
          i2.onload = function () { done(i2, u2); };
          i2.onerror = function () { URL.revokeObjectURL(u2); toast('Could not read that image.', true); };
          i2.src = u2;
        }, 'image/jpeg', 0.9);
      } else done(img, url);
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('Could not read that image.', true); };
    img.src = url;
  });
  function clearPhoto() {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photo = null; photoUrl = null; $('bgphoto').removeAttribute('src');
  }
  $('bgRemove').addEventListener('click', function () { clearPhoto(); $('bgUpload').value = ''; render(); });

  /* ---------- Draft / reset ---------- */
  $('saveDraft').addEventListener('click', function () {
    var ok = store.set(DRAFT_KEY, JSON.stringify({ v: 2, state: state }));
    toast(ok ? 'Draft saved on this device (background images are not saved).' : 'Could not save – browser storage is unavailable.', !ok);
  });
  $('loadDraft').addEventListener('click', function () {
    var raw = store.get(DRAFT_KEY), d = null;
    try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
    if (!d) { toast('No saved draft found.', true); return; }
    state = sanitize(d.state || d);   // also accepts drafts from the original version
    writeForm(); render(); toast('Draft loaded.');
  });
  $('reset').addEventListener('click', function () {
    if (!window.confirm('Reset all invitation content?')) return;
    state = JSON.parse(JSON.stringify(DEFAULTS));
    clearPhoto(); $('bgUpload').value = '';
    writeForm(); render(); toast('Invitation reset.');
  });

  /* ---------- Copy text ---------- */
  function invitationText() {
    var s = state;
    return [s.eyebrow, s.title, s.subtitle, (s.greeting + ' ' + s.recipient).trim(), s.message, s.date, s.time, s.venue,
      s.dress && 'Dress code: ' + s.dress, s.rsvp, s.host, s.footer]
      .map(function (x) { return (x || '').trim(); }).filter(Boolean).join('\n\n');
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;font-size:16px';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta); return ok;
  }
  $('copy').addEventListener('click', function () {
    var text = invitationText();
    var done = function (ok) { toast(ok ? 'Invitation text copied.' : 'Copy is not available in this browser.', !ok); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else done(legacyCopy(text));
  });

  /* ---------- Print ---------- */
  $('print').addEventListener('click', function () { window.print(); });
  window.addEventListener('beforeprint', function () { printing = true; layoutScale(); });
  window.addEventListener('afterprint', function () { printing = false; layoutScale(); });

  /* ---------- PNG export (canvas; no SVG foreignObject, works offline) ---------- */
  function cssGradient(ctx, angle, c1, c2, w, h) {
    var a = angle * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
    var len = Math.abs(w * dx) + Math.abs(h * dy);
    var cx = w / 2, cy = h / 2;
    var g = ctx.createLinearGradient(cx - dx * len / 2, cy - dy * len / 2, cx + dx * len / 2, cy + dy * len / 2);
    g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
  }
  function drawCover(ctx, img, w, h) {
    var ir = img.naturalWidth / img.naturalHeight, cr = w / h, sw, sh, sx, sy;
    if (ir > cr) { sh = img.naturalHeight; sw = sh * cr; sx = (img.naturalWidth - sw) / 2; sy = 0; }
    else { sw = img.naturalWidth; sh = sw / cr; sx = 0; sy = (img.naturalHeight - sh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }
  function fontString(cs) {
    return cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  }
  function textNodes(root) {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var el = n.parentElement;
      if (!n.nodeValue.trim() || !el || el.closest('.hidden, .is-placeholder')) continue;
      out.push(n);
    }
    return out;
  }
  function ensureFonts(nodes) {
    var seen = {}, jobs = [];
    nodes.forEach(function (n) {
      var f = fontString(getComputedStyle(n.parentElement));
      if (!seen[f]) { seen[f] = 1; jobs.push(document.fonts.load(f, n.nodeValue).catch(function () {})); }
    });
    return Promise.all(jobs).then(function () { return document.fonts.ready; });
  }

  /** Read each rendered line of a text node straight from the DOM so the PNG matches the preview exactly. */
  function drawTextNode(ctx, node, inv, ratio) {
    var el = node.parentElement, cs = getComputedStyle(el), text = node.nodeValue;
    var range = document.createRange(), lines = [], cur = null, idx = 0, i, ch;
    var base = inv.getBoundingClientRect();
    for (var it = text[Symbol.iterator](), r = it.next(); !r.done; r = it.next()) {
      ch = r.value;
      var len = ch.length;
      if (ch !== '\n' && ch !== '\r') {
        range.setStart(node, idx); range.setEnd(node, idx + len);
        var rects = range.getClientRects();
        if (rects.length) {
          var rc = rects[0];
          if (!cur || Math.abs(rc.top - cur.top) > rc.height * 0.5) { cur = { top: rc.top, h: rc.height, chars: [] }; lines.push(cur); }
          cur.chars.push({ ch: ch, left: rc.left });
        }
      }
      idx += len;
    }
    ctx.font = fontString(cs);
    ctx.fillStyle = cs.color; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    var ls = parseFloat(cs.letterSpacing) || 0;
    var transform = cs.textTransform;
    function displayCharacter(ch, index, chars) {
      if (transform === 'uppercase') return ch.toUpperCase();
      if (transform === 'capitalize' && (index === 0 || !/[\\p{L}\\p{N}]/u.test(chars[index - 1].ch))) return ch.toUpperCase();
      return ch;
    }
    var m = ctx.measureText('Hg');
    var ascent = m.fontBoundingBoxAscent;
    lines.forEach(function (ln) {
      var chars = ln.chars.slice();
      while (chars.length && !chars[0].ch.trim()) chars.shift();
      while (chars.length && !chars[chars.length - 1].ch.trim()) chars.pop();
      if (!chars.length) return;
      var y = (ln.top - base.top) / ratio + (ascent || ln.h * 0.8 / ratio);
      var x0 = (chars[0].left - base.left) / ratio;
      var str = chars.map(function (c, index) { return displayCharacter(c.ch, index, chars); }).join('');
      if (!ls) { ctx.fillText(str, x0, y); return; }
      if ('letterSpacing' in ctx) {
        ctx.letterSpacing = ls + 'px'; ctx.fillText(str, x0, y); ctx.letterSpacing = '0px';
      } else {
        chars.forEach(function (c, index) { ctx.fillText(displayCharacter(c.ch, index, chars), (c.left - base.left) / ratio, y); });
      }
    });
  }

  function buildCanvas(q) {
    var f = FORMATS[state.format], inv = $('invite');
    var ratio = inv.getBoundingClientRect().width / f.w;
    var nodes = textNodes($('previewContent'));
    return ensureFonts(nodes).then(function () {
      var c = document.createElement('canvas');
      c.width = Math.round(f.w * q); c.height = Math.round(f.h * q);
      var ctx = c.getContext('2d');
      ctx.scale(q, q);
      // background
      var fill = currentBgFill();
      ctx.fillStyle = typeof fill === 'string' ? fill : cssGradient(ctx, fill[0], fill[1], fill[2], f.w, f.h);
      ctx.fillRect(0, 0, f.w, f.h);
      if (photo) {
        drawCover(ctx, photo, f.w, f.h);
        var o = hexToRgb(state.overlayColor);
        ctx.fillStyle = 'rgba(' + o.join(',') + ',' + (state.overlayOpacity / 100) + ')';
        ctx.fillRect(0, 0, f.w, f.h);
      }
      // borders
      ctx.strokeStyle = state.accentColor; ctx.lineWidth = 1;
      if (state.border !== 'none') {
        ctx.globalAlpha = state.border === 'solid' ? 0.9 : 0.8;
        ctx.strokeRect(17.5, 17.5, f.w - 35, f.h - 35);
      }
      if (state.border === 'double') {
        ctx.globalAlpha = 0.28; ctx.strokeRect(23.5, 23.5, f.w - 47, f.h - 47);
      }
      ctx.globalAlpha = 1;
      // decorative rule
      var base = inv.getBoundingClientRect(), rule = inv.querySelector('.rule').getBoundingClientRect();
      ctx.fillStyle = state.accentColor;
      ctx.fillRect((rule.left - base.left) / ratio, (rule.top - base.top) / ratio, rule.width / ratio, Math.max(1, rule.height / ratio));
      // text
      nodes.forEach(function (n) { drawTextNode(ctx, n, inv, ratio); });
      return c;
    });
  }

  function safeFilename() {
    var hasRecipient = !!state.recipient.trim();
    var n = (state.recipient.trim() || state.title.trim() || 'Invitation')
      .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '').replace(/\s+/g, ' ')
      .replace(/[. ]+$/g, '').replace(/^[.-]+/, '').slice(0, 90);
    return (n || 'Invitation') + (hasRecipient ? '' : '-Invitation') + '.png';
  }

  $('download').addEventListener('click', function () {
    var btn = $('download'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Preparing…';
    var reset = function () { btn.disabled = false; btn.textContent = label; };
    buildCanvas(Number(state.quality) || 2).then(function (canvas) {
      canvas.toBlob(function (blob) {
        reset();
        if (!blob) { toast('PNG export failed. Try a lower PNG quality, or use Print / PDF.', true); return; }
        var a = document.createElement('a'), url = URL.createObjectURL(blob);
        a.href = url; a.download = safeFilename(); a.rel = 'noopener';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('Invitation downloaded.');
      }, 'image/png');
    }).catch(function () { reset(); toast('PNG export failed. Try Print / PDF instead.', true); });
  });


  /* ---------- V3 bulk personalisation + offline ZIP writer ---------- */
  var bulkExports = [];

  function parseCsvNames(text) {
    var rows = [], row = [], cell = '', quoted = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '"') {
        if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = !quoted;
      } else if (ch === ',' && !quoted) {
        row.push(cell); cell = '';
      } else if ((ch === '\n' || ch === '\r') && !quoted) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.map(function (r) { return (r[0] || '').trim(); }).filter(Boolean).filter(function (name, index) {
      return !(index === 0 && /^(name|recipient|guest|full name)$/i.test(name));
    });
  }

  function uniquePngNames(names) {
    var used = Object.create(null);
    return names.map(function (name, index) {
      var clean = String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
        .replace(/\s+/g, ' ').replace(/[. ]+$/g, '').trim().slice(0, 90) || ('Guest ' + (index + 1));
      var key = clean.toLocaleLowerCase(), count = (used[key] || 0) + 1;
      used[key] = count;
      return { recipient: name, filename: clean + (count > 1 ? ' (' + count + ')' : '') + '.png' };
    });
  }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }

  function crc32(bytes) {
    var crc = -1;
    for (var i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (var j = 0; j < 8; j++) crc = (crc >>> 1) ^ (-(crc & 1) & 0xEDB88320);
    }
    return (crc ^ -1) >>> 0;
  }

  function makeZip(files) {
    var encoder = new TextEncoder(), localParts = [], centralParts = [], offset = 0;
    var stamp = new Date(), dosTime = (stamp.getHours() << 11) | (stamp.getMinutes() << 5) | Math.floor(stamp.getSeconds() / 2);
    var dosDate = ((Math.max(1980, stamp.getFullYear()) - 1980) << 9) | ((stamp.getMonth() + 1) << 5) | stamp.getDate();
    function header(size) { return new Uint8Array(size); }
    return Promise.all(files.map(function (file) { return file.blob.arrayBuffer(); })).then(function (buffers) {
      files.forEach(function (file, index) {
        var name = encoder.encode(file.filename), data = new Uint8Array(buffers[index]), crc = crc32(data);
        var local = header(30 + name.length), lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true); lv.setUint16(10, dosTime, true); lv.setUint16(12, dosDate, true);
        lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
        lv.setUint16(26, name.length, true); lv.setUint16(28, 0, true); local.set(name, 30);
        var central = header(46 + name.length), cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, dosTime, true); cv.setUint16(14, dosDate, true);
        cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
        cv.setUint16(28, name.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
        central.set(name, 46);
        offset += local.length + data.length;
        localParts.push(local, data); centralParts.push(central);
      });
      var centralSize = centralParts.reduce(function (sum, part) { return sum + part.length; }, 0);
      var end = header(22), ev = new DataView(end.buffer);
      ev.setUint32(0, 0x06054b50, true); ev.setUint16(4, 0, true); ev.setUint16(6, 0, true);
      ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
      ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true); ev.setUint16(20, 0, true);
      return new Blob(localParts.concat(centralParts, [end]), { type: 'application/zip' });
    });
  }

  function renderBulkFileList() {
    var list = $('bulkFileList');
    while (list.firstChild) list.removeChild(list.firstChild);
    bulkExports.forEach(function (file, index) {
      var li = document.createElement('li'), label = document.createElement('span'), button = document.createElement('button');
      label.textContent = file.filename;
      button.type = 'button'; button.className = 'ghost small'; button.textContent = 'Download PNG';
      button.addEventListener('click', function () { saveBlob(file.blob, file.filename); });
      li.appendChild(label); li.appendChild(button); list.appendChild(li);
    });
    $('bulkCount').textContent = bulkExports.length + ' PNG' + (bulkExports.length === 1 ? '' : 's') + ' ready';
    $('bulkResults').classList.toggle('hidden', !bulkExports.length);
  }

  $('bulkFile').addEventListener('change', function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast('Please use a names file under 2 MB.', true); event.target.value = ''; return; }
    var reader = new FileReader();
    reader.onload = function () {
      var names = file.name.toLowerCase().endsWith('.csv')
        ? parseCsvNames(String(reader.result || ''))
        : String(reader.result || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      $('bulkNames').value = names.join('\n');
      toast(names.length + ' recipient names imported.');
    };
    reader.onerror = function () { toast('Could not read that file.', true); };
    reader.readAsText(file);
  });

  $('bulkGenerate').addEventListener('click', async function () {
    var names = $('bulkNames').value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!names.length) { toast('Enter or import recipient names first.', true); return; }
    if (names.length > 100) { toast('For smooth phone performance, generate up to 100 names at a time.', true); return; }
    var btn = $('bulkGenerate'), oldLabel = btn.textContent, originalRecipient = state.recipient;
    var files = uniquePngNames(names), generated = [];
    btn.disabled = true; $('bulkZip').disabled = true;
    try {
      for (var i = 0; i < files.length; i++) {
        btn.textContent = 'Creating ' + (i + 1) + ' of ' + files.length + '…';
        state.recipient = files[i].recipient; $('recipient').value = files[i].recipient; render();
        await new Promise(function (resolve) { requestAnimationFrame(function () { resolve(); }); });
        var canvas = await buildCanvas(Number(state.quality) || 2);
        var blob = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
        if (!blob) throw new Error('PNG export failed for ' + files[i].recipient);
        generated.push({ filename: files[i].filename, blob: blob });
      }
      bulkExports = generated;
      renderBulkFileList();
      toast(generated.length + ' personalised PNGs are ready.');
    } catch (error) {
      bulkExports = generated;
      renderBulkFileList();
      toast(error && error.message ? error.message : 'Bulk export failed. Try fewer names.', true);
    } finally {
      state.recipient = originalRecipient; $('recipient').value = originalRecipient; render();
      btn.disabled = false; btn.textContent = oldLabel; $('bulkZip').disabled = !bulkExports.length;
    }
  });

  $('bulkZip').addEventListener('click', function () {
    if (!bulkExports.length) return;
    var btn = $('bulkZip'), oldLabel = btn.textContent;
    btn.disabled = true; btn.textContent = 'Packing ZIP…';
    makeZip(bulkExports).then(function (blob) {
      saveBlob(blob, 'Personalised-Invitations.zip');
      toast('ZIP downloaded. Each invitation is a separate named PNG.');
    }).catch(function () { toast('Could not create the ZIP. Download PNGs individually.', true); })
      .then(function () { btn.disabled = false; btn.textContent = oldLabel; });
  });

  /* ---------- Init ---------- */
  writeForm();
  $('bgColor').value = state.bgColor;
  applyTheme('classic');
  render();

  if (typeof ResizeObserver === 'function') new ResizeObserver(layoutScale).observe($('canvasWrap'));
  else window.addEventListener('resize', layoutScale);
  // Re-fit once web fonts have loaded (text metrics change).
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', render);
})();
