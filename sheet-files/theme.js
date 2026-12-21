/* Theme: light/dark mode plus custom page and tab colors.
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
  function derive(hex) {
    var bg = hexToRgb(hex) || [255, 255, 255];
    var fg = pickText(bg), dark = luminance(fg) > luminance(bg);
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
    set("tag", d.tag); set("tag-fg", d.tagFg); set("warn", d.warn); set("ring", d.ring); set("gold", d.gold);
    set("scheme", d.dark ? "dark" : "light");
  }

  /* ============================================================
     Saved settings
     ============================================================ */
  var state = load();

  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) raw = {};
    var prefersDark = false;
    try { prefersDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) { }
    var st = {
      mode: raw.mode === "dark" || raw.mode === "light" ? raw.mode : (prefersDark ? "dark" : "light"),
      colors: { light: { page: null, tab: null }, dark: { page: null, tab: null } }
    };
    ["light", "dark"].forEach(function (m) {
      ["page", "tab"].forEach(function (k) {
        var v = raw.colors && raw.colors[m] && raw.colors[m][k];
        var rgb = hexToRgb(v);
        st.colors[m][k] = rgb ? toHex(rgb) : null;
      });
    });
    return st;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode etc.: just don't remember */ }
  }
  function current(key) {
    return state.colors[state.mode][key] || DEFAULTS[state.mode][key];
  }

  /* ============================================================
     Apply the theme to the page
     ============================================================ */
  var listeners = [];
  function apply() {
    var page = derive(current("page")), tab = derive(current("tab"));
    setVars("page", page);
    setVars("panel", tab);

    var s = root.style;
    var hbg = page.dark ? mix(page.bg, BLACK, 0.4) : [43, 43, 43];
    s.setProperty("--header-bg", toHex(hbg));
    s.setProperty("--header-gold", toHex(goldFor(hbg)));

    // Yellow note colors (messages and the roll bar), toned down in dark pages
    var nbg = page.dark ? [66, 58, 34] : [255, 246, 200];
    var nfg = pickText(nbg);
    s.setProperty("--note-bg", toHex(nbg));
    s.setProperty("--note-fg", toHex(nfg));
    s.setProperty("--note-line", page.dark ? "#7a6a2f" : "#e0cf7a");
    s.setProperty("--note-muted", toHex(ensure(mix(nfg, nbg, 0.4), nbg, nfg, 4.5)));
    s.setProperty("--note-btn", toHex(mix(nbg, nfg, 0.1)));
    s.setProperty("--note-btn-hover", toHex(mix(nbg, nfg, 0.2)));

    root.setAttribute("data-theme", state.mode);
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
        var c = hsvToRgb(h, Math.min(1, r / (R - 1)), hsv.v);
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

  function makePicker(key, label, title) {
    var hsv = rgbToHsv(hexToRgb(current(key)));
    var dragging = false;

    var dot = el("span", { "class": "dot", "aria-hidden": "true" });
    var btn = el("button", { type: "button", "class": "themebtn", "aria-haspopup": "dialog", "aria-expanded": "false" }, [dot, document.createTextNode(label)]);
    var wrap = el("div", { "class": "theme-wrap" });

    var pop = el("div", { "class": "popover panel", role: "dialog", "aria-label": title });
    pop.hidden = true;
    pop.appendChild(el("strong", { text: title }));

    // Preset swatches
    var swatches = [];
    [["dark", "Dark tones"], ["light", "Light tones"]].forEach(function (g) {
      pop.appendChild(el("div", { "class": "hint", text: g[1] }));
      var row = el("div", { "class": "swatches" });
      PRESETS[key][g[0]].forEach(function (p) {
        var b = el("button", { type: "button", "class": "swatch", title: p[0], "aria-label": p[0] });
        b.style.backgroundColor = p[1];
        b.setAttribute("data-hex", p[1]);
        b.addEventListener("click", function () { setColor(p[1]); });
        swatches.push(b);
        row.appendChild(b);
      });
      pop.appendChild(row);
    });

    // Color wheel + brightness
    pop.appendChild(el("div", { "class": "hint", text: "Color wheel (any color)" }));
    var canvas = el("canvas", { width: "168", height: "168", "class": "wheel", "aria-label": "Color wheel" });
    pop.appendChild(canvas);
    var slider = el("input", { type: "range", min: "0", max: "100", step: "1", "aria-label": "Brightness" });
    pop.appendChild(el("label", { "class": "sliderrow" }, [document.createTextNode("Brightness "), slider]));

    // Exact color + reset
    var hex = el("input", { type: "text", maxlength: "7", spellcheck: "false", "aria-label": "Hex color", "class": "hexin" });
    var reset = el("button", { type: "button", text: "Reset" });
    pop.appendChild(el("div", { "class": "row" }, [el("label", {}, [document.createTextNode("Hex "), hex]), reset]));

    wrap.appendChild(btn);
    wrap.appendChild(pop);

    function commit() {
      state.colors[state.mode][key] = toHex(hsvToRgb(hsv.h, hsv.s, hsv.v));
      save();
      apply();
    }
    function setColor(h) {
      var rgb = hexToRgb(h);
      if (!rgb) return;
      state.colors[state.mode][key] = toHex(rgb);
      save();
      apply();
    }

    // Keep the controls in step with the saved color. The wheel position is only rebuilt
    // when the color changed from somewhere else (preset, hex, reset, mode switch), so
    // dragging never "loses" the hue when the color is very dark.
    function sync() {
      var cur = current(key);
      dot.style.backgroundColor = cur;
      if (toHex(hsvToRgb(hsv.h, hsv.s, hsv.v)) !== cur) hsv = rgbToHsv(hexToRgb(cur));
      slider.value = String(Math.round(hsv.v * 100));
      if (document.activeElement !== hex) hex.value = cur;
      swatches.forEach(function (b) {
        var on = b.getAttribute("data-hex") === cur;
        b.classList.toggle("sel", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (!pop.hidden) drawWheel(canvas, hsv);
    }
    listeners.push(sync);

    function pick(e) {
      var r = canvas.getBoundingClientRect(), R = canvas.width / 2, k = canvas.width / (r.width || canvas.width);
      var x = (e.clientX - r.left) * k - R, y = (e.clientY - r.top) * k - R;
      hsv.h = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
      hsv.s = Math.min(1, Math.sqrt(x * x + y * y) / (R - 1));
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
    hex.addEventListener("input", function () {
      var rgb = hexToRgb(hex.value);
      if (rgb && /^#?[0-9a-f]{6}$/i.test(hex.value.trim())) setColor(hex.value);
    });
    hex.addEventListener("change", function () {
      if (hexToRgb(hex.value)) setColor(hex.value);
      hex.value = current(key);
    });
    reset.addEventListener("click", function () {
      state.colors[state.mode][key] = null;
      save();
      apply();
    });

    btn.addEventListener("click", function () {
      if (openPicker && openPicker.pop === pop) { closePicker(false); return; }
      closePicker(false);
      pop.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      openPicker = { pop: pop, btn: btn, wrap: wrap };
      // place it under its button, kept inside the window
      var rect = btn.getBoundingClientRect(), w = pop.offsetWidth || 250;
      pop.style.top = Math.round(rect.bottom + 6) + "px";
      pop.style.left = Math.round(Math.max(8, Math.min(rect.left, window.innerWidth - w - 8))) + "px";
      sync();
    });

    sync();
    return wrap;
  }

  function buildUi() {
    var bar = document.getElementById("themeBar");
    if (!bar) return;

    var modeBtn = el("button", { type: "button", id: "modeBtn", "class": "themebtn" });
    modeBtn.addEventListener("click", function () {
      state.mode = state.mode === "dark" ? "light" : "dark";
      save();
      apply();
    });
    listeners.push(function () {
      var dark = state.mode === "dark";
      modeBtn.textContent = dark ? "☀︎ Light mode" : "☾ Dark mode";
      modeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      modeBtn.title = dark ? "Switch to light mode" : "Switch to dark mode";
    });

    bar.appendChild(modeBtn);
    bar.appendChild(makePicker("page", "Page color", "Page background"));
    bar.appendChild(makePicker("tab", "Tab color", "Tab background"));
    apply(); // fill in the button labels

    document.addEventListener("pointerdown", function (e) {
      if (openPicker && !openPicker.wrap.contains(e.target)) closePicker(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openPicker) closePicker(true);
    });
    window.addEventListener("resize", function () { closePicker(false); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildUi);
  else buildUi();

  // Small hook so the colors can be inspected or reused
  window.Theme = { derive: derive, contrast: contrast, hexToRgb: hexToRgb, toHex: toHex, PRESETS: PRESETS, DEFAULTS: DEFAULTS };
})();
