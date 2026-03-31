/* ============================================================
   DARFLOW — View: Dashboard
   ============================================================ */

(function () {
  const { fmt, fmtCurrency, areaChart, statCard, animateCounters, statusBadge } = window.DFComponents;
  const { analytics, videos, channels, PHASES } = window.DFData;
  const { summary, daily } = analytics;

  /* ── Ícones SVG para stat cards ─────────────────────── */
  const ICONS = {
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    channel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42C1 8.14 1 12 1 12s0 3.86.46 5.58a2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96C23 15.86 23 12 23 12s0-3.86-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>`,
    revenue: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    views: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  };

  /* ── Sparkline data (últimos 14 dias) ───────────────── */
  const spark14views   = daily.slice(-14).map(d => d.views);
  const spark14revenue = daily.slice(-14).map(d => d.revenue);
  const spark14videos  = daily.slice(-14).map(d => d.videosCreated);

  /* ── Render ─────────────────────────────────────────── */
  function render() {
    const hour   = new Date().getHours();
    const greet  = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
    const xLabels = daily.map(d => d.dateLabel);

    return `
<div class="dash-view view-enter">

  <!-- Cabeçalho ─────────────────────────────────────── -->
  <div class="dash-header">
    <div class="dash-greeting">
      <h2 class="dash-greeting-title">${greet}, <span class="grad-text">Thiago</span> 👋</h2>
      <p class="dash-greeting-sub">Aqui está o resumo da sua operação hoje, <strong>${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</strong></p>
    </div>
    <button class="btn btn-primary" onclick="window.Router.navigate('create')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Criar Vídeo
    </button>
  </div>

  <!-- Stats Grid ─────────────────────────────────────── -->
  <div class="stats-grid">
    ${statCard({
      id: 'videos', icon: ICONS.video, label: 'Vídeos Hoje',
      value: fmt(summary.todayVideos), rawValue: summary.todayVideos,
      change: summary.videosChange, sparkData: spark14videos, color: '#4ade80',
    })}
    ${statCard({
      id: 'channels', icon: ICONS.channel, label: 'Canais Ativos',
      value: summary.activeChannels, rawValue: summary.activeChannels,
      change: 0, sparkData: [2,2,2,3,3,3,3,3,3,3,3,3,3,3], color: '#a3e635',
    })}
    ${statCard({
      id: 'revenue', icon: ICONS.revenue, label: 'Receita do Mês',
      value: fmtCurrency(summary.monthRevenue), rawValue: summary.monthRevenue,
      change: summary.revenueChange, sparkData: spark14revenue,
      prefix: 'R$ ', color: '#facc15',
    })}
    ${statCard({
      id: 'views', icon: ICONS.views, label: 'Views Hoje',
      value: fmt(summary.todayViews), rawValue: summary.todayViews,
      change: summary.viewsChange, sparkData: spark14views, color: '#4ade80',
    })}
  </div>

  <!-- Linha do meio: Gráfico + Fila ───────────────────── -->
  <div class="dash-mid">

    <!-- Gráfico de Views × Receita -->
    <div class="chart-card card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Views × Receita</h3>
          <p class="chart-sub">Últimos 30 dias</p>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#4ade80"></span>Views</span>
          <span class="legend-item"><span class="legend-dot" style="background:#facc15"></span>Receita (R$)</span>
        </div>
      </div>
      <div class="chart-wrap">
        ${areaChart(
          [
            { label: 'Views',   values: daily.map(d => d.views),   color: '#4ade80' },
            { label: 'Receita', values: daily.map(d => d.revenue * 100), color: '#facc15' },
          ],
          xLabels,
          { width: 680, height: 210 }
        )}
      </div>
    </div>

    <!-- Fila de processamento -->
    <div class="queue-card card">
      <div class="queue-header">
        <h3 class="chart-title">Fila Ativa</h3>
        <span class="live-badge">
          <span class="live-dot"></span>LIVE
        </span>
      </div>
      <div class="queue-list" id="dash-queue">
        ${videos.queue.map(item => renderQueueItem(item)).join('')}
      </div>
      <div class="queue-footer">
        <span class="queue-footer-text">${videos.queue.length} vídeo(s) em processamento</span>
        <button class="btn btn-ghost" style="font-size:11px;padding:5px 10px" onclick="window.Router.navigate('queue')">
          Ver Fila
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>

  </div>

  <!-- Vídeos Recentes ──────────────────────────────────── -->
  <div class="recent-card card">
    <div class="recent-header">
      <h3 class="chart-title">Vídeos Recentes</h3>
      <button class="btn btn-ghost" style="font-size:11px;padding:5px 10px" onclick="window.Router.navigate('queue')">
        Ver Todos
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
    <div class="table-wrap">
      <table class="df-table">
        <thead>
          <tr>
            <th>Título</th>
            <th>Canal</th>
            <th>Status</th>
            <th class="align-right">Views</th>
            <th class="align-right">Receita</th>
            <th class="align-right">Data</th>
          </tr>
        </thead>
        <tbody>
          ${videos.recent.map(v => `
            <tr class="table-row">
              <td class="video-title-cell">
                <div class="video-thumb" style="background:${channelColor(v.channel)}22;border-color:${channelColor(v.channel)}40">
                  <svg viewBox="0 0 24 24" fill="${channelColor(v.channel)}" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>
                </div>
                <span class="video-title-text" title="${v.title}">${v.title}</span>
              </td>
              <td class="text-muted" style="font-size:12px;white-space:nowrap">${v.channel}</td>
              <td>${statusBadge(v.status)}</td>
              <td class="align-right mono">${v.views > 0 ? fmt(v.views) : '—'}</td>
              <td class="align-right mono ${v.revenue > 0 ? 'text-green' : 'text-muted'}">${v.revenue > 0 ? 'R$ ' + v.revenue.toFixed(2) : '—'}</td>
              <td class="align-right text-muted" style="font-size:12px">${v.date}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>

</div>

<style>
/* ── Dashboard Layout ──────────────────────────────── */
.dash-view { display: flex; flex-direction: column; gap: 22px; }

.dash-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: var(--grad-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.dash-greeting-title { font-family: var(--font-display); font-size: 18px; font-weight: 700; letter-spacing: 0.04em; }
.dash-greeting-sub { font-size: 13px; color: var(--text-muted); margin-top: 4px; }
.dash-greeting-sub strong { color: var(--text-sec); font-weight: 600; }

/* ── Stats Grid ─────────────────────────────────────── */
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }

.stat-card {
  padding: 18px;
  border-radius: var(--radius);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color var(--trans), transform var(--trans);
  cursor: default;
}
.stat-card:hover { border-color: var(--border-md); transform: translateY(-2px); }

.stat-card-top { display: flex; align-items: flex-start; justify-content: space-between; }

.stat-icon {
  width: 38px; height: 38px;
  border-radius: 10px;
  border: 1px solid;
  display: flex; align-items: center; justify-content: center;
}
.stat-icon svg { width: 17px; height: 17px; color: var(--green); }

.stat-change { display: flex; align-items: center; }
.change-up   { display: flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 700; color: var(--green); font-family: var(--font-display); }
.change-down { display: flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 700; color: var(--error); font-family: var(--font-display); }
.change-up svg, .change-down svg { width: 12px; height: 12px; }

.stat-body { flex: 1; }
.stat-value { font-family: var(--font-display); font-size: 22px; font-weight: 900; letter-spacing: 0.02em; color: var(--text); }
.stat-label { font-size: 11px; color: var(--text-muted); margin-top: 3px; letter-spacing: 0.04em; text-transform: uppercase; }

.stat-spark { display: flex; justify-content: flex-end; opacity: 0.8; }

/* ── Mid row ────────────────────────────────────────── */
.dash-mid { display: grid; grid-template-columns: 1fr 320px; gap: 16px; }

.chart-card, .queue-card, .recent-card { border-radius: var(--radius); }

.chart-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  margin-bottom: 16px;
}
.chart-title { font-family: var(--font-display); font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: var(--text); }
.chart-sub   { font-size: 11px; color: var(--text-muted); margin-top: 3px; }

.chart-legend { display: flex; gap: 14px; align-items: center; }
.legend-item  { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-muted); }
.legend-dot   { width: 8px; height: 8px; border-radius: 50%; }

.chart-wrap { overflow: hidden; margin: 0 -4px; }

/* ── Queue card ─────────────────────────────────────── */
.queue-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}
.live-badge {
  display: flex; align-items: center; gap: 5px;
  font-family: var(--font-display); font-size: 9px; font-weight: 700;
  color: var(--green); letter-spacing: 0.1em;
  padding: 3px 8px; border: 1px solid rgba(74,222,128,0.3);
  border-radius: 99px; background: rgba(74,222,128,0.08);
}
.live-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--green);
  animation: pulse-glow 1.4s ease-in-out infinite;
  box-shadow: 0 0 6px rgba(74,222,128,0.8);
}

.queue-list { display: flex; flex-direction: column; gap: 10px; flex: 1; }

.queue-item {
  background: var(--surface-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  transition: border-color var(--trans);
}
.queue-item:hover { border-color: var(--border-md); }

.queue-item-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.queue-item-title { font-size: 12px; font-weight: 600; color: var(--text); line-height: 1.4; flex: 1; }
.queue-item-channel { font-size: 10px; color: var(--text-muted); margin-top: 1px; }
.queue-phase-badge {
  font-family: var(--font-display); font-size: 9px; font-weight: 700;
  letter-spacing: 0.08em; padding: 2px 7px;
  background: rgba(250,204,21,0.12); color: var(--yellow);
  border: 1px solid rgba(250,204,21,0.25); border-radius: 99px;
  white-space: nowrap;
}

.queue-progress { display: flex; align-items: center; gap: 8px; }
.progress-track {
  flex: 1; height: 4px; background: var(--surface-4);
  border-radius: 99px; overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--grad-h);
  border-radius: 99px;
  transition: width 1s var(--ease);
}
.progress-pct {
  font-family: var(--font-display); font-size: 10px;
  color: var(--text-muted); white-space: nowrap;
}

.queue-footer {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);
}
.queue-footer-text { font-size: 11px; color: var(--text-muted); }

/* ── Recent Videos ──────────────────────────────────── */
.recent-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}

.table-wrap { overflow-x: auto; }

.df-table { width: 100%; border-collapse: collapse; }
.df-table th {
  font-family: var(--font-display); font-size: 10px; font-weight: 700;
  letter-spacing: 0.1em; color: var(--text-muted);
  text-align: left; padding: 0 12px 10px; border-bottom: 1px solid var(--border);
  white-space: nowrap; text-transform: uppercase;
}
.df-table td { padding: 12px; border-bottom: 1px solid var(--border); vertical-align: middle; }
.table-row { transition: background var(--trans); cursor: default; }
.table-row:hover td { background: rgba(74,222,128,0.04); }
.table-row:last-child td { border-bottom: none; }

.video-title-cell { display: flex; align-items: center; gap: 10px; max-width: 320px; }
.video-thumb {
  width: 32px; height: 22px; border-radius: 5px; border: 1px solid;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.video-thumb svg { width: 12px; height: 12px; }
.video-title-text { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px; }

.align-right { text-align: right; }
.mono  { font-family: var(--font-display); font-size: 12px; }
.text-green { color: var(--green); }
.text-muted { color: var(--text-muted); }
</style>`;
  }

  /* ── Helper: cor do canal ────────────────────────────── */
  function channelColor(name) {
    if (name.includes('Tech'))     return '#4ade80';
    if (name.includes('Finanças')) return '#facc15';
    return '#a3e635';
  }

  /* ── Render item da fila ─────────────────────────────── */
  function renderQueueItem(item) {
    return `
      <div class="queue-item" id="qi-${item.id}">
        <div class="queue-item-top">
          <div>
            <div class="queue-item-title">${item.title}</div>
            <div class="queue-item-channel">${item.channel}</div>
          </div>
          <span class="queue-phase-badge">${PHASES[item.phase]}</span>
        </div>
        <div class="queue-progress">
          <div class="progress-track">
            <div class="progress-fill" style="width:${item.progress}%"></div>
          </div>
          <span class="progress-pct" id="qp-${item.id}">${item.progress}%</span>
        </div>
      </div>`;
  }

  /* ── Init: animações e atualizações ─────────────────── */
  function init() {
    // Animar contadores
    requestAnimationFrame(() => animateCounters());

    // Atualizar badge da fila na sidebar
    window.updateQueueBadge?.(window.DFData.videos.queue.length);

    // Simular progresso da fila (incrementar a cada 3s)
    const queueSim = setInterval(() => {
      if (!document.getElementById('dash-queue')) { clearInterval(queueSim); return; }
      window.DFData.videos.queue.forEach(item => {
        item.progress = Math.min(100, item.progress + Math.round(Math.random() * 4 + 1));
        const fill = document.querySelector(`#qi-${item.id} .progress-fill`);
        const pct  = document.getElementById(`qp-${item.id}`);
        if (fill) fill.style.width = item.progress + '%';
        if (pct)  pct.textContent  = item.progress + '%';

        // Avança fase se chegou a 100
        if (item.progress >= 100 && item.phase < PHASES.length - 2) {
          item.phase++;
          item.progress = 0;
          const badge = document.querySelector(`#qi-${item.id} .queue-phase-badge`);
          if (badge) badge.textContent = PHASES[item.phase];
        }
      });
    }, 3000);
  }

  /* ── Registro da view ────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views['dashboard'] = { render, init };
})();
