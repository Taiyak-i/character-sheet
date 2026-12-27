/* The Visuals menu: theme, light/dark mode, and every color a player can change.
   Loaded in the page <head> so the saved theme is applied before anything is drawn.
   Everything is stored in this browser under "dndlite.theme". */
(function () {
  "use strict";

  var KEY = "dndlite.theme";
  var root = document.documentElement;

  /* ============================================================
     Muted starting colors (the first of each row is the default)
     ============================================================ */
  var PRESETS = {
    page: {
      dark: [
        ["Midnight ink", "#181b24"], ["Deep slate", "#20242c"], ["Smoky plum", "#241f2b"],
        ["Forest night", "#18221e"], ["Oxblood", "#26191c"], ["Peat", "#221d18"]
      ],
      light: [
        ["Fog", "#f4f4f1"], ["Sage mist", "#dbe0d7"], ["Dusty blue", "#d8dde6"],
        ["Heather", "#e3dae1"], ["Sand", "#e8e1d3"], ["Clay", "#e5d6d0"]
      ]
    },
    tab: {
      dark: [
        ["Slate", "#262a34"], ["Charcoal", "#2a2a30"], ["Dusk plum", "#352c3d"],
        ["Moss", "#2b3731"], ["Wine", "#3a282d"], ["Umber", "#372d26"]
      ],
      light: [
        ["White", "#ffffff"], ["Linen", "#f4efe7"], ["Pale sage", "#e9eee6"],
        ["Powder", "#e7ecf3"], ["Blush", "#f2e5e5"], ["Lilac mist", "#ece5f0"]
      ]
    }
  };
  var DEFAULTS = {
    light: { page: PRESETS.page.light[0][1], tab: PRESETS.tab.light[0][1] },
    dark: { page: PRESETS.page.dark[0][1], tab: PRESETS.tab.dark[0][1] }
  };
  // Ready-made choices for titles, text and accents
  var INKS = [["Ink", "#1c1c20"], ["Crimson", "#a3242b"], ["Bronze", "#8a6508"], ["Forest", "#2c6146"], ["Royal blue", "#24509a"], ["Plum", "#6d3f86"],
    ["Ivory", "#f3ead6"], ["Rose", "#ef9a93"], ["Gold", "#dcb354"], ["Sage", "#a5cfae"], ["Sky", "#9dbdf0"], ["Lilac", "#ccb0ea"]];
  // Colors every theme has. A theme adds its own under "parts".
  var COLORS = [["page", "Page"], ["tab", "Tabs"], ["title", "Tab titles"], ["sub", "Section titles"], ["text", "Text"], ["bar", "Top bar"]];
  var KEYS = ["page", "tab", "title", "sub", "text", "bar", "a1", "a2", "a3"];
  // The themes in the Visuals menu (their looks are in themes.css). Each has its own starting colors for light and dark,
  // a main accent (titles, frames) and a second one. Accents are [on light tabs, on dark tabs].
  var STYLES = {
    standard: { name: "Standard", about: "Clean cards", light: DEFAULTS.light, dark: DEFAULTS.dark,
      parts: [["a1", "Accents"]] },
    medieval: { name: "Medieval", about: "Vellum, ivy and painted initials",
      light: { page: "#24405f", tab: "#ecdfc0" }, dark: { page: "#171018", tab: "#2e2036" }, header: [27, 20, 24],
      accent: [[146, 32, 30], [232, 122, 104]], accent2: [[31, 74, 134], [142, 176, 230]], gilt: ["#b98a2c", "#c9a24a"], pigments: [[146, 32, 30], [31, 74, 134]],
      parts: [["a1", "Red paint"], ["a2", "Blue paint"], ["a3", "Gold leaf"]] },
    victorian: { name: "Victorian", about: "Wallpaper and engraved frames",
      light: { page: "#1f3d34", tab: "#f1e9da" }, dark: { page: "#3a151d", tab: "#1c2a26" }, header: [22, 17, 18],
      accent: [[122, 35, 51], [222, 184, 110]], accent2: [[31, 84, 66], [156, 200, 172]], gilt: ["#a9803a", "#c7a055"],
      parts: [["a1", "Frames"], ["a2", "Fine rules"]] },
    modern: { name: "Modern", about: "Bauhaus shapes on a Swiss grid",
      light: { page: "#dde1e4", tab: "#ffffff" }, dark: { page: "#17191d", tab: "#24272d" }, header: [17, 17, 17],
      accent: [[17, 17, 17], [245, 245, 245]], accent2: [[28, 78, 158], [138, 176, 238]], gilt: ["#f0b400", "#f0b400"], blocks: ["#d3261d", "#1c4e9e", "#f0b400"],
      parts: [["a1", "Left column"], ["a2", "Middle column"], ["a3", "Right column"]] }
  };

  /* ============================================================
     Color math
     ============================================================ */
  var BLACK = [0, 0, 0], WHITE = [255, 255, 255];
  var INK = [28, 28, 32], PAPER = [240, 240, 244];

  // Accepts #rgb or #rrggbb (with or without the #). Returns [r, g, b] or null.
  function hexToRgb(h) {
    var s = String(h == null ? "" : h).trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(s)) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    if (!/^[0-9a-f]{6}$/i.test(s)) return null;
    return [parseInt(s.substr(0, 2), 16), parseInt(s.substr(2, 2), 16), parseInt(s.substr(4, 2), 16)];
  }
  function toHex(c) {
    return "#" + c.map(function (v) {
      v = Math.round(Math.min(255, Math.max(0, v)));
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function luminance(c) {
    var x = c.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * x[0] + 0.7152 * x[1] + 0.0722 * x[2];
  }
  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    if (l1 < l2) { var t = l1; l1 = l2; l2 = t; }
    return (l1 + 0.05) / (l2 + 0.05);
  }
  // Light or dark text, whichever reads better on this background. For in-between
  // backgrounds where neither soft color reaches 4.5:1, fall back to pure black or white.
  function pickText(bg) {
    var best = contrast(bg, INK) >= contrast(bg, PAPER) ? INK : PAPER;
    if (contrast(bg, best) >= 4.5) return best;
    return contrast(bg, BLACK) >= contrast(bg, WHITE) ? BLACK : WHITE;
  }
  // Nudge a color toward `toward` until it has at least `min` contrast against bg.
  function ensure(color, bg, toward, min) {
    for (var t = 0; t <= 1.0001; t += 0.1) {
      var c = mix(color, toward, t);
      if (contrast(c, bg) >= min) return c;
    }
    return toward;
  }

  // A gold for titles that stays readable on this background: the golden-est shade (from a list that
  // runs from classic gold outward to deep bronze and pale champagne) with at least 4.5:1 contrast.
  var GOLDS = [[201, 162, 39], [214, 177, 60], [184, 140, 24], [228, 195, 90], [156, 116, 12], [240, 214, 130],
    [128, 92, 6], [250, 230, 170], [104, 74, 4], [255, 243, 205], [82, 58, 0], [58, 40, 0]];
  function goldFor(bg) {
    for (var i = 0; i < GOLDS.length; i++) if (contrast(GOLDS[i], bg) >= 4.5) return GOLDS[i];
    // Mid-tone backgrounds: the most readable gold, as long as it is at least a clear 3.5:1 for these bold titles
    var best = null, bestC = 0;
    for (var j = 0; j < GOLDS.length; j++) { var k = contrast(GOLDS[j], bg); if (k > bestC) { bestC = k; best = GOLDS[j]; } }
    if (bestC >= 3.5) return best;
    return pickText(bg); // nothing golden reads well here: plain text color
  }

  function hsvToRgb(h, s, v) {
    var c = v * s, hp = (h % 360) / 60, x = c * (1 - Math.abs((hp % 2) - 1)), r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; }
    else if (hp < 2) { r = x; g = c; }
    else if (hp < 3) { g = c; b = x; }
    else if (hp < 4) { g = x; b = c; }
    else if (hp < 5) { r = x; b = c; }
    else { r = c; b = x; }
    var m = v - c;
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
  }
  function rgbToHsv(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, h = 0;
    if (d) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    return { h: h, s: max ? d / max : 0, v: max };
  }

  /* ============================================================
     From one background color to every color the page needs
     ============================================================ */
  // `text` is the player's own text color, if they picked one
  function derive(hex, text) {
    var bg = hexToRgb(hex) || [255, 255, 255];
    var fg = pickText(bg), dark = luminance(fg) > luminance(bg);
    if (text) fg = hexToRgb(text) || fg;
    var tag = mix(bg, [138, 111, 196], dark ? 0.4 : 0.22);
    return {
      bg: bg, fg: fg, dark: dark,
      line: mix(bg, fg, 0.28),       // borders
      faint: mix(bg, fg, 0.12),      // thin dividers
      soft: mix(bg, fg, 0.06),       // slightly different blocks
      input: dark ? mix(bg, BLACK, 0.3) : mix(bg, WHITE, 0.65),
      btn: mix(bg, fg, 0.1),
      btnHover: mix(bg, fg, 0.2),
      muted: ensure(mix(fg, bg, 0.4), bg, fg, 4.5),
      tag: tag, tagFg: pickText(tag),
      warn: ensure(dark ? [232, 179, 90] : [154, 91, 0], bg, fg, 4.5),
      gold: goldFor(bg),
      ring: dark ? [107, 90, 31] : [255, 241, 194]
    };
  }

  function setVars(prefix, d) {
    var s = root.style;
    function set(name, v) { s.setProperty("--" + prefix + "-" + name, typeof v === "string" ? v : toHex(v)); }
    set("bg", d.bg); set("fg", d.fg); set("line", d.line); set("faint", d.faint); set("soft", d.soft);
    set("input", d.input); set("btn", d.btn); set("btn-hover", d.btnHover); set("muted", d.muted);
    set("tag", d.tag); set("tag-fg", d.tagFg); set("warn", d.warn); set("ring", d.ring); set("gold", d.gold); set("accent2", d.accent2);
    set("scheme", d.dark ? "dark" : "light");
  }

  /* ============================================================
     Saved settings
     ============================================================ */
  var state = load();

  // No colors of their own yet: { light: { page: null, ... }, dark: { ... } }
  function blank() {
    var o = { light: {}, dark: {} };
    KEYS.forEach(function (k) { o.light[k] = o.dark[k] = null; });
    return o;
  }
  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) raw = {};
    var prefersDark = false;
    try { prefersDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) { }
    var st = {
      mode: raw.mode === "dark" || raw.mode === "light" ? raw.mode : (prefersDark ? "dark" : "light"),
      style: STYLES.hasOwnProperty(raw.style) ? raw.style : "standard",
      sets: {}, // colors picked while another theme was on; Standard's are in colors
      schools: raw.schools !== false, // spell names tinted by school
      colors: blank()
    };
    ["light", "dark"].forEach(function (m) {
      KEYS.forEach(function (k) {
        var v = raw.colors && raw.colors[m] && raw.colors[m][k];
        var rgb = hexToRgb(v);
        st.colors[m][k] = rgb ? toHex(rgb) : null;
        Object.keys(STYLES).forEach(function (s) {
          if (s === "standard") return;
          var set = st.sets[s] = st.sets[s] || blank();
          var r = raw.sets && raw.sets[s] && raw.sets[s][m] && hexToRgb(raw.sets[s][m][k]);
          set[m][k] = r ? toHex(r) : null;
        });
      });
    });
    return st;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode etc.: just don't remember */ }
  }
  // The person's own colors for the theme and mode that are on
  function picked() {
    return (state.style === "standard" ? state.colors : state.sets[state.style])[state.mode];
  }
  function current(key) {
    return picked()[key] || STYLES[state.style][state.mode][key] || shown[key];
  }
  var shown = {}; // what the theme itself uses for each color the player has not changed

  // Subtle spell-name colors, one for each school of magic. Each is nudged until it is readable on the tab color.
  var SCHOOL_COLORS = {
    abjuration: [[62, 108, 176], [142, 180, 232]], conjuration: [[150, 104, 20], [222, 188, 118]],
    divination: [[24, 122, 134], [126, 204, 212]], enchantment: [[176, 66, 126], [234, 158, 200]],
    evocation: [[184, 68, 46], [240, 158, 136]], illusion: [[122, 82, 186], [190, 166, 240]],
    necromancy: [[84, 116, 54], [170, 204, 138]], transmutation: [[160, 86, 32], [232, 170, 116]]
  };

  /* ============================================================
     Apply the theme to the page
     ============================================================ */
  var listeners = [], tabNow = null;
  function apply() {
    var own = picked(), look = STYLES[state.style];
    var page = derive(current("page")), tab = derive(current("tab"), own.text);
    var a1 = hexToRgb(own.a1), a2 = hexToRgb(own.a2), s = root.style;
    [page, tab].forEach(function (d) {
      var i = d.dark ? 1 : 0;
      if (look.accent) {
        d.gold = look.blocks ? d.fg : a1 || ensure(look.accent[i], d.bg, d.fg, 4.5);
        d.muted = ensure(d.muted, d.soft, d.fg, 4.6);
      } else if (a1) d.gold = a1;
      d.accent2 = a2 && !look.blocks ? a2 : look.accent2 ? ensure(look.accent2[i], d.bg, d.fg, 4.5) : d.gold;
    });
    setVars("page", page);
    setVars("panel", tab);

    // Titles: left alone unless the player picked a color, so each theme keeps its own treatment
    function own1(name, v) { if (v) s.setProperty(name, v); else s.removeProperty(name); }
    own1("--title-color", own.title);
    own1("--sub-color", own.sub);

    // Colors only one theme uses
    var gilt = look.gilt ? look.gilt[tab.dark ? 1 : 0] : "transparent";
    if (look.pigments) {
      gilt = own.a3 || gilt;
      [["vermilion", a1], ["azure", a2]].forEach(function (p, n) {
        var c = p[1] || look.pigments[n], cream = [246, 234, 208];
        s.setProperty("--" + p[0], toHex(c));
        s.setProperty("--" + p[0] + "-fg", toHex(contrast(c, cream) >= 4.5 ? cream : pickText(c)));
      });
    }
    if (look.blocks) look.blocks.forEach(function (c, n) {
      var v = own["a" + (n + 1)] || c;
      s.setProperty("--block" + (n + 1), v);
      s.setProperty("--block" + (n + 1) + "-fg", contrast(hexToRgb(v), WHITE) >= 4.5 ? "#ffffff" : toHex(pickText(hexToRgb(v))));
      shown["a" + (n + 1)] = c;
    });
    s.setProperty("--gilt", gilt);

    var hbg = hexToRgb(own.bar) || look.header || (page.dark ? mix(page.bg, BLACK, 0.4) : [43, 43, 43]);
    var hfg = contrast(hbg, [241, 241, 244]) >= 4.5 ? [241, 241, 244] : pickText(hbg);
    s.setProperty("--header-bg", toHex(hbg));
    s.setProperty("--header-fg", toHex(hfg));
    s.setProperty("--header-gold", toHex(goldFor(hbg)));
    var light = luminance(hbg) > 0.18; // the button for the page you are on
    s.setProperty("--header-on", light ? toHex(hfg) : "#ece5d3");
    s.setProperty("--header-on-fg", light ? toHex(hbg) : "#1c1c1c");

    // Starting points for the color rows in the menu
    if (!look.blocks) { shown.a1 = toHex(tab.gold); shown.a2 = toHex(tab.accent2); shown.a3 = gilt; }
    shown.text = toHex(tab.fg);
    shown.title = toHex(state.style === "medieval" || state.style === "modern" ? tab.fg : tab.gold);
    shown.sub = own.title || toHex(state.style === "victorian" ? tab.accent2 : tab.gold);
    shown.bar = toHex(hbg);
    tabNow = tab;

    // Yellow note colors (messages and the roll bar), toned down in dark pages
    var nbg = page.dark ? [66, 58, 34] : [255, 246, 200];
    var nfg = pickText(nbg);
    s.setProperty("--note-bg", toHex(nbg));
    s.setProperty("--note-fg", toHex(nfg));
    s.setProperty("--note-line", page.dark ? "#7a6a2f" : "#e0cf7a");
    s.setProperty("--note-muted", toHex(ensure(mix(nfg, nbg, 0.4), nbg, nfg, 4.5)));
    s.setProperty("--note-btn", toHex(mix(nbg, nfg, 0.1)));
    s.setProperty("--note-btn-hover", toHex(mix(nbg, nfg, 0.2)));

    // Checked against the slightly different block color as well as the tab itself
    Object.keys(SCHOOL_COLORS).forEach(function (k) {
      var c = ensure(SCHOOL_COLORS[k][tab.dark ? 1 : 0], tab.bg, tab.fg, 4.5);
      s.setProperty("--school-" + k, toHex(ensure(c, tab.soft, tab.fg, 4.5)));
    });
    root.setAttribute("data-schools", state.schools ? "on" : "off");

    root.setAttribute("data-theme", state.mode);
    root.setAttribute("data-style", state.style);
    listeners.forEach(function (fn) { fn(); });
  }
  apply(); // immediately, so there is no flash of the wrong colors

  /* ============================================================
     The buttons and popovers in the header
     ============================================================ */
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }

  var openPicker = null;
  function closePicker(returnFocus) {
    if (!openPicker) return;
    openPicker.pop.hidden = true;
    openPicker.btn.setAttribute("aria-expanded", "false");
    if (returnFocus) openPicker.btn.focus();
    openPicker = null;
  }

  function drawWheel(canvas, hsv) {
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;
    var size = canvas.width, R = size / 2;
    var img = ctx.createImageData(size, size), d = img.data;
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var dx = x + 0.5 - R, dy = y + 0.5 - R, r = Math.sqrt(dx * dx + dy * dy), i = (y * size + x) * 4;
        if (r > R) { d[i + 3] = 0; continue; }
        var h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
        var c = hsvToRgb(h, Math.min(1, r / (R - 1)), Math.max(0.85, hsv.v)); // kept bright so the hues can be told apart
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // marker showing the chosen color
    var ang = hsv.h * Math.PI / 180, rr = hsv.s * (R - 1);
    var mx = R + Math.cos(ang) * rr, my = R + Math.sin(ang) * rr;
    ctx.beginPath(); ctx.arc(mx, my, 7, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = "#000"; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my, 7, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke();
  }

  // One color editor, moved under whichever color row is open
  function makeEditor() {
    var key = null, hsv = { h: 0, s: 0, v: 0 }, dragging = false;
    var box = el("div", { "class": "coloredit" });
    var picks = el("div", { "class": "swatches" });
    var canvas = el("canvas", { width: "168", height: "168", "class": "wheel", "aria-label": "Color wheel" });
    var slider = el("input", { type: "range", min: "0", max: "100", step: "1", "aria-label": "Brightness" });
    var hex = el("input", { type: "text", maxlength: "7", spellcheck: "false", "aria-label": "Hex color", "class": "hexin" });
    var reset = el("button", { type: "button", text: "Reset" });
    var note = el("p", { "class": "colornote", role: "status" });
    box.appendChild(picks);
    box.appendChild(canvas);
    box.appendChild(el("label", { "class": "sliderrow" }, [document.createTextNode("Brightness "), slider]));
    box.appendChild(el("div", { "class": "row" }, [el("label", {}, [document.createTextNode("Hex "), hex]), reset]));
    box.appendChild(note);

    function put(v) { picked()[key] = v; save(); apply(); }
    function setColor(h) { var rgb = hexToRgb(h); if (rgb) put(toHex(rgb)); }
    function commit() { put(toHex(hsvToRgb(hsv.h, hsv.s, hsv.v))); }

    function open(k) {
      key = k;
      picks.textContent = "";
      var list = k === "page" || k === "tab" ? PRESETS[k].light.concat(PRESETS[k].dark) : k === "bar" ? PRESETS.page.dark.concat(PRESETS.page.light) : INKS;
      list.forEach(function (p) {
        var b = el("button", { type: "button", "class": "swatch", title: p[0], "aria-label": p[0], "data-hex": p[1] });
        b.style.backgroundColor = p[1];
        b.addEventListener("click", function () { setColor(p[1]); });
        picks.appendChild(b);
      });
      sync();
    }
    // Keep the controls in step with the saved color. The wheel position is only rebuilt when the color changed
    // from somewhere else (preset, hex, reset, mode switch), so dragging never "loses" the hue when it is very dark.
    function sync() {
      if (!key || !box.isConnected) return;
      var cur = current(key);
      if (toHex(hsvToRgb(hsv.h, hsv.s, hsv.v)) !== cur) hsv = rgbToHsv(hexToRgb(cur));
      slider.value = String(Math.round(hsv.v * 100));
      if (document.activeElement !== hex) hex.value = cur;
      reset.disabled = !picked()[key];
      [].forEach.call(picks.children, function (b) {
        var on = b.getAttribute("data-hex") === cur;
        b.classList.toggle("sel", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var faint = (key === "title" || key === "sub" || key === "text") && picked()[key] && contrast(hexToRgb(cur), tabNow.bg) < 3;
      note.textContent = faint ? "Hard to read on this tab color." : "";
      drawWheel(canvas, hsv);
    }
    listeners.push(sync);

    function pick(e) {
      var r = canvas.getBoundingClientRect(), R = canvas.width / 2, k = canvas.width / (r.width || canvas.width);
      var x = (e.clientX - r.left) * k - R, y = (e.clientY - r.top) * k - R;
      hsv.h = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
      hsv.s = Math.min(1, Math.sqrt(x * x + y * y) / (R - 1));
      if (hsv.v < 0.35) hsv.v = 0.6; // nearly black hides any hue, so start from a mid brightness
      commit();
    }
    canvas.addEventListener("pointerdown", function (e) {
      dragging = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
      pick(e);
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", function (e) { if (dragging) pick(e); });
    function stop() { dragging = false; }
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);
    slider.addEventListener("input", function () { hsv.v = slider.value / 100; commit(); });
    hex.addEventListener("input", function () { if (/^#?[0-9a-f]{6}$/i.test(hex.value.trim())) setColor(hex.value); });
    hex.addEventListener("change", function () {
      if (hexToRgb(hex.value)) setColor(hex.value);
      hex.value = current(key);
    });
    reset.addEventListener("click", function () { put(null); });
    return { box: box, open: open };
  }

  function buildUi() {
    var bar = document.getElementById("themeBar");
    if (!bar) return;
    var btn = el("button", { type: "button", id: "visualsBtn", "class": "themebtn", "aria-haspopup": "dialog", "aria-expanded": "false", text: "Visuals" });
    var pop = el("div", { "class": "popover panel visuals", role: "dialog", "aria-label": "Visuals" });
    var wrap = el("div", { "class": "theme-wrap" }, [btn, pop]);
    pop.hidden = true;
    function part(title, body) { pop.appendChild(el("section", {}, [el("h4", { text: title }), body])); }
    // A row of buttons where one is on
    function choices(id, list, get, set) {
      var row = el("div", { "class": "seg", id: id });
      list.forEach(function (o) {
        var b = el("button", { type: "button", "data-v": o[0], text: o[1] });
        b.addEventListener("click", function () { set(o[0]); save(); apply(); });
        listeners.push(function () {
          var on = get() === o[0];
          b.classList.toggle("sel", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        row.appendChild(b);
      });
      return row;
    }

    // Theme
    var styles = el("div", { "class": "stylepick" });
    Object.keys(STYLES).forEach(function (k) {
      var b = el("button", { type: "button", "class": "styleopt", "data-v": k, title: STYLES[k].about },
        [el("i", { "aria-hidden": "true" }), el("b", { text: STYLES[k].name })]);
      b.addEventListener("click", function () { state.style = k; save(); apply(); });
      listeners.push(function () {
        b.classList.toggle("sel", state.style === k);
        b.setAttribute("aria-pressed", state.style === k ? "true" : "false");
      });
      styles.appendChild(b);
    });
    part("Theme", styles);
    part("Light or dark", choices("modePick", [["light", "Light"], ["dark", "Dark"]], function () { return state.mode; }, function (v) { state.mode = v; }));
    part("Spell names", choices("schoolPick", [["on", "Colored by school"], ["off", "Plain"]],
      function () { return state.schools ? "on" : "off"; }, function (v) { state.schools = v === "on"; }));

    // Colors: the shared ones, then the ones only this theme has
    var rows = el("div", { "class": "colorrows" }), editor = makeEditor(), openKey = null, builtFor = "";
    var resetAll = el("button", { type: "button", id: "resetColors", text: "Reset all colors" });
    function toggleRow(key) {
      openKey = openKey === key ? null : key;
      if (editor.box.parentNode) editor.box.parentNode.removeChild(editor.box);
      [].forEach.call(rows.querySelectorAll(".colorrow"), function (b) {
        var on = b.getAttribute("data-key") === openKey;
        b.setAttribute("aria-expanded", on ? "true" : "false");
        if (on) {
          b.parentNode.insertBefore(editor.box, b.nextSibling);
          editor.open(openKey);
          if (editor.box.scrollIntoView) editor.box.scrollIntoView({ block: "nearest" });
        }
      });
    }
    function drawRows() {
      if (builtFor !== state.style) {
        builtFor = state.style;
        if (editor.box.parentNode) editor.box.parentNode.removeChild(editor.box);
        rows.textContent = "";
        COLORS.concat(STYLES[state.style].parts).forEach(function (c) {
          var b = el("button", { type: "button", "class": "colorrow", "data-key": c[0], "aria-expanded": "false" },
            [el("span", { "class": "dot", "aria-hidden": "true" }), el("span", { text: c[1] }), el("small", {})]);
          b.addEventListener("click", function () { toggleRow(c[0]); });
          rows.appendChild(b);
        });
        var again = openKey;
        openKey = null;
        if (again && rows.querySelector('[data-key="' + again + '"]')) toggleRow(again);
      }
      [].forEach.call(rows.querySelectorAll(".colorrow"), function (b) {
        var k = b.getAttribute("data-key");
        b.firstChild.style.backgroundColor = current(k);
        b.lastChild.textContent = picked()[k] ? "changed" : "";
      });
      resetAll.disabled = !KEYS.some(function (k) { return picked()[k]; });
    }
    listeners.unshift(drawRows);
    resetAll.addEventListener("click", function () {
      KEYS.forEach(function (k) { picked()[k] = null; });
      save();
      apply();
    });
    part("Colors", rows);
    pop.lastChild.appendChild(resetAll);
    listeners.push(function () {
      resetAll.title = "Puts back the " + STYLES[state.style].name + " theme's own " + state.mode + " colors";
    });
    bar.appendChild(wrap);
    apply(); // fill everything in

    btn.addEventListener("click", function () {
      if (openPicker) { closePicker(false); return; }
      pop.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      openPicker = { pop: pop, btn: btn, wrap: wrap };
      // under the button, kept inside the window
      var rect = btn.getBoundingClientRect(), top = Math.round(rect.bottom + 8);
      pop.style.top = top + "px";
      pop.style.maxHeight = "calc(100vh - " + (top + 10) + "px)";
      pop.style.left = Math.round(Math.max(8, Math.min(rect.left, document.documentElement.clientWidth - pop.offsetWidth - 8))) + "px";
    });
    document.addEventListener("pointerdown", function (e) {
      if (openPicker && !openPicker.wrap.contains(e.target)) closePicker(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openPicker) closePicker(true);
    });
    // Only when the width changes: a phone's keyboard opening also counts as a resize
    var wide = window.innerWidth;
    window.addEventListener("resize", function () {
      if (window.innerWidth !== wide) { wide = window.innerWidth; closePicker(false); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildUi);
  else buildUi();

  // Small hook so the colors can be inspected or reused
  window.Theme = { derive: derive, contrast: contrast, hexToRgb: hexToRgb, toHex: toHex, PRESETS: PRESETS, DEFAULTS: DEFAULTS };
})();
