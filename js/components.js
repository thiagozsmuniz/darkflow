/* ============================================================
   DARFLOW — Componentes Reutilizáveis
   Charts SVG, formatadores, UI helpers
   ============================================================ */

window.DFComponents = (function () {

  /* ── Formatadores ─────────────────────────────────────── */
  function fmt(n) {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
    return Math.round(n).toLocaleString('pt-BR');
  }

  function fmtCurrency(n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtChange(n, suffix = '%') {
    const sign = n >= 0 ? '+' : '';
    const cls  = n >= 0 ? 'change-up' : 'change-down';
    const icon = n >= 0
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>`;
    return `<span class="${cls}">${icon}${sign}${n}${suffix}</span>`;
  }

  /* ── Sparkline (mini gráfico nos stat cards) ──────────── */
  function sparkline(data, width = 80, height = 32) {
    if (!data || data.length < 2) return '';
    const id  = 'sp' + Math.random().toString(36).slice(2, 7);
    const pad = 3;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const w = width - pad * 2;
    const h = height - pad * 2;

    const pts = data.map((v, i) => ({
      x: pad + (i / (data.length - 1)) * w,
      y: pad + (1 - (v - min) / range) * h,
    }));

    // Bezier suave
    let line = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const cpx = (pts[i - 1].x + pts[i].x) / 2;
      line += ` C ${cpx} ${pts[i-1].y} ${cpx} ${pts[i].y} ${pts[i].x} ${pts[i].y}`;
    }

    const bottom = height - pad + 2;
    const area = `${line} L ${pts[pts.length-1].x} ${bottom} L ${pts[0].x} ${bottom} Z`;

    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
        <defs>
          <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4ade80" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#facc15" stop-opacity="0.0"/>
          </linearGradient>
          <linearGradient id="${id}l" x1="0" y1="0" x2="${width}" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#4ade80"/>
            <stop offset="100%" stop-color="#facc15"/>
          </linearGradient>
        </defs>
        <path d="${area}" fill="url(#${id}g)"/>
        <path d="${line}" stroke="url(#${id}l)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>`;
  }

  /* ── Area Chart (gráfico principal do dashboard) ─────── */
  function areaChart(datasets, xLabels, options = {}) {
    const W   = options.width  || 700;
    const H   = options.height || 220;
    const pad = { top: 16, right: 24, bottom: 36, left: 54 };
    const iW  = W - pad.left - pad.right;
    const iH  = H - pad.top  - pad.bottom;
    const id  = 'ac' + Math.random().toString(36).slice(2, 7);

    const rendered = datasets.map((ds, di) => {
      const vals = ds.values;
      const max  = Math.max(...vals) * 1.12;
      const pts  = vals.map((v, i) => ({
        x: pad.left + (i / (vals.length - 1)) * iW,
        y: pad.top  + (1 - v / max) * iH,
      }));

      let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const cpx = ((pts[i-1].x + pts[i].x) / 2).toFixed(1);
        line += ` C ${cpx} ${pts[i-1].y.toFixed(1)} ${cpx} ${pts[i].y.toFixed(1)} ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      }

      const base  = (pad.top + iH).toFixed(1);
      const area  = `${line} L ${pts[pts.length-1].x.toFixed(1)} ${base} L ${pts[0].x.toFixed(1)} ${base} Z`;
      const last  = pts[pts.length - 1];

      return { line, area, pts, last, color: ds.color, label: ds.label, id: `${id}d${di}` };
    });

    // X-labels: mostrar ~6 evenly
    const step  = Math.ceil(xLabels.length / 6);
    const xShow = xLabels.map((l, i) => ({ l, i })).filter(({ i }) => i % step === 0 || i === xLabels.length - 1);

    // Y-axis: 4 linhas de grade
    const yTicks = [0.25, 0.5, 0.75, 1.0];

    return `
      <svg width="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" id="${id}" fill="none">
        <defs>
          ${rendered.map(r => `
            <linearGradient id="${r.id}a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stop-color="${r.color}" stop-opacity="0.20"/>
              <stop offset="100%" stop-color="${r.color}" stop-opacity="0.01"/>
            </linearGradient>
          `).join('')}
        </defs>

        <!-- Grade horizontal -->
        ${yTicks.map(t => {
          const y = (pad.top + iH * (1 - t)).toFixed(1);
          return `<line x1="${pad.left}" y1="${y}" x2="${pad.left + iW}" y2="${y}" stroke="rgba(74,222,128,0.07)" stroke-width="1" stroke-dasharray="4,4"/>`;
        }).join('')}

        <!-- Linha do eixo X -->
        <line x1="${pad.left}" y1="${pad.top + iH}" x2="${pad.left + iW}" y2="${pad.top + iH}" stroke="rgba(74,222,128,0.12)" stroke-width="1"/>

        <!-- Áreas -->
        ${rendered.map(r => `<path d="${r.area}" fill="url(#${r.id}a)"/>`).join('')}

        <!-- Linhas -->
        ${rendered.map(r => `<path d="${r.line}" stroke="${r.color}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}

        <!-- Dots finais -->
        ${rendered.map(r => `
          <circle cx="${r.last.x.toFixed(1)}" cy="${r.last.y.toFixed(1)}" r="4" fill="${r.color}" stroke="#0d1a0d" stroke-width="2"/>
        `).join('')}

        <!-- Labels X -->
        ${xShow.map(({ l, i }) => {
          const x = (pad.left + (i / (xLabels.length - 1)) * iW).toFixed(1);
          return `<text x="${x}" y="${pad.top + iH + 22}" text-anchor="middle" font-size="10" fill="rgba(134,239,172,0.45)" font-family="Syne,sans-serif">${l}</text>`;
        }).join('')}
      </svg>`;
  }

  /* ── Stat Card ────────────────────────────────────────── */
  function statCard({ id, icon, label, value, rawValue, change, sparkData, prefix = '', suffix = '', color = '#4ade80' }) {
    return `
      <div class="stat-card card-grad">
        <div class="stat-card-top">
          <div class="stat-icon" style="background:${color}18;border-color:${color}30">
            ${icon}
          </div>
          <div class="stat-change">${fmtChange(change)}</div>
        </div>
        <div class="stat-body">
          <div class="stat-value" data-target="${rawValue}" data-prefix="${prefix}" data-suffix="${suffix}" id="sv-${id}">
            ${prefix}0${suffix}
          </div>
          <div class="stat-label">${label}</div>
        </div>
        <div class="stat-spark">
          ${sparkline(sparkData)}
        </div>
      </div>`;
  }

  /* ── Animação de contador ─────────────────────────────── */
  function animateCounters() {
    document.querySelectorAll('[data-target]').forEach(el => {
      const target  = parseFloat(el.dataset.target);
      const prefix  = el.dataset.prefix  || '';
      const suffix  = el.dataset.suffix  || '';
      const isFloat = target % 1 !== 0;
      const duration = 1400;
      const start    = performance.now();

      function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const val = target * easeOutQuart(progress);

        if (isFloat) {
          el.textContent = prefix + val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + suffix;
        } else if (target >= 1000) {
          el.textContent = prefix + fmt(val) + suffix;
        } else {
          el.textContent = prefix + Math.round(val).toLocaleString('pt-BR') + suffix;
        }

        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ── Status Badge ─────────────────────────────────────── */
  function statusBadge(status) {
    const map = {
      published:  { cls: 'badge-green',  label: 'Publicado'    },
      processing: { cls: 'badge-yellow', label: 'Processando'  },
      scheduled:  { cls: 'badge-blue',   label: 'Agendado'     },
      pending:    { cls: 'badge-yellow', label: 'Pendente'     },
      error:      { cls: 'badge-red',    label: 'Erro'         },
      active:     { cls: 'badge-green',  label: 'Ativo'        },
    };
    const s = map[status] || { cls: 'badge-blue', label: status };
    return `<span class="badge ${s.cls}">${s.label}</span>`;
  }

  return { fmt, fmtCurrency, fmtChange, sparkline, areaChart, statCard, animateCounters, statusBadge };
})();
