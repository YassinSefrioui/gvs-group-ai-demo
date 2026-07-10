const Sidebar = {
  currentPage: "chats",
  settingsOpen: false,
  searchTerm: "",
  _prevUsagePct: 0,

  mount(currentPage) {
    this.currentPage = currentPage;
    const shell = document.getElementById("app-shell");
    if (!shell) return;

    const menuBtn = document.createElement("button");
    menuBtn.className = "mobile-menu-btn";
    menuBtn.innerHTML = icon("menu", { size: 15, strokeWidth: 1.8 });
    menuBtn.addEventListener("click", () => this.openMobile());
    shell.appendChild(menuBtn);

    const scrim = document.createElement("div");
    scrim.className = "mobile-scrim";
    scrim.id = "mobile-scrim";
    scrim.addEventListener("click", () => this.closeMobile());
    shell.appendChild(scrim);

    const wrap = document.createElement("div");
    wrap.className = "sidebar-wrap";
    wrap.id = "sidebar-wrap";
    const aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.id = "sidebar";
    wrap.appendChild(aside);
    shell.insertBefore(wrap, shell.firstChild);

    const closeBtn = document.createElement("button");
    closeBtn.className = "sidebar-close";
    closeBtn.style.display = "none";
    closeBtn.innerHTML = icon("x", { size: 15, strokeWidth: 1.8 });
    closeBtn.addEventListener("click", () => this.closeMobile());
    wrap.appendChild(closeBtn);

    this.render();

    window.addEventListener("gvs:store", () => this.render());
    window.addEventListener("gvs:lang", () => this.render());
    window.addEventListener("gvs:theme", () => {});
  },

  openMobile() {
    document.getElementById("sidebar-wrap").classList.add("open");
    document.getElementById("mobile-scrim").classList.add("open");
  },
  closeMobile() {
    document.getElementById("sidebar-wrap").classList.remove("open");
    document.getElementById("mobile-scrim").classList.remove("open");
  },

  render() {
    const aside = document.getElementById("sidebar");
    if (!aside) return;
    withFocusPreserved(aside, () => {
      aside.innerHTML = this.settingsOpen ? Settings.renderHTML() : this.renderNavHTML();
    });
    if (this.settingsOpen) {
      Settings.bind(aside);
    } else {
      this.bindNav(aside);
    }
  },

  isActive(page) {
    return page === this.currentPage;
  },

  renderNavHTML() {
    const t = I18n.t;
    const s = Store.state;
    const items = [
      { key: "chats", href: "index.html", icon: "message-square", label: t("nav.chats"), count: s.chats.length },
      { key: "projects", href: "projects.html", icon: "folder-kanban", label: t("nav.projects") },
      { key: "documents", href: "documents.html", icon: "file-text", label: t("nav.documents"), count: s.documents.length },
      { key: "autoPrompt", href: "auto-prompt.html", icon: "zap", label: t("nav.autoPrompt") },
      { key: "skills", href: "skills.html", icon: "sparkles", label: t("nav.skills"), count: s.skills.length },
    ];

    const navHTML = items
      .map((item) => {
        const active = this.isActive(item.key);
        return `<a href="${item.href}" class="nav-item${active ? " active" : ""}">
          ${icon(item.icon, { size: 13, strokeWidth: 1.6 })}
          <span class="label">${item.label}</span>
          ${typeof item.count === "number" && item.count > 0 ? `<span class="nav-count">${item.count}</span>` : ""}
        </a>`;
      })
      .join("");

    const usedTokens = s.chats.reduce((sum, c) => sum + c.messages.reduce((acc, m) => acc + estimateTokens(m.content), 0), 0);
    const usagePct = Math.min(100, Math.max(2, Math.round((usedTokens / s.quota) * 100)));
    this._targetUsagePct = usagePct;
    const initial = (s.profile.displayName || "Y").charAt(0).toUpperCase();

    return `
      <div class="brand-row">
        <div class="brand-logo">${icon("plus", { size: 15, strokeWidth: 2.4, color: "#fff" })}</div>
        <div style="min-width:0">
          <div class="brand-name">GVS Group AI</div>
          <div class="brand-tagline mono">${t("brand.tagline")}</div>
        </div>
      </div>
      <div class="sidebar-section">
        <button class="btn-new-conv" id="btn-new-conv">
          ${icon("plus", { size: 11, strokeWidth: 2 })} ${t("nav.newConversation")}
          <span class="kbd mono">⌘N</span>
        </button>
      </div>
      <div class="sidebar-section">
        <div class="search-field">
          ${icon("search", { size: 12, strokeWidth: 1.4 })}
          <input id="sidebar-search" type="text" placeholder="${t("nav.search")}" value="${escapeHtml(this.searchTerm)}" />
          <span class="kbd mono">⌘K</span>
        </div>
      </div>
      <nav class="nav-list">${navHTML}</nav>
      <div class="context-section" id="sidebar-context"></div>
      <div class="sidebar-footer">
        <div class="usage-card">
          <div class="usage-top"><span>${t("nav.monthlyUsage")}</span><span class="val mono">${formatTokens(usedTokens)} / ${formatTokens(s.quota)}</span></div>
          <div class="usage-track"><div class="usage-fill" id="usage-fill" style="width:${this._prevUsagePct}%"></div></div>
        </div>
        <button class="user-row" id="btn-open-settings">
          <div class="user-avatar">${initial}</div>
          <div class="user-meta">
            <div class="user-name">${escapeHtml(s.profile.displayName)}</div>
            <div class="user-role mono">${t("nav.employee")}</div>
          </div>
          ${icon("settings", { size: 14, strokeWidth: 1.5, class: "gear" })}
        </button>
      </div>
    `;
  },

  renderContext() {
    const el = document.getElementById("sidebar-context");
    if (!el) return;
    const t = I18n.t;
    const s = Store.state;

    if (this.currentPage === "skills") {
      const builtIn = s.skills.filter((sk) => sk.isBuiltIn).length;
      const custom = s.skills.filter((sk) => !sk.isBuiltIn).length;
      el.innerHTML = `
        <div class="section-label">${t("nav.overview")}</div>
        <div style="padding:0 14px">
          <div class="overview-row"><span><span class="dot" style="background:var(--green)"></span>${t("nav.builtInSkills")}</span><span class="mono">${builtIn}</span></div>
          <div class="overview-row"><span><span class="dot" style="background:var(--accent-1)"></span>${t("nav.customSkills")}</span><span class="mono">${custom}</span></div>
        </div>`;
      return;
    }

    let list = [...s.chats].sort((a, b) => b.updatedAt - a.updatedAt);
    if (this.searchTerm.trim()) {
      list = list.filter((c) => c.title.toLowerCase().includes(this.searchTerm.toLowerCase()));
    }
    list = list.slice(0, 8);

    if (list.length === 0) {
      el.innerHTML = "";
      return;
    }

    const params = new URLSearchParams(location.search);
    const activeChatId = params.get("id");

    el.innerHTML = `
      <div class="section-label">${t("nav.last7Days")}</div>
      <div class="recent-list">
        ${list
          .map(
            (c) => `<a href="index.html?id=${c.id}" class="recent-item${activeChatId === c.id ? " active" : ""}">
              <span class="recent-dot" style="background:${c.status === "processing" ? "var(--accent-1)" : "var(--green)"}"></span>
              <span>${escapeHtml(truncate(c.title, 30))}</span>
            </a>`
          )
          .join("")}
      </div>`;
  },

  animateUsageBar() {
    const el = document.getElementById("usage-fill");
    if (!el) return;
    const target = this._targetUsagePct;
    requestAnimationFrame(() => {
      el.style.width = `${target}%`;
    });
    this._prevUsagePct = target;
  },

  bindNav(aside) {
    this.renderContext();
    this.animateUsageBar();
    const newConvBtn = document.getElementById("btn-new-conv");
    if (newConvBtn) {
      newConvBtn.addEventListener("click", () => {
        const id = Store.createChat();
        location.href = `index.html?id=${id}`;
      });
    }
    const searchInput = document.getElementById("sidebar-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchTerm = e.target.value;
        this.renderContext();
      });
    }
    const settingsBtn = document.getElementById("btn-open-settings");
    if (settingsBtn) {
      settingsBtn.addEventListener("click", () => {
        this.settingsOpen = true;
        this.render();
      });
    }
  },

  closeSettings() {
    this.settingsOpen = false;
    this.render();
  },
};
