/**
 * theme.js — Sistema de temas para Plantilla Flask v2
 * - Aplica variables CSS en tiempo real
 * - Persiste en el servidor (Flask API) → themes.json
 * - Importar / exportar JSON
 * - Biblioteca de temas guardados
 */

(function () {
  "use strict";

  /* ── Definición de variables editables ─────────────────────── */
  const COLOR_VARS = [
    { var: "--bg",        label: "Fondo principal" },
    { var: "--surface",   label: "Superficie / tarjetas" },
    { var: "--border",    label: "Borde sutil" },
    { var: "--border-hi", label: "Borde resaltado" },
    { var: "--text",      label: "Texto principal" },
    { var: "--muted",     label: "Texto secundario" },
    { var: "--accent",    label: "Acento primario" },
    { var: "--accent-2",  label: "Acento secundario" },
    { var: "--accent-3",  label: "Acento terciario" },
    { var: "--accent-4",  label: "Acento cuaternario" },
  ];

  /* ── Estado local ───────────────────────────────────────────── */
  let currentVars = {};   // vars activas en memoria

  /* ── Helpers ─────────────────────────────────────────────────── */
  const root = document.documentElement;

  function applyVars(vars) {
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  }

  function getCurrentVars() {
    const out = {};
    COLOR_VARS.forEach(({ var: v }) => {
      out[v] = getComputedStyle(root).getPropertyValue(v).trim()
             || root.style.getPropertyValue(v).trim();
    });
    return out;
  }

  function isValidHex(h) {
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(h.trim());
  }

  /* ── API calls ──────────────────────────────────────────────── */
  async function apiGet(path) {
    const r = await fetch(path);
    return r.json();
  }

  async function apiPost(path, body) {
    const r = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return r.json();
  }

  async function apiDelete(path) {
    const r = await fetch(path, { method: "DELETE" });
    return r.json();
  }

  /* ── Toast ──────────────────────────────────────────────────── */
  const toast = document.createElement("div");
  toast.className = "toast";
  document.body.appendChild(toast);
  let toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  /* ── Construir campos de color ──────────────────────────────── */
  const colorFields = document.getElementById("colorFields");

  function buildColorFields(vars) {
    colorFields.innerHTML = "";
    COLOR_VARS.forEach(({ var: varName, label }) => {
      const value = vars[varName] || "#000000";
      const row   = document.createElement("div");
      row.className = "color-row";

      const swatch = document.createElement("input");
      swatch.type  = "color";
      swatch.className = "color-swatch";
      swatch.value = normalizeHex(value);

      const info = document.createElement("div");
      info.className = "color-info";
      info.innerHTML = `<span class="color-var-name">${varName}</span>
                        <span class="color-var-label">${label}</span>`;

      const hexInput = document.createElement("input");
      hexInput.type  = "text";
      hexInput.className = "color-hex-input";
      hexInput.value     = normalizeHex(value);
      hexInput.maxLength = 7;
      hexInput.spellcheck = false;

      /* Sync: swatch → hexInput → CSS */
      swatch.addEventListener("input", () => {
        hexInput.value = swatch.value;
        hexInput.classList.remove("invalid");
        updateVar(varName, swatch.value);
      });

      hexInput.addEventListener("input", () => {
        const v = hexInput.value.trim();
        if (isValidHex(v)) {
          hexInput.classList.remove("invalid");
          swatch.value = normalizeHex(v);
          updateVar(varName, v);
        } else {
          hexInput.classList.add("invalid");
        }
      });

      row.appendChild(swatch);
      row.appendChild(info);
      row.appendChild(hexInput);
      colorFields.appendChild(row);
    });
  }

  function normalizeHex(h) {
    h = h.trim();
    if (/^#[0-9a-fA-F]{3}$/.test(h)) {
      return "#" + h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
    }
    return h.length === 7 ? h : "#000000";
  }

  /* ── Actualizar una variable y persistir ───────────────────── */
  let saveTimer;
  function updateVar(varName, value) {
    root.style.setProperty(varName, value);
    currentVars[varName] = value;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => persistActive(), 600);
  }

  async function persistActive() {
    await apiPost("/api/theme/active", { vars: currentVars });
  }

  /* ── Panel: abrir / cerrar ──────────────────────────────────── */
  const panel   = document.getElementById("themePanel");
  const overlay = document.getElementById("themeOverlay");
  const btnOpen  = document.getElementById("btnThemeToggle");
  const btnClose = document.getElementById("btnThemeClose");

  function openPanel() {
    panel.classList.add("open");
    overlay.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    refreshExportArea();
  }

  function closePanel() {
    panel.classList.remove("open");
    overlay.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
  }

  btnOpen.addEventListener("click", openPanel);
  btnClose.addEventListener("click", closePanel);
  overlay.addEventListener("click", closePanel);

  /* ── Tabs ────────────────────────────────────────────────────── */
  const tabs    = document.querySelectorAll(".tp-tab");
  const tabBodies = {
    editor:  document.getElementById("tab-editor"),
    library: document.getElementById("tab-library"),
    io:      document.getElementById("tab-io"),
  };

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const name = tab.dataset.tab;
      Object.keys(tabBodies).forEach(k => {
        tabBodies[k].classList.toggle("hidden", k !== name);
      });
      if (name === "library") renderLibrary();
      if (name === "io")       refreshExportArea();
    });
  });

  /* ── Reset ───────────────────────────────────────────────────── */
  document.getElementById("btnReset").addEventListener("click", async () => {
    const data = await apiPost("/api/theme/reset", {});
    if (data.ok) {
      applyVars(data.active);
      currentVars = { ...data.active };
      buildColorFields(currentVars);
      showToast("Tema restaurado al default");
    }
  });

  /* ── Guardar en biblioteca ───────────────────────────────────── */
  document.getElementById("btnSaveLib").addEventListener("click", async () => {
    const name = prompt("Nombre para este tema:", "Mi tema");
    if (!name) return;
    await apiPost("/api/theme/library", { name: name.trim(), vars: currentVars });
    showToast(`Tema "${name}" guardado`);
  });

  /* ── Biblioteca: render ──────────────────────────────────────── */
  const themeLibrary = document.getElementById("themeLibrary");
  const libEmpty     = document.getElementById("libEmpty");

  async function renderLibrary() {
    const lib = await apiGet("/api/theme/library");
    themeLibrary.innerHTML = "";
    libEmpty.classList.toggle("hidden", lib.length > 0);

    lib.forEach(item => {
      const el = document.createElement("div");
      el.className = "lib-item";

      const swatchKeys = ["--bg", "--accent", "--accent-2", "--accent-3","--accent-4"];
      const swatchesHtml = swatchKeys.map(k =>
        `<span class="lib-swatch" style="background:${item.vars[k] || '#333'}"></span>`
      ).join("");

      el.innerHTML = `
        <div class="lib-swatches">${swatchesHtml}</div>
        <span class="lib-name">${item.name}</span>
        <button class="lib-delete" title="Eliminar">✕</button>
      `;

      el.querySelector(".lib-name").addEventListener("click", async () => {
        applyVars(item.vars);
        currentVars = { ...item.vars };
        buildColorFields(currentVars);
        await persistActive();
        showToast(`Tema "${item.name}" aplicado`);
      });

      el.querySelector(".lib-swatch, .lib-swatches").addEventListener("click", async () => {
        applyVars(item.vars);
        currentVars = { ...item.vars };
        buildColorFields(currentVars);
        await persistActive();
        showToast(`Tema "${item.name}" aplicado`);
      });

      // Click en toda la fila (excepto delete)
      el.addEventListener("click", async (e) => {
        if (e.target.classList.contains("lib-delete")) return;
        applyVars(item.vars);
        currentVars = { ...item.vars };
        buildColorFields(currentVars);
        await persistActive();
        showToast(`Tema "${item.name}" aplicado`);
      });

      el.querySelector(".lib-delete").addEventListener("click", async (e) => {
        e.stopPropagation();
        await apiDelete(`/api/theme/library/${encodeURIComponent(item.name)}`);
        renderLibrary();
        showToast(`Tema "${item.name}" eliminado`);
      });

      themeLibrary.appendChild(el);
    });
  }

  /* ── Exportar ─────────────────────────────────────────────────── */
  const exportArea = document.getElementById("exportArea");

  function refreshExportArea() {
    exportArea.value = JSON.stringify(currentVars, null, 2);
  }

  document.getElementById("btnCopyExport").addEventListener("click", () => {
    navigator.clipboard.writeText(exportArea.value)
      .then(() => showToast("Tema copiado al portapapeles"))
      .catch(() => {
        exportArea.select();
        document.execCommand("copy");
        showToast("Tema copiado");
      });
  });

  document.getElementById("btnDownloadExport").addEventListener("click", () => {
    const blob = new Blob([exportArea.value], { type: "application/json" });
    const a    = document.createElement("a");
    a.href     = URL.createObjectURL(blob);
    a.download = "tema_flask.json";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Archivo descargado");
  });

  /* ── Importar ─────────────────────────────────────────────────── */
  const importArea  = document.getElementById("importArea");
  const importError = document.getElementById("importError");
  const importFile  = document.getElementById("importFileInput");

  function applyImported(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      const keys   = COLOR_VARS.map(v => v.var);
      const valid  = keys.some(k => k in parsed);
      if (!valid) throw new Error("No hay variables válidas");

      importError.classList.add("hidden");

      // Mezclar con vars actuales
      const merged = { ...currentVars };
      keys.forEach(k => { if (parsed[k]) merged[k] = parsed[k]; });

      applyVars(merged);
      currentVars = merged;
      buildColorFields(currentVars);
      persistActive();
      showToast("Tema importado correctamente");
      importArea.value = "";
    } catch {
      importError.classList.remove("hidden");
    }
  }

  document.getElementById("btnApplyImport").addEventListener("click", () => {
    applyImported(importArea.value);
  });

  importFile.addEventListener("change", () => {
    const file = importFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => applyImported(e.target.result);
    reader.readAsText(file);
    importFile.value = "";
  });

  /* ── Init ─────────────────────────────────────────────────────── */
  async function init() {
    // 1. Intentar SSR (inyectado por Flask en <script>)
    let active = window.__ACTIVE_THEME__ || null;

    // 2. Fallback: pedir a la API
    if (!active || Object.keys(active).length === 0) {
      active = await apiGet("/api/theme/active");
    }

    // 3. Aplicar y construir campos
    applyVars(active);
    currentVars = { ...active };
    buildColorFields(currentVars);
  }

  init();

})();
