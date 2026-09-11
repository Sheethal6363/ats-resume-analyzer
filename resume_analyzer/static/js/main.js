/* ============================================================
   main.js — AI Resume Analyzer
   Handles: dark mode, drag-drop, progress bar animations,
            score ring animation, file name display, flash alerts.
   ============================================================ */

// ── Dark Mode ────────────────────────────────────────────────
const html        = document.documentElement;
const darkToggle  = document.getElementById("dark-toggle");
const DARK_KEY    = "resumeAnalyzer_darkMode";

function applyDark(isDark) {
  if (isDark) {
    html.classList.add("dark");
    if (darkToggle) darkToggle.textContent = "☀️";
  } else {
    html.classList.remove("dark");
    if (darkToggle) darkToggle.textContent = "🌙";
  }
}

// Apply saved preference on page load
applyDark(localStorage.getItem(DARK_KEY) === "true");

if (darkToggle) {
  darkToggle.addEventListener("click", () => {
    const isDark = !html.classList.contains("dark");
    applyDark(isDark);
    localStorage.setItem(DARK_KEY, isDark);
  });
}

// ── Score Ring Animation ─────────────────────────────────────
// Animates the SVG ring on the results page after load.
function animateScoreRing() {
  const fill = document.querySelector(".score-ring-fill");
  if (!fill) return;

  const score      = parseFloat(fill.dataset.score || 0);
  const radius     = parseFloat(fill.getAttribute("r") || 70);
  const circumference = 2 * Math.PI * radius;

  fill.style.strokeDasharray  = circumference;
  fill.style.strokeDashoffset = circumference;

  // Slight delay so CSS transition fires after paint
  requestAnimationFrame(() => {
    setTimeout(() => {
      const offset = circumference - (score / 100) * circumference;
      fill.style.strokeDashoffset = offset;
    }, 200);
  });
}

// ── Progress Bar Animations ──────────────────────────────────
function animateProgressBars() {
  document.querySelectorAll(".progress-fill[data-value]").forEach(bar => {
    const value = parseFloat(bar.dataset.value || 0);
    requestAnimationFrame(() => {
      setTimeout(() => { bar.style.width = value + "%"; }, 200);
    });
  });
}

// ── Upload Zone: Drag & Drop ─────────────────────────────────
function initUploadZone() {
  const zone  = document.getElementById("upload-zone");
  const input = document.getElementById("resume-file");
  const label = document.getElementById("file-name-label");

  if (!zone || !input) return;

  // Show selected file name
  input.addEventListener("change", () => {
    if (input.files.length > 0) {
      const file = input.files[0];
      if (label) label.textContent = "📎 " + file.name;
      zone.classList.add("selected");
    }
  });

  // Drag events
  zone.addEventListener("dragover", e => {
    e.preventDefault();
    zone.classList.add("dragover");
  });

  zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));

  zone.addEventListener("drop", e => {
    e.preventDefault();
    zone.classList.remove("dragover");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const ext  = file.name.split(".").pop().toLowerCase();

      if (!["pdf", "docx"].includes(ext)) {
        showToast("Only PDF and DOCX files are accepted.", "danger");
        return;
      }

      // Assign the dropped file to the input
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      input.files = dataTransfer.files;

      if (label) label.textContent = "📎 " + file.name;
      zone.classList.add("selected");
    }
  });
}

// ── Toast notifications (optional, for JS-side validation) ───
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container") ||
    (() => {
      const c = document.createElement("div");
      c.id = "toast-container";
      c.style.cssText =
        "position:fixed;top:80px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:8px;";
      document.body.appendChild(c);
      return c;
    })();

  const toast = document.createElement("div");
  const colours = {
    success: "#10b981",
    danger:  "#ef4444",
    warning: "#f59e0b",
    info:    "#6366f1",
  };
  toast.style.cssText = `
    background: ${colours[type] || colours.info};
    color: #fff;
    padding: 0.75rem 1.2rem;
    border-radius: 10px;
    font-size: 0.88rem;
    font-weight: 600;
    box-shadow: 0 4px 20px rgba(0,0,0,0.25);
    animation: fadeInUp 0.3s ease;
    max-width: 320px;
    line-height: 1.4;
  `;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ── Form loading state ───────────────────────────────────────
function initFormSubmitLoader() {
  const form   = document.getElementById("upload-form");
  const btn    = document.getElementById("analyze-btn");

  if (!form || !btn) return;

  form.addEventListener("submit", (e) => {
    const file = document.getElementById("resume-file");
    if (!file || !file.files.length) {
      e.preventDefault();
      showToast("Please select a resume file first.", "warning");
      return;
    }
    btn.disabled = true;
    btn.innerHTML = `
      <span class="spinner" style="
        display:inline-block;width:14px;height:14px;border:2px solid #fff;
        border-top-color:transparent;border-radius:50%;
        animation:spin 0.7s linear infinite;margin-right:6px;
      "></span> Analysing...`;
  });
}

// ── Auto-dismiss flash messages ──────────────────────────────
function initFlashAlerts() {
  document.querySelectorAll(".flash-alert").forEach(el => {
    setTimeout(() => {
      el.style.transition = "opacity 0.5s";
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 500);
    }, 5000);
  });
}

// ── Smooth count-up for stats ────────────────────────────────
function animateCountUp() {
  document.querySelectorAll("[data-countup]").forEach(el => {
    const target   = parseFloat(el.dataset.countup);
    const duration = 1200;
    const step     = 16;
    const increment = target / (duration / step);
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Number.isInteger(target)
        ? Math.round(current)
        : current.toFixed(1);
    }, step);
  });
}

// ── Spin CSS keyframe (injected for loading spinner) ─────────
const spinStyle = document.createElement("style");
spinStyle.textContent = "@keyframes spin { to { transform: rotate(360deg); } }";
document.head.appendChild(spinStyle);

// ── Initialise everything ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  animateScoreRing();
  animateProgressBars();
  initUploadZone();
  initFormSubmitLoader();
  initFlashAlerts();
  animateCountUp();
});
