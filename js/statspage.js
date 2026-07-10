const StatsPage = {
  _prev: {},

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
    document.getElementById("btn-stats-back").addEventListener("click", () => {
      if (document.referrer && document.referrer.includes(location.host)) history.back();
      else location.href = "index.html";
    });
    this.animateValues();
    Charts.playLineDraw(el);
  },

  html() {
    const t = I18n.t;
    const chats = Store.state.chats;
    const totals = computeTotals(chats);
    const perDay = computeConversationsPerDay(chats);
    const hourly = computeHourlyActivity(chats);
    this._totals = totals;

    return `
      <div style="display:flex;align-items:center;margin-bottom:32px">
        <button class="btn btn-secondary" id="btn-stats-back">${icon("arrow-left", { size: 13, strokeWidth: 1.8 })} ${t("nav.back")}</button>
        <h1 style="flex:1;text-align:center;font-size:20px;font-weight:700;color:var(--text-primary)">${t("stats.title")}</h1>
        <div style="width:84px"></div>
      </div>

      <div class="stat-grid-3">
        <div class="stat-card animate-rise-in"><div class="stat-card-value" id="stat-conversations">0</div><div class="stat-card-label">${t("stats.conversations")}</div></div>
        <div class="stat-card animate-rise-in" style="animation-delay:40ms"><div class="stat-card-value" id="stat-messagesSent">0</div><div class="stat-card-label">${t("stats.messagesSent")}</div></div>
        <div class="stat-card animate-rise-in" style="animation-delay:80ms"><div class="stat-card-value" id="stat-aiResponses">0</div><div class="stat-card-label">${t("stats.aiResponses")}</div></div>
      </div>

      <div class="stat-grid-4">
        <div class="stat-card accent-bar animate-rise-in" style="--bar-color:var(--accent-1);animation-delay:120ms"><div class="stat-card-value" id="stat-tokensThisMonth">0</div><div class="stat-card-label">${t("stats.tokensThisMonth")}</div></div>
        <div class="stat-card accent-bar animate-rise-in" style="--bar-color:var(--green);animation-delay:160ms"><div class="stat-card-value" id="stat-cost">$0.00</div><div class="stat-card-label">${t("stats.estimatedCost")}</div></div>
        <div class="stat-card animate-rise-in" style="animation-delay:200ms"><div class="stat-card-value" id="stat-inputTokens">0</div><div class="stat-card-label">${t("stats.inputTokens")}</div></div>
        <div class="stat-card animate-rise-in" style="animation-delay:240ms"><div class="stat-card-value" id="stat-outputTokens">0</div><div class="stat-card-label">${t("stats.outputTokens")}</div></div>
      </div>

      <div class="chart-grid">
        <div class="chart-card animate-fade-in" style="animation-delay:280ms">
          <div class="chart-title">${icon("calendar", { size: 13, strokeWidth: 1.6 })} ${t("stats.conversationsPerDay")}</div>
          ${Charts.barChart(perDay)}
        </div>
        <div class="chart-card animate-fade-in" style="animation-delay:320ms">
          <div class="chart-title">${icon("clock", { size: 13, strokeWidth: 1.6 })} ${t("stats.hourlyActivity")}</div>
          ${Charts.areaChart(hourly)}
        </div>
      </div>
    `;
  },

  animateValues() {
    const t = this._totals;
    const prev = this._prev;
    const run = (key, target, elId, format) => {
      const el = document.getElementById(elId);
      if (!el) return;
      animateCount(el, target, { from: prev[key] ?? 0, format });
      prev[key] = target;
    };
    run("conversations", t.conversations, "stat-conversations");
    run("messagesSent", t.messagesSent, "stat-messagesSent");
    run("aiResponses", t.aiResponses, "stat-aiResponses");
    run("tokensThisMonth", t.tokensThisMonth, "stat-tokensThisMonth", formatTokens);
    run("inputTokens", t.inputTokens, "stat-inputTokens", formatTokens);
    run("outputTokens", t.outputTokens, "stat-outputTokens", formatTokens);
    run("cost", t.cost, "stat-cost", formatCost);
  },
};
