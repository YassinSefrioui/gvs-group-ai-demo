const AutoPromptPage = {
  form: { title: "", prompt: "", browseInternet: false },
  selectedId: null,

  init() {
    this.render();
    window.addEventListener("gvs:store", (e) => {
      this.render();
      if (e.detail?.type === "autoprompt:done") {
        const ap = Store.state.autoPrompts.find((a) => a.id === e.detail.id);
        if (ap) Toast.show(`"${ap.title}" finished running`, { type: "success" });
      }
    });
    window.addEventListener("gvs:lang", () => this.render());
  },

  render() {
    const el = document.getElementById("page-content");
    withFocusPreserved(el, () => {
      el.innerHTML = this.html();
    });
    this.bind();
  },

  canAdd() {
    return this.form.title.trim() && this.form.prompt.trim();
  },

  selected() {
    const list = Store.state.autoPrompts;
    return list.find((a) => a.id === this.selectedId) || list.find((a) => a.lastResponse) || null;
  },

  html() {
    const t = I18n.t;
    const locale = I18n.getLocale();
    const list = Store.state.autoPrompts;
    const f = this.form;
    const selected = this.selected();

    const listHTML = list.length
      ? list
          .map(
            (ap, i) => `
        <div class="ap-item${this.selectedId === ap.id ? " active" : ""} animate-fade-in" style="animation-delay:${Math.min(i, 8) * 30}ms" data-select="${ap.id}">
          <div class="ap-item-top">
            <div style="min-width:0;flex:1">
              <div class="ap-item-title">${escapeHtml(ap.title)}</div>
              <div class="ap-item-prompt">${escapeHtml(truncate(ap.prompt, 60))}</div>
              ${ap.lastRunAt ? `<div class="ap-item-time">${icon("clock", { size: 10, strokeWidth: 1.6 })} ${timeAgo(ap.lastRunAt, locale)}</div>` : ""}
            </div>
            <div class="ap-item-actions">
              <button class="row-action" data-run="${ap.id}" title="${t("autoPrompt.run")}" ${ap.running ? "disabled" : ""}>${ap.running ? icon("loader", { size: 13, strokeWidth: 1.8, class: "spin" }) : icon("play", { size: 13, strokeWidth: 1.8 })}</button>
              <button class="row-action danger" data-remove="${ap.id}">${icon("trash-2", { size: 13, strokeWidth: 1.6 })}</button>
            </div>
          </div>
        </div>`
          )
          .join("")
      : `<div class="empty-box">${t("autoPrompt.empty")}</div>`;

    let liveHTML;
    if (!selected || (!selected.lastResponse && !selected.running)) {
      liveHTML = `<div class="detail-empty">${icon("zap", { size: 22, strokeWidth: 1.4, color: "var(--text-faint)" })}<div class="detail-empty-sub" style="margin-top:12px">${t("autoPrompt.emptyLive")}</div></div>`;
    } else if (selected.running) {
      liveHTML = `<div class="detail-empty">${icon("loader", { size: 18, strokeWidth: 1.8, class: "spin", color: "var(--accent-light)" })}<div class="detail-empty-sub" style="margin-top:10px">${t("autoPrompt.running")}</div></div>`;
    } else {
      liveHTML = `<div class="animate-fade-in" style="white-space:pre-wrap;font-size:12.5px;line-height:1.6;color:var(--text-secondary)">${escapeHtml(selected.lastResponse)}</div>`;
    }

    return `
      <div class="page-title-row"><h1 class="page-title" style="display:flex;align-items:center;gap:8px">${icon("bot", { size: 18, strokeWidth: 1.6, color: "var(--accent-light)" })} ${t("autoPrompt.title")}</h1></div>
      <p class="page-sub">${t("autoPrompt.subtitle")}</p>

      <div class="two-col">
        <div class="panel">
          <div class="panel-header"><span class="panel-header-left">${icon("list", { size: 14, strokeWidth: 1.6 })} ${t("autoPrompt.myAutoPrompts")}</span></div>
          <div class="panel-body">
            <div class="field"><label class="field-label">${t("autoPrompt.formTitle")}</label><input class="gvs-input" id="ap-title" placeholder="${t("autoPrompt.formTitlePh")}" value="${escapeHtml(f.title)}"></div>
            <div class="field"><label class="field-label">${t("autoPrompt.prompt")}</label><textarea class="gvs-input" id="ap-prompt" rows="4" placeholder="${t("autoPrompt.promptPh")}">${escapeHtml(f.prompt)}</textarea></div>
            <div>
              <div class="field-label" style="margin-bottom:8px">${t("autoPrompt.attachDocuments")}</div>
              <div class="attach-row">
                <button class="btn btn-secondary btn-sm">${icon("folder-open", { size: 12, strokeWidth: 1.6 })} ${t("autoPrompt.fromLibrary")}</button>
                <button class="btn btn-secondary btn-sm">${icon("upload", { size: 12, strokeWidth: 1.6 })} ${t("autoPrompt.uploadNew")}</button>
              </div>
            </div>
            <label class="checkbox-row"><input type="checkbox" id="ap-browse" ${f.browseInternet ? "checked" : ""}> ${icon("globe", { size: 13, strokeWidth: 1.6 })} ${t("autoPrompt.browseInternet")}</label>
            <button class="btn btn-primary btn-full" id="btn-add-ap" ${this.canAdd() ? "" : "disabled"}>${icon("zap", { size: 13, strokeWidth: 1.6, fill: "currentColor" })} ${t("autoPrompt.add")}</button>
          </div>
          <div class="list-divider" style="display:flex;flex-direction:column;gap:8px">${listHTML}</div>
        </div>

        <div class="panel">
          <div class="panel-header"><span class="panel-header-left">${icon("zap", { size: 14, strokeWidth: 1.6, fill: "var(--accent-1)" })} ${t("autoPrompt.liveResponses")}</span></div>
          <div class="panel-body" style="flex:1">${liveHTML}</div>
        </div>
      </div>
    `;
  },

  updateAddButtonState() {
    const btn = document.getElementById("btn-add-ap");
    if (btn) btn.disabled = !this.canAdd();
  },

  bind() {
    const titleInput = document.getElementById("ap-title");
    if (titleInput)
      titleInput.addEventListener("input", (e) => {
        this.form.title = e.target.value;
        this.updateAddButtonState();
      });
    const promptInput = document.getElementById("ap-prompt");
    if (promptInput)
      promptInput.addEventListener("input", (e) => {
        this.form.prompt = e.target.value;
        this.updateAddButtonState();
      });
    const browseInput = document.getElementById("ap-browse");
    if (browseInput) browseInput.addEventListener("change", (e) => (this.form.browseInternet = e.target.checked));

    const addBtn = document.getElementById("btn-add-ap");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (!this.canAdd()) return;
        const pending = { ...this.form };
        this.form = { title: "", prompt: "", browseInternet: false };
        Store.addAutoPrompt({ title: pending.title.trim(), prompt: pending.prompt.trim(), browseInternet: pending.browseInternet });
        Toast.show(`Auto prompt "${pending.title.trim()}" added`, { type: "success" });
      });
    }

    document.querySelectorAll("[data-select]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-run],[data-remove]")) return;
        this.selectedId = el.dataset.select;
        this.render();
      });
    });
    document.querySelectorAll("[data-run]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.selectedId = btn.dataset.run;
        Store.runAutoPrompt(btn.dataset.run);
      });
    });
    document.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        Store.removeAutoPrompt(btn.dataset.remove);
        if (this.selectedId === btn.dataset.remove) this.selectedId = null;
      });
    });
  },
};
