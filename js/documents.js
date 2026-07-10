const TYPE_META = {
  PDF: { color: "var(--danger)", icon: "file-text", group: "pdf" },
  DOCX: { color: "var(--accent-1)", icon: "file-text", group: "word" },
  XLSX: { color: "var(--green)", icon: "file-spreadsheet", group: "excel" },
  CSV: { color: "var(--green)", icon: "file-spreadsheet", group: "excel" },
  ZIP: { color: "var(--amber)", icon: "file-archive", group: "other" },
  PNG: { color: "var(--cyan)", icon: "image", group: "images" },
  OTHER: { color: "var(--text-muted)", icon: "file", group: "other" },
};

const DocumentsPage = {
  search: "",
  filter: "all",
  dragActive: false,
  refreshing: false,
  _prev: {},

  init() {
    this.render();
    window.addEventListener("gvs:store", (e) => {
      this.render();
      if (e.detail?.type === "documents:indexed") {
        const doc = Store.state.documents.find((d) => d.id === e.detail.id);
        if (doc) Toast.show(`${doc.name} indexed`, { type: "success" });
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
    this.animateValues();
  },

  animateValues() {
    const docs = Store.state.documents;
    const totalSize = docs.reduce((s, d) => s + d.sizeBytes, 0);
    const countEl = document.getElementById("stat-total-files");
    const sizeEl = document.getElementById("stat-storage-used");
    if (countEl) animateCount(countEl, docs.length, { from: this._prev.count ?? 0 });
    if (sizeEl) animateCount(sizeEl, totalSize, { from: this._prev.size ?? 0, format: formatBytes });
    this._prev.count = docs.length;
    this._prev.size = totalSize;
  },

  counts() {
    const c = { all: Store.state.documents.length, pdf: 0, word: 0, excel: 0, images: 0, other: 0 };
    Store.state.documents.forEach((d) => c[TYPE_META[d.type].group]++);
    return c;
  },

  filtered() {
    return Store.state.documents
      .filter((d) => (this.filter === "all" ? true : TYPE_META[d.type].group === this.filter))
      .filter((d) => d.name.toLowerCase().includes(this.search.toLowerCase()))
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  html() {
    const t = I18n.t;
    const docs = Store.state.documents;
    const totalSize = docs.reduce((s, d) => s + d.sizeBytes, 0);
    const counts = this.counts();
    const list = this.filtered();

    const filters = [
      ["all", t("documents.filterAll")],
      ["pdf", t("documents.filterPdf")],
      ["word", t("documents.filterWord")],
      ["excel", t("documents.filterExcel")],
      ["images", t("documents.filterImages")],
      ["other", t("documents.filterOther")],
    ];

    const rows = list
      .map((doc, i) => {
        const meta = TYPE_META[doc.type];
        return `
        <tr class="animate-fade-in" style="animation-delay:${Math.min(i, 10) * 30}ms">
          <td>
            <div class="doc-name-cell">
              ${icon(meta.icon, { size: 15, strokeWidth: 1.5, color: meta.color })}
              <div class="doc-name-meta">
                <div class="doc-name">${escapeHtml(doc.name)}</div>
                <div class="doc-name-badges">
                  <span class="badge" style="${badgeStyle(doc.source === "uploaded" ? "var(--text-muted)" : "var(--accent-1)")}">${doc.source === "uploaded" ? t("documents.uploaded") : t("documents.aiGenerated")}</span>
                  ${doc.generatedFrom ? `<span class="doc-gen-from">${t("documents.generatedIn", { name: doc.generatedFrom })}</span>` : ""}
                </div>
              </div>
            </div>
          </td>
          <td><span class="badge" style="${badgeStyle(meta.color)}">${doc.type}</span></td>
          <td class="mono" style="color:var(--text-muted)">${formatBytes(doc.sizeBytes)}</td>
          <td>${
            doc.status === "indexed"
              ? `<span class="badge" style="color:var(--green);border-color:var(--green-border);background:var(--green-bg)">✓ ${t("documents.indexedBadge")}</span>`
              : `<span class="badge" style="color:var(--amber);border-color:var(--amber-border);background:var(--amber-bg)">${icon("loader", { size: 9, strokeWidth: 2, class: "spin" })} ${t("documents.indexingBadge")}</span>`
          }</td>
          <td style="color:var(--text-muted)">${formatLocaleDate(doc.createdAt)}</td>
          <td>
            <div class="row-actions">
              <button class="row-action" data-comment="${escapeHtml(doc.name)}" title="${t("common.comment")}">${icon("message-circle", { size: 13, strokeWidth: 1.5 })}</button>
              <button class="row-action" data-download="${escapeHtml(doc.name)}" title="${t("common.download")}">${icon("download", { size: 13, strokeWidth: 1.5 })}</button>
              <button class="row-action danger" data-remove="${doc.id}" title="${t("common.delete")}">${icon("trash-2", { size: 13, strokeWidth: 1.5 })}</button>
            </div>
          </td>
        </tr>`;
      })
      .join("");

    return `
      <div class="page-title-row" style="justify-content:space-between">
        <div>
          <div class="page-title" style="font-size:26px">${t("documents.title")}</div>
          <div style="margin-top:4px;font-size:13px;color:var(--text-muted)">${t("documents.indexed", { n: docs.length })}</div>
        </div>
        <button class="btn btn-secondary" id="btn-refresh">${icon("refresh-cw", { size: 13, strokeWidth: 1.6, class: this.refreshing ? "spin" : "" })} ${t("documents.refresh")}</button>
      </div>

      <div class="stat-grid-2">
        <div class="stat-card animate-rise-in"><div class="stat-card-value" id="stat-total-files">0</div><div class="stat-card-label">${t("documents.totalFiles")}</div></div>
        <div class="stat-card animate-rise-in" style="animation-delay:40ms"><div class="stat-card-value" id="stat-storage-used">0 B</div><div class="stat-card-label">${t("documents.storageUsed")}</div></div>
      </div>

      <div class="dropzone${this.dragActive ? " drag-active" : ""}" id="dropzone">
        <input type="file" id="file-input" multiple style="display:none">
        ${icon("upload-cloud", { size: 26, strokeWidth: 1.4, color: "var(--accent-light)" })}
        <div class="dropzone-title">${t("documents.dropTitle")}</div>
        <div class="dropzone-sub">${t("documents.dropSub")}</div>
      </div>

      <div class="tabs-row">
        <div class="tab-active">${t("documents.myDocuments")} <span class="tab-count">${docs.length}</span></div>
      </div>

      <div class="filter-row">
        <input class="filter-search" id="doc-search" placeholder="${t("documents.search")}" value="${escapeHtml(this.search)}">
        <div class="filter-pills">
          ${filters.map(([key, label]) => `<button class="filter-pill${this.filter === key ? " active" : ""}" data-filter="${key}">${label} ${counts[key]}</button>`).join("")}
        </div>
      </div>

      <div class="table-wrap">
        <table class="doc-table">
          <thead><tr>
            <th>${t("documents.colName")}</th><th>${t("documents.colType")}</th><th>${t("documents.colSize")}</th>
            <th>${t("documents.colStatus")}</th><th>${t("documents.colDate")}</th><th style="text-align:right">${t("documents.colActions")}</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
        ${list.length === 0 ? `<div class="table-empty">${docs.length === 0 ? t("documents.empty") : t("documents.noResults")}</div>` : ""}
      </div>
    `;
  },

  bind() {
    const t = I18n.t;
    const dropzone = document.getElementById("dropzone");
    const fileInput = document.getElementById("file-input");

    dropzone.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => this.handleFiles(e.target.files));
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("drag-active");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-active"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("drag-active");
      this.handleFiles(e.dataTransfer.files);
    });

    document.getElementById("doc-search").addEventListener("input", (e) => {
      this.search = e.target.value;
      this.render();
    });

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.filter = btn.dataset.filter;
        this.render();
      });
    });

    document.getElementById("btn-refresh").addEventListener("click", () => {
      this.refreshing = true;
      this.render();
      window.setTimeout(() => {
        this.refreshing = false;
        this.render();
      }, 700);
    });

    document.querySelectorAll("[data-comment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sessionStorage.setItem("gvs.prefill", `Tell me more about ${btn.dataset.comment}`);
        location.href = "index.html";
      });
    });
    document.querySelectorAll("[data-download]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.download;
        const blob = new Blob([`GVS Group AI — ${name}\n(private local demo file)`], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        URL.revokeObjectURL(url);
      });
    });
    document.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const doc = Store.state.documents.find((d) => d.id === btn.dataset.remove);
        Store.removeDocument(btn.dataset.remove);
        if (doc) Toast.show(`${doc.name} removed`, { type: "info" });
      });
    });
  },

  handleFiles(files) {
    if (!files || files.length === 0) return;
    Store.addDocuments(Array.from(files).map((f) => ({ name: f.name, sizeBytes: f.size })));
    Toast.show(files.length === 1 ? `Uploading ${files[0].name}…` : `Uploading ${files.length} files…`, { type: "info" });
  },
};
