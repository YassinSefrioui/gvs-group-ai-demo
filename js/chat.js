const ChatPage = {
  chatId: null,
  draft: "",
  model: "gvs-pro",
  dragActive: false,

  init() {
    const params = new URLSearchParams(location.search);
    this.chatId = params.get("id");

    if (this.chatId && !this.getChat()) {
      location.href = "index.html";
      return;
    }

    const prefill = sessionStorage.getItem("gvs.prefill");
    if (prefill) {
      this.draft = prefill;
      sessionStorage.removeItem("gvs.prefill");
    }

    this.renderTopbar();
    this.renderBody();
    this.renderComposer();

    window.addEventListener("gvs:store", (e) => {
      const detail = e.detail || {};
      if (detail.chatId && detail.chatId !== this.chatId) return;
      this.renderTopbar();
      this.renderBody();
    });
    window.addEventListener("gvs:lang", () => {
      this.renderTopbar();
      this.renderBody();
      this.renderComposer();
    });

    if (prefill) {
      const ta = document.getElementById("composer-textarea");
      if (ta) {
        ta.value = prefill;
        ta.focus();
        this.updateComposerState();
      }
    }
  },

  getChat() {
    return Store.state.chats.find((c) => c.id === this.chatId);
  },

  hasMessages() {
    const chat = this.getChat();
    return !!chat && chat.messages.length > 0;
  },

  tokenCount() {
    const chat = this.getChat();
    const historyTokens = chat ? chat.messages.reduce((s, m) => s + estimateTokens(m.content), 0) : 0;
    return historyTokens + estimateTokens(this.draft);
  },

  renderTopbar() {
    const t = I18n.t;
    const chat = this.getChat();
    const el = document.getElementById("chat-topbar");
    el.innerHTML = `
      <div class="topbar-title">${escapeHtml(truncate(chat ? chat.title : t("chat.newConversationTitle"), 48))}</div>
      <div class="status-chip mono"><span class="dot"></span>${t("chat.online")} · 128ms</div>
      <div class="topbar-right">
        <div class="token-chip mono">${t("chat.tokens", { n: formatTokens(this.tokenCount()) })}</div>
        <button class="icon-btn">${icon("panel-right", { size: 12, strokeWidth: 1.5 })}</button>
        <button class="icon-btn">${icon("history", { size: 12, strokeWidth: 1.5 })}</button>
      </div>
    `;
  },

  renderBody() {
    const el = document.getElementById("chat-body");
    if (this.hasMessages()) {
      el.innerHTML = this.heroOrMessagesHTML();
      const wrap = document.getElementById("messages-wrap");
      if (wrap) wrap.scrollTop = wrap.scrollHeight;
    } else {
      el.innerHTML = this.heroOrMessagesHTML();
      this.bindHeroEvents();
    }
  },

  heroOrMessagesHTML() {
    const t = I18n.t;
    const chat = this.getChat();

    if (chat && chat.messages.length > 0) {
      const bubbles = chat.messages
        .map(
          (m) => `
        <div class="message ${m.role} animate-rise-in">
          ${m.role === "assistant" ? `<div class="msg-avatar">${icon("plus", { size: 11, strokeWidth: 2.4, color: "#fff" })}</div>` : ""}
          <div class="msg-bubble">${escapeHtml(m.content)}</div>
        </div>`
        )
        .join("");
      const typing =
        chat.status === "processing"
          ? `<div class="message assistant animate-rise-in">
              <div class="msg-avatar">${icon("plus", { size: 11, strokeWidth: 2.4, color: "#fff" })}</div>
              <div class="typing-bubble"><span class="typing-dot"></span><span class="typing-dot" style="animation-delay:.15s"></span><span class="typing-dot" style="animation-delay:.3s"></span></div>
            </div>`
          : "";
      return `<div class="messages-wrap" id="messages-wrap"><div class="messages-inner">${bubbles}${typing}</div></div>`;
    }

    const s = Store.state;
    const firstName = (s.profile.displayName || "").split(".")[0];
    const displayName = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1) : "there";
    const skillTriggers = s.skills.slice(0, 2).map((sk) => sk.trigger.split(",")[0].trim());
    const continueChats = [...s.chats]
      .filter((c) => c.id !== this.chatId)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 2);

    return `
      <div class="hero-wrap">
        <div class="hero-glow"></div>
        <div class="hero-inner animate-fade-in">
          <div class="hero-eyebrow mono">${formatEyebrowDate(Date.now(), I18n.getLocale())}</div>
          <h1 class="hero-title">${t("chat.hello", { name: displayName })}</h1>
          <div class="hero-sub">${t("chat.sub")}</div>
          <div class="quick-grid">
            <button class="quick-card animate-rise-in" style="animation-delay:60ms" data-quick="summarize">
              <div class="quick-icon" style="background:var(--accent-tint);color:var(--accent-light)">${icon("file-text", { size: 13, strokeWidth: 1.4 })}</div>
              <div class="quick-title">${t("chat.quick.summarize.title")}</div>
              <div class="quick-desc">${t("chat.quick.summarize.desc")}</div>
            </button>
            <button class="quick-card animate-rise-in" style="animation-delay:110ms" data-quick="analyze">
              <div class="quick-icon" style="background:var(--green-bg);color:var(--green)">${icon("bar-chart-3", { size: 13, strokeWidth: 1.6 })}</div>
              <div class="quick-title">${t("chat.quick.analyze.title")}</div>
              <div class="quick-desc">${t("chat.quick.analyze.desc")}</div>
            </button>
            <button class="quick-card animate-rise-in" style="animation-delay:160ms" data-quick="skill">
              <div class="quick-icon" style="background:var(--amber-bg);color:var(--amber)">${icon("sparkles", { size: 13, strokeWidth: 1.4 })}</div>
              <div class="quick-title">${t("chat.quick.skill.title")}</div>
              <div class="quick-desc">${t("chat.quick.skill.desc", { list: skillTriggers.length ? `${skillTriggers.join(", ")} + 1 custom` : "no skills yet" })}</div>
            </button>
            <button class="quick-card animate-rise-in" style="animation-delay:210ms" data-quick="search">
              <div class="quick-icon" style="background:var(--cyan-bg);color:var(--cyan)">${icon("search", { size: 13, strokeWidth: 1.6 })}</div>
              <div class="quick-title">${t("chat.quick.search.title")}</div>
              <div class="quick-desc">${t("chat.quick.search.desc", { n: s.documents.length })}</div>
            </button>
          </div>
          ${
            continueChats.length > 0
              ? `<div class="continue-row animate-fade-in" style="animation-delay:260ms">
                  <span class="continue-label mono">${t("chat.continue")}</span>
                  ${continueChats.map((c) => `<a href="index.html?id=${c.id}" class="continue-chip">${escapeHtml(truncate(c.title, 34))}</a>`).join("")}
                </div>`
              : ""
          }
        </div>
      </div>`;
  },

  bindHeroEvents() {
    const skillTrigger = (Store.state.skills[0] || {}).trigger;
    const prompts = {
      summarize: "Summarize the key points of ",
      analyze: "Analyze this spreadsheet and highlight trends or anomalies in ",
      skill: skillTrigger ? `${skillTrigger.split(",")[0].trim()} ` : "/",
      search: "Search the knowledge base for ",
    };
    document.querySelectorAll("[data-quick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = prompts[btn.dataset.quick] || "";
        this.draft = text;
        const ta = document.getElementById("composer-textarea");
        ta.value = text;
        ta.focus();
        this.updateComposerState();
      });
    });
  },

  renderComposer() {
    const t = I18n.t;
    const chat = this.getChat();
    const webOn = chat ? chat.webSearchEnabled : false;
    const knowledgeOn = chat ? chat.knowledgeEnabled : true;
    const el = document.getElementById("chat-composer");

    el.innerHTML = `
      <div class="composer-wrap">
        <div class="composer" id="composer-box">
          <textarea id="composer-textarea" rows="1" placeholder="${t("composer.placeholder")}">${escapeHtml(this.draft)}</textarea>
          <div class="composer-toolbar">
            <div class="composer-tools">
              <button class="tool-btn">${icon("paperclip", { size: 13, strokeWidth: 1.5 })}</button>
              <button class="tool-btn">${icon("image", { size: 13, strokeWidth: 1.5 })}</button>
              <button class="tool-btn">${icon("mic", { size: 13, strokeWidth: 1.5 })}</button>
              <button class="tool-btn">${icon("camera", { size: 13, strokeWidth: 1.5 })}</button>
              <div class="tool-divider"></div>
              <button class="toggle-chip${webOn ? " active" : ""}" id="toggle-web">${icon("globe", { size: 11, strokeWidth: 1.4 })} <span id="toggle-web-label">${webOn ? t("composer.webOn") : t("composer.webOff")}</span></button>
              <button class="toggle-chip${knowledgeOn ? " active" : ""}" id="toggle-knowledge">${icon("database", { size: 11, strokeWidth: 1.4 })} <span id="toggle-knowledge-label">${knowledgeOn ? t("composer.knowledgeOn") : t("composer.knowledgeOff")}</span></button>
            </div>
            <div class="composer-right">
              <div style="position:relative">
                <button class="model-select" id="model-select-btn">${icon("zap", { size: 11, strokeWidth: 0, fill: "var(--accent-1)" })} <span id="model-select-label">${this.model === "gvs-pro" ? t("model.pro") : t("model.fast")}</span> ${icon("chevron-down", { size: 9, strokeWidth: 1.6 })}</button>
                <div class="model-menu" id="model-menu" style="display:none">
                  <button data-model="gvs-pro" class="${this.model === "gvs-pro" ? "selected" : ""}">${t("model.pro")}</button>
                  <button data-model="gvs-fast" class="${this.model === "gvs-fast" ? "selected" : ""}">${t("model.fast")}</button>
                </div>
              </div>
              <button class="send-btn" id="send-btn" disabled>${icon("arrow-right", { size: 14, strokeWidth: 2, color: "#fff" })}</button>
            </div>
          </div>
        </div>
        <div class="composer-footer mono">
          <span>${t("composer.footer")}</span><span>${t("composer.shiftEnter")}</span><span>${t("composer.ctrlEnter")}</span>
        </div>
      </div>
    `;

    this.bindComposerEvents();
    this.updateComposerState();
  },

  bindComposerEvents() {
    const ta = document.getElementById("composer-textarea");
    ta.addEventListener("input", () => {
      this.draft = ta.value;
      ta.style.height = "auto";
      ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
      this.updateComposerState();
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        this.handleSend();
      }
    });

    document.getElementById("send-btn").addEventListener("click", () => this.handleSend());

    const toggleWeb = document.getElementById("toggle-web");
    const toggleKnowledge = document.getElementById("toggle-knowledge");
    if (this.chatId) {
      toggleWeb.addEventListener("click", () => {
        Store.toggleChatFlag(this.chatId, "webSearchEnabled");
        this.renderComposer();
      });
      toggleKnowledge.addEventListener("click", () => {
        Store.toggleChatFlag(this.chatId, "knowledgeEnabled");
        this.renderComposer();
      });
    } else {
      toggleWeb.disabled = true;
      toggleKnowledge.disabled = true;
    }

    const modelBtn = document.getElementById("model-select-btn");
    const modelMenu = document.getElementById("model-menu");
    modelBtn.addEventListener("click", () => {
      modelMenu.style.display = modelMenu.style.display === "none" ? "block" : "none";
    });
    document.addEventListener("click", (e) => {
      if (!modelBtn.contains(e.target) && !modelMenu.contains(e.target)) modelMenu.style.display = "none";
    });
    modelMenu.querySelectorAll("[data-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model = btn.dataset.model;
        modelMenu.style.display = "none";
        document.getElementById("model-select-label").textContent = this.model === "gvs-pro" ? I18n.t("model.pro") : I18n.t("model.fast");
        modelMenu.querySelectorAll("[data-model]").forEach((b) => b.classList.toggle("selected", b.dataset.model === this.model));
      });
    });

    const box = document.getElementById("composer-box");
    const main = document.getElementById("main");
    ["dragover"].forEach((evt) =>
      main.addEventListener(evt, (e) => {
        e.preventDefault();
        box.classList.add("drag-active");
      })
    );
    main.addEventListener("dragleave", (e) => {
      if (e.target === main) box.classList.remove("drag-active");
    });
    main.addEventListener("drop", (e) => {
      e.preventDefault();
      box.classList.remove("drag-active");
      const files = Array.from(e.dataTransfer.files || []);
      if (files.length) Store.addDocuments(files.map((f) => ({ name: f.name, sizeBytes: f.size })));
    });
  },

  updateComposerState() {
    const sendBtn = document.getElementById("send-btn");
    if (sendBtn) sendBtn.disabled = this.draft.trim().length === 0;
    const tokenChip = document.querySelector("#chat-topbar .token-chip");
    if (tokenChip) tokenChip.textContent = I18n.t("chat.tokens", { n: formatTokens(this.tokenCount()) });
  },

  handleSend() {
    const text = this.draft.trim();
    if (!text) return;
    if (!this.chatId) {
      this.chatId = Store.createChat();
      history.replaceState(null, "", `index.html?id=${this.chatId}`);
    }
    Store.sendMessage(this.chatId, text);
    this.draft = "";
    const ta = document.getElementById("composer-textarea");
    ta.value = "";
    ta.style.height = "auto";
    this.renderComposer();
    this.renderTopbar();
    this.renderBody();
    document.getElementById("composer-textarea").focus();
  },
};
