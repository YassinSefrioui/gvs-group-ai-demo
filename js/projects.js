const ProjectsPage = {
  form: { name: "", description: "" },

  init() {
    this.render();
    window.addEventListener("gvs:store", () => this.render());
    window.addEventListener("gvs:lang", () => this.render());
  },

  render() {
    const el = document.getElementById("page-content");
    withFocusPreserved(el, () => {
      el.innerHTML = this.html();
    });
    this.bind();
  },

  canCreate() {
    return this.form.name.trim().length > 0;
  },

  html() {
    const t = I18n.t;
    const projects = Store.state.projects;
    const f = this.form;

    const cards = projects.length
      ? `<div class="project-grid">${projects
          .map(
            (p, i) => `
        <div class="project-card animate-rise-in" style="animation-delay:${Math.min(i, 8) * 40}ms">
          <div class="project-card-top">
            <div class="project-icon">${icon("folder-kanban", { size: 14, strokeWidth: 1.6 })}</div>
            <button class="row-action danger" data-remove="${p.id}">${icon("trash-2", { size: 13, strokeWidth: 1.6 })}</button>
          </div>
          <div class="project-name">${escapeHtml(p.name)}</div>
          ${p.description ? `<div class="project-desc">${escapeHtml(p.description)}</div>` : ""}
          <div class="project-meta">
            <span style="display:flex;align-items:center;gap:4px">${icon("message-square", { size: 11, strokeWidth: 1.6 })} ${p.chatIds.length} ${t("projects.chats")}</span>
            <span>${formatLocaleDate(p.createdAt)}</span>
          </div>
        </div>`
          )
          .join("")}</div>`
      : `<div class="empty-state">${icon("folder-kanban", { size: 24, strokeWidth: 1.4, color: "var(--text-faint)" })}<div class="empty-state-text">${t("projects.empty")}</div></div>`;

    return `
      <div class="page-title-row"><h1 class="page-title" style="display:flex;align-items:center;gap:8px">${icon("folder-kanban", { size: 18, strokeWidth: 1.6, color: "var(--accent-light)" })} ${t("projects.title")}</h1></div>
      <p class="page-sub">${t("projects.subtitle")}</p>

      <div class="project-form">
        <input class="gvs-input" id="proj-name" placeholder="${t("projects.namePh")}" value="${escapeHtml(f.name)}" style="max-width:220px">
        <input class="gvs-input" id="proj-desc" placeholder="${t("projects.descPh")}" value="${escapeHtml(f.description)}" style="flex:1">
        <button class="btn btn-primary" id="btn-create-project" ${this.canCreate() ? "" : "disabled"} style="height:34px">${icon("plus", { size: 13, strokeWidth: 2 })} ${t("projects.create")}</button>
      </div>

      ${cards}
    `;
  },

  bind() {
    const nameInput = document.getElementById("proj-name");
    nameInput.addEventListener("input", (e) => {
      this.form.name = e.target.value;
      document.getElementById("btn-create-project").disabled = !this.canCreate();
    });
    document.getElementById("proj-desc").addEventListener("input", (e) => (this.form.description = e.target.value));

    document.getElementById("btn-create-project").addEventListener("click", () => {
      if (!this.canCreate()) return;
      const pending = { ...this.form };
      this.form = { name: "", description: "" };
      Store.addProject({ name: pending.name.trim(), description: pending.description.trim() });
      Toast.show(`Project "${pending.name.trim()}" created`, { type: "success" });
    });

    document.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = Store.state.projects.find((x) => x.id === btn.dataset.remove);
        Store.removeProject(btn.dataset.remove);
        if (p) Toast.show(`Project "${p.name}" deleted`, { type: "info" });
      });
    });
  },
};
