(() => {
  "use strict";

  const DEFAULT_TEX = String.raw`\usepackage{amssymb,color}

\vec{F} = m\vec{a}

F = \frac{GM_1 M_2}{r^2}`;

  const ALLOWED_PACKAGES = new Set([
    "amssymb",
    "amsmath",
    "amsfonts",
    "graphicx",
    "geometry",
    "hyperref",
    "color",
    "xcolor",
  ]);

  const els = {
    source: document.getElementById("source"),
    stage: document.getElementById("math-stage"),
    pad: document.getElementById("pad"),
    crop: document.getElementById("crop"),
    scale: document.getElementById("scale"),
    scaleVal: document.getElementById("scale-val"),
    displayMode: document.getElementById("display-mode"),
    bgMode: document.getElementById("bg-mode"),
    bgColor: document.getElementById("bg-color"),
    metaSize: document.getElementById("meta-size"),
    metaScale: document.getElementById("meta-scale"),
    toast: document.getElementById("toast"),
    btnSvg: document.getElementById("btn-svg"),
    btnPng: document.getElementById("btn-png"),
    btnJpg: document.getElementById("btn-jpg"),
    btnCopy: document.getElementById("btn-copy"),
    btnUpdate: document.getElementById("btn-update"),
    btnCenter: document.getElementById("btn-center"),
    veilN: document.getElementById("veil-n"),
    veilS: document.getElementById("veil-s"),
    veilE: document.getElementById("veil-e"),
    veilW: document.getElementById("veil-w"),
  };

  const state = {
    scale: 1.6,
    crop: { x: 0, y: 0, w: 280, h: 120 },
    cropNorm: null,
    dragging: null,
    renderOk: false,
    toastTimer: 0,
    userCropped: false,
    bgMode: "white",
    bgColor: "#ffffff",
  };

  let exportCssPromise = null;

  function toast(message, kind = "ok") {
    els.toast.textContent = message;
    els.toast.dataset.kind = kind;
    els.toast.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function padSize() {
    return { w: els.pad.clientWidth, h: els.pad.clientHeight };
  }

  function storeCropNorm() {
    const { w, h } = padSize();
    if (w < 1 || h < 1) return;
    state.cropNorm = {
      x: state.crop.x / w,
      y: state.crop.y / h,
      w: state.crop.w / w,
      h: state.crop.h / h,
    };
  }

  function applyCropDom() {
    const { x, y, w, h } = state.crop;
    els.crop.style.left = `${x}px`;
    els.crop.style.top = `${y}px`;
    els.crop.style.width = `${w}px`;
    els.crop.style.height = `${h}px`;

    const size = padSize();
    els.veilN.style.height = `${Math.max(0, y)}px`;
    els.veilS.style.top = `${y + h}px`;
    els.veilS.style.height = `${Math.max(0, size.h - y - h)}px`;
    els.veilW.style.top = `${y}px`;
    els.veilW.style.height = `${h}px`;
    els.veilW.style.width = `${Math.max(0, x)}px`;
    els.veilE.style.top = `${y}px`;
    els.veilE.style.left = `${x + w}px`;
    els.veilE.style.height = `${h}px`;
    els.veilE.style.width = `${Math.max(0, size.w - x - w)}px`;

    els.metaSize.textContent = `${Math.round(w)} × ${Math.round(h)} px`;
    els.metaScale.textContent = `scale ${state.scale.toFixed(2)}×`;
  }

  function clampCropToPad() {
    const size = padSize();
    if (size.w < 1 || size.h < 1) return;
    let { x, y, w, h } = state.crop;
    w = clamp(w, 36, size.w - 8);
    h = clamp(h, 36, size.h - 8);
    x = clamp(x, 0, size.w - w);
    y = clamp(y, 0, size.h - h);
    state.crop = { x, y, w, h };
    storeCropNorm();
    applyCropDom();
  }

  function restoreCropFromNorm() {
    const size = padSize();
    if (!state.cropNorm || size.w < 1 || size.h < 1) {
      fitCropToContent({ center: true });
      return;
    }
    const n = state.cropNorm;
    state.crop = {
      x: n.x * size.w,
      y: n.y * size.h,
      w: n.w * size.w,
      h: n.h * size.h,
    };
    clampCropToPad();
  }

  function contentBounds() {
    const err = els.stage.querySelector(".math-error");
    const content = err || els.stage.firstElementChild;
    if (!content || err) return null;
    const pad = els.pad.getBoundingClientRect();
    const r = content.getBoundingClientRect();
    return {
      x: r.left - pad.left,
      y: r.top - pad.top,
      w: r.width,
      h: r.height,
    };
  }

  function fitCropToContent({ center = false, preferSquare = false } = {}) {
    const size = padSize();
    const bounds = contentBounds();
    const padX = 22;
    const padY = 20;

    if (!bounds) {
      state.crop = {
        x: Math.round(size.w * 0.15),
        y: Math.round(size.h * 0.3),
        w: Math.round(size.w * 0.7),
        h: Math.round(size.h * 0.28),
      };
      if (center) {
        state.crop.x = (size.w - state.crop.w) / 2;
        state.crop.y = (size.h - state.crop.h) / 2;
      }
      storeCropNorm();
      applyCropDom();
      return;
    }

    let w = bounds.w + padX * 2;
    let h = bounds.h + padY * 2;
    const ratio = w / Math.max(1, h);
    const useSquare = preferSquare || (ratio > 0.82 && ratio < 1.22);
    if (useSquare) {
      const side = Math.max(w, h);
      w = side;
      h = side;
    }

    w = clamp(w, 48, size.w - 8);
    h = clamp(h, 36, size.h - 8);

    let x;
    let y;
    if (center) {
      x = (size.w - w) / 2;
      y = (size.h - h) / 2;
    } else {
      x = bounds.x + bounds.w / 2 - w / 2;
      y = bounds.y + bounds.h / 2 - h / 2;
    }

    x = clamp(x, 4, size.w - w - 4);
    y = clamp(y, 4, size.h - h - 4);
    state.crop = { x, y, w, h };
    storeCropNorm();
    applyCropDom();
  }

  /** Align the crop frame to the equation (keep size when possible; square if nearly square). */
  function centerCropOnEquation() {
    const size = padSize();
    const bounds = contentBounds();
    if (!state.renderOk || !bounds || bounds.w < 1 || bounds.h < 1) {
      toast("Update the preview first", "error");
      return;
    }

    const padX = 22;
    const padY = 20;
    const needW = bounds.w + padX * 2;
    const needH = bounds.h + padY * 2;
    const ratio = needW / Math.max(1, needH);
    const nearlySquare = ratio > 0.82 && ratio < 1.22;

    let w = Math.max(state.crop.w || needW, needW);
    let h = Math.max(state.crop.h || needH, needH);
    if (nearlySquare) {
      const side = Math.max(w, h, needW, needH);
      w = side;
      h = side;
    }

    w = clamp(w, 48, size.w - 8);
    h = clamp(h, 36, size.h - 8);

    let x = bounds.x + bounds.w / 2 - w / 2;
    let y = bounds.y + bounds.h / 2 - h / 2;
    x = clamp(x, 0, Math.max(0, size.w - w));
    y = clamp(y, 0, Math.max(0, size.h - h));

    state.crop = { x, y, w, h };
    state.userCropped = true;
    storeCropNorm();
    applyCropDom();
    requestAnimationFrame(() => applyCropDom());
    toast("Crop centered on equation");
  }

  /**
   * Accept document-style LaTeX: strip documentclass/begin{document}/usepackages,
   * keep body math. Allowed packages are noted; color/amssymb macros remain usable.
   */
  function preprocessSource(raw) {
    const warnings = [];
    const requested = new Set();
    let text = raw.replace(/\r\n?/g, "\n");

    text = text.replace(/\\usepackage(?:\[[^\]]*\])?\{([^}]+)\}/g, (_, names) => {
      names.split(",").forEach((n) => {
        const pkg = n.trim().toLowerCase();
        if (!pkg) return;
        requested.add(pkg);
        if (!ALLOWED_PACKAGES.has(pkg)) {
          warnings.push(`Package "${pkg}" is not supported here.`);
        }
      });
      return "";
    });

    text = text
      .replace(/\\documentclass(?:\[[^\]]*\])?\{[^}]*\}/g, "")
      .replace(/\\begin\{document\}/gi, "")
      .replace(/\\end\{document\}/gi, "")
      .replace(/\\geometry\{[^}]*\}/g, "")
      .replace(/\\hypersetup\{[^}]*\}/g, "")
      .replace(/\\href\{[^}]*\}\{([^}]*)\}/g, "$1")
      .replace(/\\url\{([^}]*)\}/g, "$1")
      .replace(/\\includegraphics(?:\[[^\]]*\])?\{[^}]*\}/g, () => {
        warnings.push("\\includegraphics needs a full TeX engine; omitted from preview.");
        return "";
      });

    // Keep color commands; KaTeX supports \color / \textcolor / \colorbox.
    text = text.trim();
    return { text, warnings, requested };
  }

  function splitChunks(tex) {
    return tex
      .split(/\n\s*\n/)
      .map((c) => c.trim())
      .filter(Boolean);
  }

  function render() {
    state.scale = Number(els.scale.value);
    els.scaleVal.textContent = `${state.scale.toFixed(2)}×`;

    const raw = els.source.value;
    const { text, warnings } = preprocessSource(raw);
    els.stage.innerHTML = "";

    if (!text) {
      state.renderOk = false;
      els.stage.innerHTML = `<div class="math-error">Add LaTeX, then press Update preview.</div>`;
      state.userCropped = false;
      fitCropToContent({ center: true });
      return;
    }

    const displayMode = els.displayMode.value === "display";
    const chunks = splitChunks(text);
    try {
      const wrap = document.createElement("div");
      wrap.className = "math-bundle";
      wrap.style.fontSize = `${state.scale}em`;
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.style.alignItems = "center";
      wrap.style.gap = displayMode ? "0.85em" : "0.35em";
      for (const chunk of chunks) {
        const html = katex.renderToString(chunk, {
          displayMode,
          throwOnError: true,
          strict: "ignore",
          trust: (context) =>
            ["\\htmlColor", "\\colorbox", "\\fcolorbox", "\\href"].includes(
              context.command
            ),
        });
        const block = document.createElement("div");
        block.innerHTML = html;
        wrap.appendChild(block);
      }
      els.stage.appendChild(wrap);
      state.renderOk = true;
      state.userCropped = false;
      const afterLayout = () => fitCropToContent({ center: false });
      requestAnimationFrame(() => requestAnimationFrame(afterLayout));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => requestAnimationFrame(afterLayout));
      }
      if (warnings.length) {
        toast(warnings[0], "error");
      }
    } catch (err) {
      state.renderOk = false;
      const msg = err instanceof Error ? err.message : "Invalid LaTeX";
      els.stage.innerHTML = `<div class="math-error">${msg.replace(/</g, "&lt;")}</div>`;
      state.userCropped = false;
      fitCropToContent({ center: true });
    }
  }

  function resolveBackground(type) {
    const mode = state.bgMode;
    if (type === "image/jpeg") {
      if (mode === "custom") return state.bgColor || "#ffffff";
      return "#ffffff";
    }
    if (mode === "clear") return "transparent";
    if (mode === "custom") return state.bgColor || "#ffffff";
    return "#ffffff";
  }

  function applyPreviewBackground() {
    syncBgControls();
    if (state.bgMode === "clear") {
      els.pad.classList.add("is-grid");
      els.pad.classList.remove("is-solid");
      els.pad.style.background = "";
      els.pad.style.backgroundImage = "";
      els.pad.style.removeProperty("--preview-bg");
    } else {
      const color = state.bgMode === "custom" ? state.bgColor || "#ffffff" : "#ffffff";
      els.pad.classList.remove("is-grid");
      els.pad.classList.add("is-solid");
      els.pad.style.setProperty("--preview-bg", color);
      // Inline wins over .is-grid leftover rules
      els.pad.style.background = color;
      els.pad.style.backgroundImage = "none";
    }
  }

  function syncBgControls() {
    state.bgMode = els.bgMode.value;
    state.bgColor = els.bgColor.value || "#ffffff";
    els.bgColor.disabled = state.bgMode !== "custom";
  }

  function setEditing(editing) {
    els.crop.classList.toggle("is-editing", editing);
    els.crop.classList.toggle("is-ready", !editing);
  }

  function onPointerDown(e) {
    if (!e.target.closest("#crop") && e.target !== els.pad && !e.target.classList.contains("veil")) {
      return;
    }
    const pad = els.pad.getBoundingClientRect();
    const px = e.clientX - pad.left;
    const py = e.clientY - pad.top;
    const handle = e.target.closest(".handle");
    if (handle) {
      state.dragging = {
        mode: "resize",
        corner: handle.dataset.corner,
        startX: px,
        startY: py,
        origin: { ...state.crop },
      };
    } else if (e.target.closest("#crop")) {
      state.dragging = {
        mode: "move",
        startX: px,
        startY: py,
        origin: { ...state.crop },
      };
    } else {
      state.dragging = {
        mode: "draw",
        startX: px,
        startY: py,
        origin: { x: px, y: py, w: 0, h: 0 },
      };
    }
    setEditing(true);
    els.pad.setPointerCapture(e.pointerId);
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!state.dragging) return;
    const pad = els.pad.getBoundingClientRect();
    const px = e.clientX - pad.left;
    const py = e.clientY - pad.top;
    const size = padSize();
    const d = state.dragging;
    const o = d.origin;

    if (d.mode === "move") {
      const dx = px - d.startX;
      const dy = py - d.startY;
      state.crop.x = clamp(o.x + dx, 0, size.w - o.w);
      state.crop.y = clamp(o.y + dy, 0, size.h - o.h);
    } else if (d.mode === "draw") {
      const x1 = clamp(Math.min(d.startX, px), 0, size.w);
      const y1 = clamp(Math.min(d.startY, py), 0, size.h);
      const x2 = clamp(Math.max(d.startX, px), 0, size.w);
      const y2 = clamp(Math.max(d.startY, py), 0, size.h);
      state.crop = { x: x1, y: y1, w: Math.max(24, x2 - x1), h: Math.max(24, y2 - y1) };
    } else if (d.mode === "resize") {
      let { x, y, w, h } = o;
      const dx = px - d.startX;
      const dy = py - d.startY;
      const c = d.corner;
      if (c.includes("e")) w = o.w + dx;
      if (c.includes("s")) h = o.h + dy;
      if (c.includes("w")) {
        w = o.w - dx;
        x = o.x + dx;
      }
      if (c.includes("n")) {
        h = o.h - dy;
        y = o.y + dy;
      }
      const min = 36;
      if (w < min) {
        if (c.includes("w")) x = o.x + o.w - min;
        w = min;
      }
      if (h < min) {
        if (c.includes("n")) y = o.y + o.h - min;
        h = min;
      }
      x = clamp(x, 0, size.w - min);
      y = clamp(y, 0, size.h - min);
      w = clamp(w, min, size.w - x);
      h = clamp(h, min, size.h - y);
      state.crop = { x, y, w, h };
    }
    applyCropDom();
  }

  function onPointerUp(e) {
    if (!state.dragging) return;
    state.dragging = null;
    state.userCropped = true;
    storeCropNorm();
    setEditing(false);
    try {
      els.pad.releasePointerCapture(e.pointerId);
    } catch (_) {
      /* ignore */
    }
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read font"));
      reader.readAsDataURL(blob);
    });
  }

  async function getExportCss() {
    if (exportCssPromise) return exportCssPromise;
    exportCssPromise = (async () => {
      const res = await fetch("vendor/katex/katex.min.css");
      let css = await res.text();
      const woff2Names = [
        ...css.matchAll(/url\((?:\.\/)?fonts\/([^)]+\.woff2)\)/g),
      ].map((m) => m[1]);
      const unique = [...new Set(woff2Names)];
      const map = new Map();
      await Promise.all(
        unique.map(async (name) => {
          const fontRes = await fetch(`vendor/katex/fonts/${name}`);
          if (!fontRes.ok) throw new Error(`Missing font ${name}`);
          map.set(name, await blobToDataUrl(await fontRes.blob()));
        })
      );
      css = css.replace(/@font-face\{[^}]+\}/g, (face) => {
        const family = /font-family:([^;]+)/.exec(face)?.[1];
        const style = /font-style:([^;]+)/.exec(face)?.[1] || "normal";
        const weight = /font-weight:([^;]+)/.exec(face)?.[1] || "400";
        const woff2 = /url\((?:\.\/)?fonts\/([^)]+\.woff2)\)/.exec(face)?.[1];
        if (!family || !woff2 || !map.has(woff2)) return "";
        return `@font-face{font-family:${family};font-style:${style};font-weight:${weight};src:url(${map.get(woff2)}) format("woff2")}`;
      });
      return css;
    })();
    try {
      return await exportCssPromise;
    } catch (err) {
      exportCssPromise = null;
      throw err;
    }
  }

  function buildExportMarkup() {
    const stage = els.stage.cloneNode(true);
    stage.style.position = "absolute";
    stage.style.inset = "0";
    stage.style.display = "grid";
    stage.style.placeItems = "center";
    stage.style.padding = "32px";
    return new XMLSerializer().serializeToString(stage);
  }

  async function rasterFromCrop({ type = "image/png", quality = 0.92 } = {}) {
    const css = await getExportCss();
    const { x, y, w, h } = state.crop;
    const padW = els.pad.clientWidth;
    const padH = els.pad.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const bg = resolveBackground(type);
    if (bg !== "transparent") {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    const markup = buildExportMarkup();
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${padW}" height="${padH}">` +
      `<foreignObject width="100%" height="100%">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" style="margin:0;width:${padW}px;height:${padH}px;background:${bg};overflow:hidden;position:relative;">` +
      `<style>${css}
        .math-stage{position:absolute;inset:0;display:grid;place-items:center;padding:32px;box-sizing:border-box}
        .math-bundle{display:flex;flex-direction:column;align-items:center;gap:0.85em}
        .katex{color:#2b2b2b}
        .katex-display{margin:0}
      </style>` +
      `${markup}` +
      `</div></foreignObject></svg>`;

    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const img = await loadImage(url);
    ctx.drawImage(img, -x, -y);

    return await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode image"))), type, quality);
    });
  }

  async function svgFromCrop() {
    const css = await getExportCss();
    const { x, y, w, h } = state.crop;
    const padW = els.pad.clientWidth;
    const padH = els.pad.clientHeight;
    const bg = resolveBackground("image/svg+xml");
    const markup = buildExportMarkup();
    return (
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}">` +
      `<foreignObject width="${padW}" height="${padH}" x="${-Math.round(x)}" y="${-Math.round(y)}">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" style="margin:0;width:${padW}px;height:${padH}px;background:${bg};overflow:hidden;position:relative;">` +
      `<style>${css}
        .math-stage{position:absolute;inset:0;display:grid;place-items:center;padding:32px;box-sizing:border-box}
        .math-bundle{display:flex;flex-direction:column;align-items:center;gap:0.85em}
        .katex{color:#2b2b2b}
        .katex-display{margin:0}
      </style>` +
      `${markup}` +
      `</div></foreignObject></svg>`
    );
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to rasterize preview"));
      img.src = url;
    });
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportPng() {
    const blob = await rasterFromCrop({ type: "image/png" });
    downloadBlob(blob, "quickerlatex.png");
    toast("PNG saved");
  }

  async function exportJpg() {
    const blob = await rasterFromCrop({ type: "image/jpeg", quality: 0.92 });
    downloadBlob(blob, "quickerlatex.jpg");
    toast(state.bgMode === "clear" ? "JPG saved (white bg — no transparency)" : "JPG saved");
  }

  async function exportSvg() {
    const svg = await svgFromCrop();
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "quickerlatex.svg");
    toast("SVG saved");
  }

  async function copyImage() {
    if (!navigator.clipboard || !window.ClipboardItem) {
      throw new Error("Clipboard images need a secure context (localhost or https)");
    }
    const blob = await rasterFromCrop({ type: "image/png" });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    toast("Copied — paste into Docs");
  }

  function withBusy(_btn, fn) {
    return async () => {
      if (!state.renderOk) {
        toast("Update the preview before exporting", "error");
        return;
      }
      const buttons = [els.btnSvg, els.btnPng, els.btnJpg, els.btnCopy];
      buttons.forEach((b) => (b.disabled = true));
      try {
        await fn();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Export failed";
        toast(msg, "error");
      } finally {
        buttons.forEach((b) => (b.disabled = false));
      }
    };
  }

  function debounce(fn, ms) {
    let t = 0;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  function init() {
    els.source.value = DEFAULT_TEX;
    els.scale.value = String(state.scale);
    els.scaleVal.textContent = `${state.scale.toFixed(2)}×`;
    applyPreviewBackground();
    setEditing(false);

    getExportCss().catch(() => {});

    els.scale.addEventListener("input", () => {
      state.scale = Number(els.scale.value);
      els.scaleVal.textContent = `${state.scale.toFixed(2)}×`;
    });

    els.bgMode.addEventListener("change", applyPreviewBackground);
    els.bgColor.addEventListener("input", applyPreviewBackground);

    els.btnUpdate.addEventListener("click", () => {
      render();
      toast("Preview updated");
    });
    els.btnCenter.addEventListener("click", () => {
      centerCropOnEquation();
    });

    els.pad.addEventListener("pointerdown", onPointerDown);
    els.pad.addEventListener("pointermove", onPointerMove);
    els.pad.addEventListener("pointerup", onPointerUp);
    els.pad.addEventListener("pointercancel", onPointerUp);

    els.btnSvg.addEventListener("click", withBusy(els.btnSvg, exportSvg));
    els.btnPng.addEventListener("click", withBusy(els.btnPng, exportPng));
    els.btnJpg.addEventListener("click", withBusy(els.btnJpg, exportJpg));
    els.btnCopy.addEventListener("click", withBusy(els.btnCopy, copyImage));

    window.addEventListener(
      "resize",
      debounce(() => {
        restoreCropFromNorm();
      }, 80)
    );

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(
        debounce(() => {
          restoreCropFromNorm();
        }, 80)
      );
      ro.observe(els.pad);
    }

    // Initial compile once so the pad isn’t empty on load
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
