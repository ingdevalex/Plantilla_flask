/**
 * main.js — Plantilla Flask v2
 * Eventos de los 4 botones + barra de información del footer.
 */

(function () {
  "use strict";

  const ACCIONES = {
    inicio: {
      label:    "Inicio activo",
      icon:     "⌂",
      mensaje:  "Has seleccionado Inicio — navega de vuelta al punto de partida de la aplicación.",
    },
    explorar: {
      label:    "Explorando",
      icon:     "◎",
      mensaje:  "Modo exploración activado — descubre todos los contenidos disponibles.",
    },
    configurar: {
      label:    "Configuración",
      icon:     "⚙",
      mensaje:  "Panel de configuración — ajusta las preferencias y parámetros del sistema.",
    },
    contacto: {
      label:    "Contacto",
      icon:     "◈",
      mensaje:  "Sección de contacto — estamos aquí para ayudarte, envíanos un mensaje.",
    },
  };

  /* ── DOM refs ────────────────────────────────────────────────── */
  const buttons     = document.querySelectorAll(".action-btn");
  const footerBar   = document.getElementById("footerBar");
  const statusDot   = document.getElementById("statusDot");
  const statusLabel = document.getElementById("statusLabel");
  const msgIcon     = document.getElementById("msgIcon");
  const msgText     = document.getElementById("msgText");
  const metaTime    = document.getElementById("metaTime");

  function horaActual() {
    return new Date().toLocaleTimeString("es-CO", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  }

  /* ── Actualizar footer ───────────────────────────────────────── */
  function actualizarFooter(accion) {
    const cfg = ACCIONES[accion];
    if (!cfg) return;

    msgText.style.opacity = "0";
    setTimeout(() => {
      statusLabel.textContent = cfg.label;
      msgIcon.textContent     = cfg.icon;
      msgText.textContent     = cfg.mensaje;
      metaTime.textContent    = horaActual();
      msgText.style.opacity   = "1";
    }, 150);

    // Dot usa var de acento según botón
    const accentMap = {
      inicio:     "var(--accent)",
      explorar:   "var(--accent-2)",
      configurar: "var(--accent-3)",
      contacto:   "var(--accent-4)",
    };
    const color = accentMap[accion] || "var(--accent)";
    statusDot.style.background = color;
    statusDot.style.color      = color;
    msgIcon.style.color        = color;
    statusDot.classList.add("active");

    footerBar.className = "footer-bar active-" + accion;
  }

  /* ── Ripple ──────────────────────────────────────────────────── */
  function crearRipple(btn, e) {
    const rect   = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const r = document.createElement("span");

    r.style.cssText = `
      position:absolute; left:${x}px; top:${y}px;
      transform:translate(-50%,-50%) scale(0);
      width:120px; height:120px; border-radius:50%;
      background:rgba(255,255,255,0.06); pointer-events:none;
      animation:rippleAnim 0.5s ease-out forwards;
    `;

    if (!document.getElementById("ripple-style")) {
      const s = document.createElement("style");
      s.id = "ripple-style";
      s.textContent = "@keyframes rippleAnim{to{transform:translate(-50%,-50%) scale(2.5);opacity:0;}}";
      document.head.appendChild(s);
    }

    btn.appendChild(r);
    r.addEventListener("animationend", () => r.remove());
  }

  /* ── Eventos ─────────────────────────────────────────────────── */
  buttons.forEach(btn => {
    btn.addEventListener("click", e => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      actualizarFooter(btn.dataset.action);
      crearRipple(btn, e);
    });
  });

  /* ── Animación de entrada ────────────────────────────────────── */
  buttons.forEach((btn, i) => {
    btn.style.opacity   = "0";
    btn.style.transform = "translateY(20px)";
    btn.style.transition =
      `opacity 0.4s ease ${i * 0.1}s, transform 0.4s ease ${i * 0.1}s, border-color 0.25s, box-shadow 0.25s`;
    setTimeout(() => {
      btn.style.opacity   = "1";
      btn.style.transform = "translateY(0)";
    }, 100 + i * 100);
  });

})();
