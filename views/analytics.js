/* ============================================================
   DARFLOW — View: Analytics
   ============================================================ */

(function () {

  const { fmt, fmtCurrency } = window.DFComponents;

  /* ── Estado ──────────────────────────────────────────── */
  let state = {
    channel:    'all',   // 'all' | Number (id do canal)
    period:     '30d',   // '7d' | '30d' | '90d' | 'custom'
    customFrom: '',
    customTo:   '',
  };

  /* ── Helpers ─────────────────────────────────────────── */
  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#x27;');
  }

  function _getFilteredDays() {
    const daily = window.DFData.analytics.daily;
    if (state.period === '7d')  return daily.slice(-7);
    if (state.period === '30d') return daily.slice(-30);
    if (state.period === '90d') return daily.slice(-90);
    if (state.period === 'custom' && state.customFrom && state.customTo) {
      return daily.filter(d => d.date >= state.customFrom && d.date <= state.customTo);
    }
    return daily.slice(-30);
  }

  function _getPeriodDelta() {
    const daily = window.DFData.analytics.daily;
    const current = _getFilteredDays();
    const n = current.length;
    if (!n) return null;
    const startIdx = daily.findIndex(d => d.date === current[0].date);
    if (startIdx < n) return null;
    return daily.slice(startIdx - n, startIdx);
  }

  function _pct(current, previous) {
    if (previous == null || previous === 0) return null;
    return +(((current - previous) / previous) * 100).toFixed(1);
  }

  function _computePoints(values) {
    if (!values.length) return '0,30 200,30';
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max === min ? 1 : max - min;
    const n = values.length;
    return values.map((v, i) => {
      const x = n === 1 ? 100 : (i / (n - 1)) * 200;
      const norm = (v - min) / range;
      const y = 5 + (1 - norm) * 50;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }

  /* ── CSS ─────────────────────────────────────────────── */
  function getStyles() {
    return `<style id="an-styles">
.an-view { padding: 32px; max-width: 960px; margin: 0 auto; }

/* ── Header ──────────────────────────────────────────── */
.an-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 24px; flex-wrap: wrap; gap: 12px;
}
.an-title { font-size: 22px; font-weight: 700; color: #f1f5f9; margin: 0; }
.an-controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.an-select {
  background: #111; border: 1px solid #2d3748; color: #e2e8f0;
  padding: 7px 12px; border-radius: 7px; font-size: 13px;
  outline: none; cursor: pointer;
}
.an-select:focus { border-color: var(--accent, #4ade80); }
.an-pills {
  display: flex; background: #111; border: 1px solid #1e293b;
  border-radius: 7px; overflow: hidden;
}
.an-pill {
  background: none; border: none; color: #475569;
  padding: 6px 12px; font-size: 12px; cursor: pointer;
  transition: background .1s, color .1s;
}
.an-pill:hover { color: #94a3b8; background: #1e293b; }
.an-pill--active {
  background: var(--accent-bg, #4ade8020);
  color: var(--accent, #4ade80);
  font-weight: 600;
}

/* ── Custom date row ─────────────────────────────────── */
.an-date-row {
  display: none; align-items: center; gap: 8px;
  margin-bottom: 16px; flex-wrap: wrap;
}
.an-date-row--visible { display: flex; }
.an-date-input {
  background: #111; border: 1px solid #2d3748; color: #e2e8f0;
  padding: 6px 10px; border-radius: 6px; font-size: 12px; outline: none;
}
.an-date-input:focus { border-color: var(--accent, #4ade80); }
.an-btn-apply {
  background: var(--accent-bg, #4ade8020);
  border: 1px solid var(--accent, #4ade80);
  color: var(--accent, #4ade80);
  padding: 6px 14px; border-radius: 6px; font-size: 12px;
  font-weight: 600; cursor: pointer;
}
.an-btn-apply:hover { opacity: .8; }
.an-btn-close-date {
  background: none; border: none; color: #475569; cursor: pointer;
  font-size: 16px; padding: 0 4px;
}
.an-date-label { font-size: 12px; color: #475569; }

/* ── KPI grid ────────────────────────────────────────── */
.an-kpi-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 12px; margin-bottom: 16px;
}
.an-kpi {
  background: #111; border: 1px solid #1e293b;
  border-radius: 10px; padding: 16px;
}
.an-kpi-label {
  font-size: 10px; font-weight: 600; color: #475569;
  letter-spacing: .06em; margin-bottom: 8px;
}
.an-kpi-value { font-size: 22px; font-weight: 700; color: #f1f5f9; }
.an-kpi-delta { font-size: 11px; margin-top: 4px; }
.an-kpi-delta--up   { color: #4ade80; }
.an-kpi-delta--down { color: #f87171; }
.an-kpi-delta--none { color: #475569; }

/* ── Sections ────────────────────────────────────────── */
.an-section {
  background: #111; border: 1px solid #1e293b;
  border-radius: 12px; padding: 18px 20px; margin-bottom: 16px;
  transition: border-color .15s;
}
.an-section-title {
  font-size: 10px; font-weight: 600; color: #475569;
  letter-spacing: .06em; margin-bottom: 14px;
}

/* ── Charts ──────────────────────────────────────────── */
.an-charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.an-chart { background: #0a0f1a; border-radius: 7px; padding: 10px 12px; }
.an-chart-label { font-size: 10px; color: #475569; margin-bottom: 6px; }
.an-chart svg { display: block; width: 100%; }

/* ── Bottom row ──────────────────────────────────────── */
.an-bottom-row { display: grid; grid-template-columns: 1fr 1.4fr; gap: 16px; }
.an-bottom-row .an-section { margin-bottom: 0; }

/* ── Channels ────────────────────────────────────────── */
.an-channel-row { margin-bottom: 14px; }
.an-channel-row:last-child { margin-bottom: 0; }
.an-channel-info {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 5px;
}
.an-channel-name-wrap { display: flex; align-items: center; gap: 7px; }
.an-avatar {
  width: 20px; height: 20px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 8px; font-weight: 700; flex-shrink: 0;
}
.an-channel-name { font-size: 12px; color: #e2e8f0; font-weight: 500; }
.an-channel-revenue { font-size: 11px; font-weight: 600; }
.an-bar-bg { height: 5px; background: #1e293b; border-radius: 3px; overflow: hidden; }
.an-bar-fill { height: 5px; border-radius: 3px; transition: width .3s; }

/* ── Videos ──────────────────────────────────────────── */
.an-videos-header {
  display: grid; grid-template-columns: 1fr 60px 70px; gap: 6px;
  padding: 0 0 6px; border-bottom: 1px solid #1e293b; margin-bottom: 2px;
  font-size: 9px; font-weight: 600; color: #334155; letter-spacing: .05em;
}
.an-video-row {
  display: grid; grid-template-columns: 1fr 60px 70px; gap: 6px;
  padding: 7px 0; border-bottom: 1px solid #0f172a; align-items: center;
}
.an-video-row:last-child { border-bottom: none; }
.an-video-title { font-size: 12px; color: #94a3b8; }
.an-video-stat  { font-size: 11px; color: #475569; text-align: right; }
.an-video-revenue { font-size: 11px; color: #4ade80; text-align: right; }
.an-videos-empty {
  font-size: 13px; color: #475569; text-align: center; padding: 24px 0;
}
</style>`;
  }

  /* ── Render ──────────────────────────────────────────── */
  function render() {
    const existing = document.getElementById('an-styles');
    if (existing) existing.remove();
    document.head.insertAdjacentHTML('beforeend', getStyles());

    const channelOptions = (window.DFData?.channels || []).map(c =>
      `<option value="${escHtml(String(c.id))}">${escHtml(c.name)}</option>`
    ).join('');

    return `
<div class="an-view" id="an-view">
  <div class="an-header">
    <h1 class="an-title">Analytics</h1>
    <div class="an-controls">
      <select class="an-select" id="an-sel-channel">
        <option value="all">Todos os canais</option>
        ${channelOptions}
      </select>
      <div class="an-pills">
        <button class="an-pill" data-period="7d">7d</button>
        <button class="an-pill an-pill--active" data-period="30d">30d</button>
        <button class="an-pill" data-period="90d">90d</button>
        <button class="an-pill" data-period="custom" id="an-pill-date">📅</button>
      </div>
    </div>
  </div>

  <div class="an-date-row" id="an-date-row">
    <span class="an-date-label">De</span>
    <input type="date" class="an-date-input" id="an-date-from">
    <span class="an-date-label">até</span>
    <input type="date" class="an-date-input" id="an-date-to">
    <button class="an-btn-apply" id="an-btn-apply-date">Aplicar</button>
    <button class="an-btn-close-date" id="an-btn-close-date">✕</button>
  </div>

  <div class="an-kpi-grid" id="an-kpis"></div>

  <div class="an-section">
    <div class="an-section-title">EVOLUÇÃO NO PERÍODO</div>
    <div class="an-charts-grid" id="an-charts"></div>
  </div>

  <div class="an-bottom-row">
    <div class="an-section" id="an-channels-section">
      <div class="an-section-title">CANAIS</div>
      <div id="an-channels"></div>
    </div>
    <div class="an-section">
      <div class="an-section-title">VÍDEOS PUBLICADOS</div>
      <div id="an-videos"></div>
    </div>
  </div>
</div>`;
  }

  /* ── Init ────────────────────────────────────────────── */
  function init() {
    state.channel    = 'all';
    state.period     = '30d';
    state.customFrom = '';
    state.customTo   = '';
    _renderKPIs();
    _renderCharts();
    _renderChannels();
    _renderVideos();
    _bindEvents();
  }

  /* ── KPIs ────────────────────────────────────────────── */
  function _renderKPIs() {
    const el = document.getElementById('an-kpis');
    if (!el) return;

    const days    = _getFilteredDays();
    const prev    = _getPeriodDelta();

    const views   = days.reduce((s, d) => s + d.views, 0);
    const revenue = +days.reduce((s, d) => s + d.revenue, 0).toFixed(2);
    const rpm     = views ? +(revenue / (views / 1000)).toFixed(2) : 0;
    const subs    = days.reduce((s, d) => s + d.subsGain, 0);

    const pViews   = prev ? prev.reduce((s, d) => s + d.views, 0) : null;
    const pRev     = prev ? +prev.reduce((s, d) => s + d.revenue, 0).toFixed(2) : null;
    const pRpm     = (prev && pViews) ? +(pRev / (pViews / 1000)).toFixed(2) : null;
    const pSubs    = prev ? prev.reduce((s, d) => s + d.subsGain, 0) : null;

    const cards = [
      { label: 'VIEWS',       value: fmt(views),           pct: _pct(views, pViews) },
      { label: 'RECEITA',     value: fmtCurrency(revenue), pct: _pct(revenue, pRev) },
      { label: 'RPM MÉDIO',   value: fmtCurrency(rpm),     pct: _pct(rpm, pRpm) },
      { label: 'INSCRITOS +', value: fmt(subs),            pct: _pct(subs, pSubs) },
    ];

    el.innerHTML = cards.map(c => {
      let deltaHtml;
      if (c.pct !== null) {
        const cls = c.pct >= 0 ? 'an-kpi-delta--up' : 'an-kpi-delta--down';
        const arrow = c.pct >= 0 ? '↑' : '↓';
        deltaHtml = `<div class="an-kpi-delta ${cls}">${arrow} ${Math.abs(c.pct)}%</div>`;
      } else {
        deltaHtml = `<div class="an-kpi-delta an-kpi-delta--none">sem comparativo</div>`;
      }
      return `
<div class="an-kpi">
  <div class="an-kpi-label">${escHtml(c.label)}</div>
  <div class="an-kpi-value">${escHtml(c.value)}</div>
  ${deltaHtml}
</div>`;
    }).join('');
  }

  /* ── Charts ──────────────────────────────────────────── */
  function _renderCharts() {
    const el = document.getElementById('an-charts');
    if (!el) return;

    const days = _getFilteredDays();
    const metrics = [
      { label: 'VIEWS',     values: days.map(d => d.views),    color: '#4ade80' },
      { label: 'RECEITA',   values: days.map(d => d.revenue),  color: '#facc15' },
      { label: 'RPM',       values: days.map(d => d.rpm),      color: '#60a5fa' },
      { label: 'INSCRITOS', values: days.map(d => d.subsGain), color: '#a78bfa' },
    ];

    el.innerHTML = metrics.map(m => {
      const pts = _computePoints(m.values);
      return `
<div class="an-chart">
  <div class="an-chart-label">${escHtml(m.label)}</div>
  <svg viewBox="0 0 200 60" preserveAspectRatio="none">
    <polyline points="${pts}" fill="none" stroke="${m.color}"
      stroke-width="1.5" stroke-linejoin="round"/>
  </svg>
</div>`;
    }).join('');
  }

  /* ── Channels ────────────────────────────────────────── */
  function _renderChannels() {
    const el      = document.getElementById('an-channels');
    const section = document.getElementById('an-channels-section');
    if (!el) return;

    const channels = window.DFData?.channels || [];
    const maxRev   = Math.max(...channels.map(c => c.revenue || 0)) || 1;

    el.innerHTML = channels.map(c => {
      const pct          = c.monetized ? Math.max(3, Math.round((c.revenue / maxRev) * 100)) : 3;
      const revenueLabel = c.monetized ? fmtCurrency(c.revenue) : '—';
      const revenueColor = c.monetized ? (c.color || '#4ade80') : '#475569';
      const barColor     = c.color || '#4ade80';
      return `
<div class="an-channel-row">
  <div class="an-channel-info">
    <div class="an-channel-name-wrap">
      <div class="an-avatar"
        style="background:${barColor}20;border:1px solid ${barColor}40;color:${barColor};">
        ${escHtml(c.avatar || (c.name[0] || '?').toUpperCase())}
      </div>
      <span class="an-channel-name">${escHtml(c.name)}</span>
    </div>
    <span class="an-channel-revenue" style="color:${revenueColor};">
      ${escHtml(revenueLabel)}
    </span>
  </div>
  <div class="an-bar-bg">
    <div class="an-bar-fill" style="width:${pct}%;background:${barColor};"></div>
  </div>
</div>`;
    }).join('');

    if (section) {
      section.style.borderColor = state.channel !== 'all'
        ? 'var(--accent, #4ade80)' : '#1e293b';
    }
  }

  /* ── Videos ──────────────────────────────────────────── */
  function _renderVideos() {
    const el = document.getElementById('an-videos');
    if (!el) return;

    let queue = [];
    try { queue = JSON.parse(localStorage.getItem('df_queue') || '[]'); } catch (e) { queue = []; }

    let done = queue.filter(j => j.status === 'done');
    if (state.channel !== 'all') {
      done = done.filter(j => j.ytChannel === Number(state.channel));
    }
    done = done
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);

    if (!done.length) {
      el.innerHTML = `<div class="an-videos-empty">Nenhum vídeo publicado ainda.</div>`;
      return;
    }

    const rows = done.map(j => {
      const title = (j.topic || j.ytTitle || '—').slice(0, 40);
      const views = j.ytViews   != null ? fmt(j.ytViews)           : '—';
      const rev   = j.ytRevenue != null ? fmtCurrency(j.ytRevenue) : '—';
      return `
<div class="an-video-row">
  <span class="an-video-title">${escHtml(title)}</span>
  <span class="an-video-stat">${escHtml(views)}</span>
  <span class="an-video-revenue">${escHtml(rev)}</span>
</div>`;
    }).join('');

    el.innerHTML = `
<div class="an-videos-header">
  <span>TÍTULO</span>
  <span style="text-align:right">VIEWS</span>
  <span style="text-align:right">RECEITA</span>
</div>
${rows}`;
  }

  /* ── Period pills ────────────────────────────────────── */
  function _updatePeriodPills() {
    document.querySelectorAll('.an-pill[data-period]').forEach(btn => {
      btn.classList.toggle('an-pill--active', btn.dataset.period === state.period);
    });
  }

  /* ── Custom date ─────────────────────────────────────── */
  function _showDateRow(show) {
    const row = document.getElementById('an-date-row');
    if (row) row.classList.toggle('an-date-row--visible', show);
  }

  function _applyCustomDate() {
    const from = document.getElementById('an-date-from')?.value;
    const to   = document.getElementById('an-date-to')?.value;
    if (!from || !to || from > to) {
      window.toast('Selecione um intervalo de datas válido', 'warning');
      return;
    }
    state.period     = 'custom';
    state.customFrom = from;
    state.customTo   = to;
    _renderKPIs();
    _renderCharts();
    _updatePeriodPills();
  }

  /* ── Events ──────────────────────────────────────────── */
  function _onChannelChange() {
    const sel = document.getElementById('an-sel-channel');
    if (!sel) return;
    state.channel = sel.value === 'all' ? 'all' : Number(sel.value);
    _renderChannels();
    _renderVideos();
  }

  function _bindEvents() {
    const view = document.getElementById('an-view');
    if (!view) return;
    view.addEventListener('click', _onClick);

    const sel = document.getElementById('an-sel-channel');
    if (sel) {
      sel.removeEventListener('change', _onChannelChange);
      sel.addEventListener('change', _onChannelChange);
    }
  }

  function _onClick(e) {
    const pill = e.target.closest('.an-pill[data-period]');
    if (pill) {
      const p = pill.dataset.period;
      if (p === 'custom') { _showDateRow(true); return; }
      state.period     = p;
      state.customFrom = '';
      state.customTo   = '';
      _showDateRow(false);
      _renderKPIs();
      _renderCharts();
      _updatePeriodPills();
      return;
    }
    if (e.target.closest('#an-btn-apply-date')) { _applyCustomDate(); return; }
    if (e.target.closest('#an-btn-close-date'))  { _showDateRow(false); return; }
  }

  /* ── Public API ──────────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views.analytics = { render, init };

})();
