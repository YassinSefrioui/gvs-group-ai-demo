const Charts = {
  // data: [{label, count}]
  barChart(data, opts) {
    opts = opts || {};
    const w = 520;
    const h = 220;
    const padL = 30;
    const padB = 22;
    const padT = 10;
    const padR = 6;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const max = Math.max(1, ...data.map((d) => d.count));
    const niceMax = Math.ceil(max / 4) * 4 || 4;
    const barGap = 4;
    const barW = Math.max(2, plotW / data.length - barGap);
    const color = opts.color || "var(--accent-1)";
    const labelEvery = Math.max(1, Math.ceil(data.length / 6));

    const gridLines = [0, 1, 2, 3, 4]
      .map((i) => {
        const y = padT + (plotH * i) / 4;
        const val = Math.round(niceMax - (niceMax * i) / 4);
        return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--hairline)" stroke-width="1"/>
                <text x="${padL - 8}" y="${y + 3}" text-anchor="end" font-size="9" fill="var(--text-faint)" font-family="IBM Plex Mono, monospace">${val}</text>`;
      })
      .join("");

    const bars = data
      .map((d, i) => {
        const x = padL + i * (plotW / data.length) + barGap / 2;
        const barH = niceMax === 0 ? 0 : (d.count / niceMax) * plotH;
        const y = padT + plotH - barH;
        const showLabel = i % labelEvery === 0 || i === data.length - 1;
        return `
        <rect data-idx="${i}" x="${x}" y="${y}" width="${barW}" height="${Math.max(barH, 0.5)}" rx="2.5" fill="${color}" class="chart-bar" style="cursor:pointer;animation-delay:${Math.min(i, 20) * 18}ms">
          <title>${escapeHtml(d.label)}: ${d.count}</title>
        </rect>
        ${showLabel ? `<text x="${x + barW / 2}" y="${h - 6}" text-anchor="middle" font-size="9" fill="var(--text-faint)" font-family="IBM Plex Mono, monospace">${escapeHtml(d.label)}</text>` : ""}`;
      })
      .join("");

    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="220" style="overflow:visible">${gridLines}${bars}</svg>`;
  },

  // data: [{hour, count}]
  areaChart(data, opts) {
    opts = opts || {};
    const w = 520;
    const h = 220;
    const padL = 26;
    const padB = 20;
    const padT = 10;
    const padR = 6;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const max = Math.max(1, ...data.map((d) => d.count));
    const niceMax = Math.ceil(max / 4) * 4 || 4;
    const color = opts.color || "var(--green)";
    const gradId = "areaGrad" + Math.random().toString(36).slice(2, 8);
    const lineId = "areaLine" + Math.random().toString(36).slice(2, 8);
    const labelEvery = 2;

    const points = data.map((d, i) => {
      const x = padL + (plotW * i) / (data.length - 1 || 1);
      const y = padT + plotH - (niceMax === 0 ? 0 : (d.count / niceMax) * plotH);
      return { x, y, d };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${padT + plotH} L${points[0].x.toFixed(1)},${padT + plotH} Z`;

    const gridLines = [0, 1, 2, 3, 4]
      .map((i) => {
        const y = padT + (plotH * i) / 4;
        const val = Math.round(niceMax - (niceMax * i) / 4);
        return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--hairline)" stroke-width="1"/>
                <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" fill="var(--text-faint)" font-family="IBM Plex Mono, monospace">${val}</text>`;
      })
      .join("");

    const xLabels = points
      .map((p, i) => (i % labelEvery === 0 ? `<text x="${p.x}" y="${h - 4}" text-anchor="middle" font-size="8.5" fill="var(--text-faint)" font-family="IBM Plex Mono, monospace">${escapeHtml(p.d.hour)}</text>` : ""))
      .join("");

    const dots = points
      .map((p, i) => `<circle data-idx="${i}" cx="${p.x}" cy="${p.y}" r="8" fill="transparent" class="chart-dot" style="cursor:pointer"><title>${escapeHtml(p.d.hour)}: ${p.d.count}</title></circle>`)
      .join("");

    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="220" style="overflow:visible">
      <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" style="stop-color:${color};stop-opacity:.35"/>
        <stop offset="100%" style="stop-color:${color};stop-opacity:0"/>
      </linearGradient></defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#${gradId})" stroke="none" class="chart-area-fill"/>
      <path id="${lineId}" d="${linePath}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" class="chart-area-line"/>
      ${xLabels}
      ${dots}
    </svg>`;
  },

  // Call after inserting chart HTML into the DOM to play the line "drawing in" effect.
  playLineDraw(root) {
    root.querySelectorAll(".chart-area-line").forEach((line) => {
      const len = line.getTotalLength();
      line.style.transition = "none";
      line.style.strokeDasharray = `${len}`;
      line.style.strokeDashoffset = `${len}`;
      line.getBoundingClientRect();
      line.style.transition = "";
      requestAnimationFrame(() => {
        line.style.strokeDashoffset = "0";
      });
    });
  },
};
