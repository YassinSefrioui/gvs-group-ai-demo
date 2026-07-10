const Settings = {
  _justSaved: false,

  renderHTML() {
    const t = I18n.t;
    const s = Store.state;
    const theme = Theme.getTheme();
    const accent = Theme.getAccent();
    const lang = I18n.getLang();

    const accentSwatches = ACCENTS.map(
      (a) => `<button class="accent-swatch" data-accent="${a.key}" style="background:${a.swatch};box-shadow:${accent === a.key ? `0 0 0 2px var(--sidebar), 0 0 0 4px ${a.swatch}` : "none"}">
        ${accent === a.key ? icon("check", { size: 13, strokeWidth: 2.5, color: "#fff" }) : ""}
      </button>`
    ).join("");

    const memoriesHTML =
      s.memories.length === 0
        ? `<div class="empty-box">${t("settings.noMemories")}</div>`
        : s.memories
            .map(
              (m) => `<div class="memory-item"><span style="flex:1">${escapeHtml(m.text)}</span>
              <button data-remove-memory="${m.id}">${icon("trash-2", { size: 12, strokeWidth: 1.6 })}</button></div>`
            )
            .join("");

    return `
      <div class="settings-header">
        <button class="settings-back" id="btn-settings-back">${icon("arrow-left", { size: 15, strokeWidth: 1.8 })}</button>
        <div class="settings-title">${t("settings.title")}</div>
      </div>
      <div class="settings-body">
        <button class="stats-link" id="btn-open-stats">
          <div class="settings-row-icon" style="background:var(--accent-tint);color:var(--accent-text)">${icon("bar-chart-3", { size: 14, strokeWidth: 1.6 })}</div>
          <div style="flex:1;text-align:left" class="settings-row-title">${t("nav.myStats")}</div>
          ${icon("chevron-right", { size: 14, strokeWidth: 1.6, color: "var(--text-faint)" })}
        </button>

        <div class="settings-label">${t("settings.appearance")}</div>
        <div class="settings-row">
          <div class="settings-row-icon" style="background:var(--accent-tint);color:var(--accent-text)">${icon("moon", { size: 14, strokeWidth: 1.6 })}</div>
          <div style="flex:1">
            <div class="settings-row-title">${t("settings.darkMode")}</div>
            <div class="settings-row-sub">${t("settings.changeTheme")}</div>
          </div>
          <div class="toggle${theme === "dark" ? " checked" : ""}" id="toggle-dark-mode" role="switch"><span class="knob"></span></div>
        </div>

        <div class="settings-label">${t("settings.accentColor")}</div>
        <div class="accent-row">${accentSwatches}</div>

        <div class="settings-label">${t("settings.language")}</div>
        <div class="field">
          <label class="field-label">${t("settings.interfaceLanguage")}</label>
          <select class="gvs-input" id="lang-select">
            <option value="en" ${lang === "en" ? "selected" : ""}>🇬🇧 English</option>
            <option value="fr" ${lang === "fr" ? "selected" : ""}>🇫🇷 Français</option>
          </select>
        </div>

        <div class="settings-label" style="margin-top:24px">${t("settings.myProfile")}</div>
        <div class="field">
          <label class="field-label">${t("settings.position")}</label>
          <input class="gvs-input" id="profile-position" placeholder="${t("settings.positionPh")}" value="${escapeHtml(s.profile.position)}" />
        </div>
        <div class="field">
          <label class="field-label">${t("settings.department")}</label>
          <input class="gvs-input" id="profile-department" placeholder="${t("settings.departmentPh")}" value="${escapeHtml(s.profile.department)}" />
        </div>
        <div class="field">
          <label class="field-label">${t("settings.description")}</label>
          <textarea class="gvs-input" id="profile-description" rows="3" placeholder="${t("settings.descriptionPh")}">${escapeHtml(s.profile.description)}</textarea>
        </div>
        <button class="btn btn-primary btn-full" id="btn-save-profile">${
          this._justSaved
            ? `${icon("check", { size: 13, strokeWidth: 2.2 })} ${t("settings.profileSaved")}`
            : t("settings.saveProfile")
        }</button>

        <div class="settings-label mt">${t("settings.memory")}</div>
        <div style="margin-bottom:8px;font-size:11px;line-height:1.5;color:var(--text-muted)">${t("settings.memoryDesc")}</div>
        <div id="memories-list">${memoriesHTML}</div>

        <div class="settings-label mt">${t("settings.connections")}</div>
        <div class="settings-row" style="margin-bottom:0">
          <div class="settings-row-icon" style="background:var(--field);color:var(--text-secondary)">${icon("cloud", { size: 14, strokeWidth: 1.6 })}</div>
          <div style="flex:1">
            <div class="settings-row-title">${t("settings.googleDrive")}</div>
            <div class="settings-row-sub" style="color:${s.googleDriveConnected ? "var(--green)" : "var(--text-muted)"}">${s.googleDriveConnected ? t("settings.connected") : t("settings.notConnected")}</div>
          </div>
          <button class="btn ${s.googleDriveConnected ? "btn-secondary" : "btn-primary"} btn-sm" id="btn-toggle-drive">${s.googleDriveConnected ? t("settings.disconnect") : t("settings.connect")}</button>
        </div>
      </div>
    `;
  },

  bind(container) {
    document.getElementById("btn-settings-back").addEventListener("click", () => Sidebar.closeSettings());
    document.getElementById("btn-open-stats").addEventListener("click", () => (location.href = "stats.html"));

    document.getElementById("toggle-dark-mode").addEventListener("click", () => {
      Theme.toggleTheme();
      Sidebar.render();
    });

    container.querySelectorAll(".accent-swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        Theme.setAccent(btn.dataset.accent);
        Sidebar.render();
      });
    });

    document.getElementById("lang-select").addEventListener("change", (e) => {
      I18n.setLang(e.target.value);
      Sidebar.render();
    });

    document.getElementById("btn-save-profile").addEventListener("click", () => {
      Store.updateProfile({
        position: document.getElementById("profile-position").value,
        department: document.getElementById("profile-department").value,
        description: document.getElementById("profile-description").value,
      });
      this._justSaved = true;
      Sidebar.render();
      window.setTimeout(() => {
        this._justSaved = false;
        Sidebar.render();
      }, 1800);
    });

    container.querySelectorAll("[data-remove-memory]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Store.removeMemory(btn.dataset.removeMemory);
      });
    });

    document.getElementById("btn-toggle-drive").addEventListener("click", () => {
      const next = !Store.state.googleDriveConnected;
      Store.setGoogleDriveConnected(next);
      Toast.show(next ? "Google Drive connected" : "Google Drive disconnected", { type: next ? "success" : "info" });
    });
  },
};
