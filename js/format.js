function formatCompactNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(Math.round(n));
}
const formatTokens = formatCompactNumber;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatCost(usd) {
  return `$${usd.toFixed(2)}`;
}

function formatShortDate(ts) {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

function formatLocaleDate(ts) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

function formatEyebrowDate(ts, locale) {
  const d = new Date(ts);
  return d.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
}

function timeAgo(ts, locale) {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return locale === "fr" ? "à l'instant" : "just now";
  if (min < 60) return locale === "fr" ? `il y a ${min} min` : `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return locale === "fr" ? `il y a ${hr} h` : `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return locale === "fr" ? `il y a ${day} j` : `${day}d ago`;
}

function truncate(text, max) {
  if (!text) return "";
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}

// Inline style string for a colored badge — works with hex colors or `var(--x)` refs.
function badgeStyle(color) {
  return `color:${color};border-color:color-mix(in srgb, ${color} 40%, transparent);background:color-mix(in srgb, ${color} 12%, transparent)`;
}

// Animates `el`'s text content from `from` (default 0) up to `target`, formatting each
// frame with `format` (defaults to a rounded integer). Adds a brief pulse when it lands.
function animateCount(el, target, opts) {
  opts = opts || {};
  const duration = opts.duration || 700;
  const formatFn = opts.format || ((n) => String(Math.round(n)));
  const start = opts.from != null ? opts.from : 0;
  if (target === start) {
    el.textContent = formatFn(target);
    return;
  }
  const startTime = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = formatFn(start + (target - start) * eased);
    if (p < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = formatFn(target);
      el.classList.add("count-pulse");
      window.setTimeout(() => el.classList.remove("count-pulse"), 420);
    }
  }
  requestAnimationFrame(tick);
}

// Re-renders `container` via `renderFn`, then restores focus/caret position if the
// previously focused element (identified by id) still exists after the re-render.
function withFocusPreserved(container, renderFn) {
  const active = document.activeElement;
  let activeId = null;
  let selStart = null;
  let selEnd = null;
  if (active && container.contains(active) && active.id) {
    activeId = active.id;
    if ("selectionStart" in active) {
      selStart = active.selectionStart;
      selEnd = active.selectionEnd;
    }
  }
  renderFn();
  if (activeId) {
    const el = document.getElementById(activeId);
    if (el) {
      el.focus();
      if (selStart != null && "setSelectionRange" in el) {
        try {
          el.setSelectionRange(selStart, selEnd);
        } catch {
          /* not applicable to this input type */
        }
      }
    }
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function estimateTokens(text) {
  if (!text) return 0;
  return Math.max(1, Math.round(text.trim().length / 4));
}

const INPUT_RATE_PER_M = 3;
const OUTPUT_RATE_PER_M = 15;
function estimateCost(inputTokens, outputTokens) {
  return (inputTokens / 1_000_000) * INPUT_RATE_PER_M + (outputTokens / 1_000_000) * OUTPUT_RATE_PER_M;
}
