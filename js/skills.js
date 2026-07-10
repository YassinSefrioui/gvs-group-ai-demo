const SKILL_CATEGORIES = ["Writing", "Productivity", "Analysis", "Research", "Other"];

const SkillsPage = {
  form: { name: "", description: "", promptTemplate: "", category: SKILL_CATEGORIES[0], trigger: "", isPublic: false },
  search: "",
  selectedId: null,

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
    return this.form.name.trim() && this.form.promptTemplate.trim() && this.form.trigger.trim();
  },

  html() {
    const t = I18n.t;
    const skills = Store.state.skills;
    const selected = skills.find((s) => s.id === this.selectedId) || null;
    const f = this.form;

    const listHTML = skills.length
      ? `<div class="list-divider">${skills
          .map(
            (s, i) => `<button class="list-item${this.selectedId === s.id ? " active" : ""} animate-fade-in" style="animation-delay:${Math.min(i, 8) * 30}ms" data-select="${s.id}">
              <span class="list-item-dot" style="background:${s.isBuiltIn ? "var(--green)" : "var(--accent-1)"}"></span>
              <span class="list-item-name">${escapeHtml(s.name)}</span>
              <span class="list-item-meta mono">${escapeHtml(s.trigger.split(",")[0].trim())}</span>
            </button>`
          )
          .join("")}</div>`
      : "";

    const detailHTML = !selected
      ? `<div class="detail-empty">
          ${icon("sparkles", { size: 22, strokeWidth: 1.4, color: "var(--text-faint)" })}
          <div class="detail-empty-title">${t("skills.emptyDetailTitle")}</div>
          <div class="detail-empty-sub">${t("skills.emptyDetailSub")}</div>
        </div>`
      : `<div class="animate-fade-in">
          <div class="detail-title-row">
            <div class="detail-title">${escapeHtml(selected.name)}</div>
            <span class="badge" style="${badgeStyle(selected.isBuiltIn ? "var(--green)" : selected.isPublic ? "var(--cyan)" : "var(--text-muted)")}">${selected.isBuiltIn ? t("skills.builtIn") : selected.isPublic ? t("skills.public") : t("skills.private")}</span>
          </div>
          <div class="detail-desc">${escapeHtml(selected.description || "—")}</div>
          <div class="detail-meta-row">
            <div><span class="detail-meta-label mono">${t("skills.category")}</span><div class="detail-meta-value">${escapeHtml(selected.category)}</div></div>
            <div><span class="detail-meta-label mono">${t("skills.trigger")}</span><div class="detail-meta-value mono" style="color:var(--accent-text)">${escapeHtml(selected.trigger)}</div></div>
          </div>
          <div class="detail-code">${escapeHtml(selected.promptTemplate)}</div>
          <div class="detail-actions">
            <button class="btn btn-primary" id="btn-use-in-chat">${icon("message-square-plus", { size: 13, strokeWidth: 1.6 })} ${t("skills.useInChat")}</button>
            ${!selected.isBuiltIn ? `<button class="btn btn-secondary" id="btn-delete-skill">${icon("trash-2", { size: 13, strokeWidth: 1.6 })} ${t("skills.delete")}</button>` : ""}
          </div>
        </div>`;

    return `
      <div class="page-title-row"><h1 class="page-title" style="display:flex;align-items:center;gap:8px">${icon("sparkles", { size: 18, strokeWidth: 1.6, color: "var(--accent-light)" })} ${t("skills.title")}</h1></div>
      <p class="page-sub">${t("skills.subtitle")}</p>

      <div class="two-col">
        <div class="panel">
          <div class="panel-header"><span class="panel-header-left">${icon("list", { size: 14, strokeWidth: 1.6 })} ${t("skills.mySkills")}</span><span class="panel-count mono">${skills.length}</span></div>
          <div class="panel-body">
            <div class="field"><label class="field-label">${t("skills.name")}</label><input class="gvs-input" id="skill-name" placeholder="${t("skills.namePh")}" value="${escapeHtml(f.name)}"></div>
            <div class="field"><label class="field-label">${t("skills.description")}</label><textarea class="gvs-input" id="skill-description" rows="2" placeholder="${t("skills.descriptionPh")}">${escapeHtml(f.description)}</textarea></div>
            <div class="field"><label class="field-label">${t("skills.promptTemplate")}</label><textarea class="gvs-input" id="skill-prompt" rows="3" placeholder="${t("skills.promptTemplatePh")}">${escapeHtml(f.promptTemplate)}</textarea></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="field"><label class="field-label">${t("skills.category")}</label>
                <select class="gvs-input" id="skill-category">${SKILL_CATEGORIES.map((c) => `<option value="${c}" ${f.category === c ? "selected" : ""}>${c}</option>`).join("")}</select>
              </div>
              <div class="field"><label class="field-label">${t("skills.trigger")}</label><input class="gvs-input mono" id="skill-trigger" placeholder="${t("skills.triggerPh")}" value="${escapeHtml(f.trigger)}"></div>
            </div>
            <p class="hint-text">${t("skills.triggerTip")}</p>
            <div class="public-row">
              ${icon("globe", { size: 14, strokeWidth: 1.6, color: "var(--text-secondary)" })}
              <div class="public-row-text">${t("skills.makePublic")} <strong>${t("skills.makePublicStrong")}</strong> ${t("skills.makePublicRest")}</div>
              <div class="toggle${f.isPublic ? " checked" : ""}" id="toggle-public"><span class="knob"></span></div>
            </div>
            <div>
              <div class="field-label" style="margin-bottom:8px">${t("skills.attachDocuments")}</div>
              <div class="attach-row">
                <button class="btn btn-secondary btn-sm">${icon("folder-open", { size: 12, strokeWidth: 1.6 })} ${t("skills.fromLibrary")}</button>
                <button class="btn btn-secondary btn-sm">${icon("upload", { size: 12, strokeWidth: 1.6 })} ${t("skills.uploadNew")}</button>
                <button class="btn btn-secondary btn-sm">${icon("file-archive", { size: 12, strokeWidth: 1.6 })} ${t("skills.attachZip")}</button>
              </div>
            </div>
            <button class="btn btn-primary btn-full" id="btn-create-skill" ${this.canCreate() ? "" : "disabled"}>${icon("sparkles", { size: 13, strokeWidth: 1.6 })} ${t("skills.createSkill")}</button>
          </div>
          ${listHTML}
        </div>

        <div class="panel">
          <div class="panel-header">
            <span class="panel-header-left">${icon("info", { size: 14, strokeWidth: 1.6 })} ${t("skills.skillDetail")}</span>
            <div class="panel-search"><input id="skill-search" placeholder="${t("skills.searchSkills")}" value="${escapeHtml(this.search)}"></div>
          </div>
          <div class="panel-body" style="flex:1">${detailHTML}</div>
        </div>
      </div>
    `;
  },

  updateCreateButtonState() {
    const btn = document.getElementById("btn-create-skill");
    if (btn) btn.disabled = !this.canCreate();
  },

  bind() {
    const bindField = (id, key) => {
      const el = document.getElementById(id);
      if (el)
        el.addEventListener("input", (e) => {
          this.form[key] = e.target.value;
          this.updateCreateButtonState();
        });
    };
    bindField("skill-name", "name");
    bindField("skill-description", "description");
    bindField("skill-prompt", "promptTemplate");
    bindField("skill-trigger", "trigger");

    const catSelect = document.getElementById("skill-category");
    if (catSelect) catSelect.addEventListener("change", (e) => (this.form.category = e.target.value));

    const toggle = document.getElementById("toggle-public");
    if (toggle) {
      toggle.addEventListener("click", () => {
        this.form.isPublic = !this.form.isPublic;
        toggle.classList.toggle("checked", this.form.isPublic);
      });
    }

    const createBtn = document.getElementById("btn-create-skill");
    if (createBtn) {
      createBtn.addEventListener("click", () => {
        if (!this.canCreate()) return;
        const pending = { ...this.form };
        this.form = { name: "", description: "", promptTemplate: "", category: SKILL_CATEGORIES[0], trigger: "", isPublic: false };
        Store.addSkill({
          name: pending.name.trim(),
          description: pending.description.trim(),
          promptTemplate: pending.promptTemplate.trim(),
          category: pending.category,
          trigger: pending.trigger.trim(),
          isPublic: pending.isPublic,
        });
        Toast.show(`Skill "${pending.name.trim()}" created`, { type: "success" });
      });
    }

    document.querySelectorAll("[data-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selectedId = btn.dataset.select;
        this.render();
      });
    });

    const searchInput = document.getElementById("skill-search");
    if (searchInput) searchInput.addEventListener("input", (e) => (this.search = e.target.value));

    const useBtn = document.getElementById("btn-use-in-chat");
    if (useBtn) {
      useBtn.addEventListener("click", () => {
        const skill = Store.state.skills.find((s) => s.id === this.selectedId);
        if (!skill) return;
        sessionStorage.setItem("gvs.prefill", `${skill.trigger.split(",")[0].trim()} `);
        location.href = "index.html";
      });
    }

    const deleteBtn = document.getElementById("btn-delete-skill");
    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        const skill = Store.state.skills.find((s) => s.id === this.selectedId);
        Store.removeSkill(this.selectedId);
        this.selectedId = null;
        if (skill) Toast.show(`Skill "${skill.name}" deleted`, { type: "info" });
      });
    }
  },
};
