const Toast = {
  _container: null,

  container() {
    if (!this._container) {
      const el = document.createElement("div");
      el.className = "toast-container";
      document.body.appendChild(el);
      this._container = el;
    }
    return this._container;
  },

  show(message, opts) {
    opts = opts || {};
    const type = opts.type || "info";
    const iconName = { success: "check", info: "sparkles", error: "x" }[type] || "sparkles";
    const color = { success: "var(--green)", info: "var(--accent-1)", error: "var(--danger)" }[type];

    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `
      <span class="toast-icon" style="color:${color};background:color-mix(in srgb, ${color} 15%, transparent)">${icon(iconName, { size: 13, strokeWidth: 2 })}</span>
      <span class="toast-msg">${escapeHtml(message)}</span>
    `;
    this.container().appendChild(el);

    requestAnimationFrame(() => el.classList.add("in"));

    const remove = () => {
      el.classList.remove("in");
      el.classList.add("out");
      window.setTimeout(() => el.remove(), 220);
    };
    window.setTimeout(remove, opts.duration || 2600);
    el.addEventListener("click", remove);
  },
};
