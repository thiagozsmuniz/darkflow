/* ============================================================
   DARFLOW — View: Fila de Processamento (Queue)
   ============================================================ */

(function () {

  /* ── Estado ──────────────────────────────────────────── */
  let state = {
    jobs:     [],     // array completo do localStorage
    filter:   'all',  // 'all' | 'queued' | 'processing' | 'done' | 'error'
    search:   '',     // texto de busca
    expanded: null,   // job.id expandido (Number) ou null
  };

  /* ── Helpers ─────────────────────────────────────────── */
  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadJobs() {
    state.jobs = JSON.parse(localStorage.getItem('df_queue') || '[]');
  }

  function saveJobs() {
    localStorage.setItem('df_queue', JSON.stringify(state.jobs));
    window.updateQueueBadge?.(state.jobs.length);
  }

  /* ── Mapa de nicho → emoji ───────────────────────────── */
  const NICHE_ICONS = {
    financas: '💰', tecnologia: '💻', saude: '🏥',
    educacao: '📚', lifestyle: '✨', motivacional: '💪',
    culinaria: '🍕', noticias: '🌍', custom: '✏️',
  };

  /* ── Status config ──────────────────────────────────── */
  const STATUS = {
    queued:     { label: 'Na fila',      icon: '⏳', color: '#facc15', bg: '#facc1520' },
    processing: { label: 'Processando',  icon: '⚙️', color: '#60a5fa', bg: '#60a5fa20' },
    done:       { label: 'Concluído',    icon: '✓',  color: '#4ade80', bg: '#4ade8020' },
    error:      { label: 'Erro',         icon: '✗',  color: '#f87171', bg: '#f8717120' },
  };

  /* ── CSS ─────────────────────────────────────────────── */
  function getStyles() {
    return `<style id="queue-styles">
/* placeholder */
</style>`;
  }

  /* ── Render (shell estático) ─────────────────────────── */
  function render() {
    const existing = document.getElementById('queue-styles');
    if (existing) existing.remove();
    document.head.insertAdjacentHTML('beforeend', getStyles());

    return `
<div class="queue-view" id="queue-view">
  <div class="queue-header">
    <h1 class="queue-title">Fila de Processamento</h1>
    <button class="queue-btn-new" id="queue-btn-new">+ Novo Vídeo</button>
  </div>
  <div class="queue-toolbar" id="queue-toolbar"><!-- tabs + search --></div>
  <div class="queue-list" id="queue-list"><!-- jobs --></div>
</div>`;
  }

  /* ── Init ────────────────────────────────────────────── */
  function init() {
    loadJobs();
    _renderToolbar();
    _renderJobs();
    _bindEvents();
  }

  /* ── Render toolbar ─────────────────────────────────── */
  function _renderToolbar() {
    const counts = { all: state.jobs.length };
    ['queued','processing','done','error'].forEach(s => {
      counts[s] = state.jobs.filter(j => j.status === s).length;
    });

    const tabs = [
      { id: 'all',        label: 'Todos' },
      { id: 'queued',     label: 'Na fila' },
      { id: 'processing', label: 'Processando' },
      { id: 'done',       label: 'Concluídos' },
      { id: 'error',      label: 'Erros' },
    ].map(t => {
      const active = state.filter === t.id ? ' queue-tab--active' : '';
      const errCls = t.id === 'error' && counts.error > 0 ? ' queue-tab--error' : '';
      return `<button class="queue-tab${active}${errCls}" data-tab="${escHtml(t.id)}">
        ${escHtml(t.label)}<span class="queue-tab-count">${counts[t.id]}</span>
      </button>`;
    }).join('');

    document.getElementById('queue-toolbar').innerHTML = `
      <div class="queue-tabs">${tabs}</div>
      <input class="queue-search" id="queue-search" type="text"
             placeholder="🔍 Buscar por título..."
             value="${escHtml(state.search)}">
    `;
  }

  /* ── Jobs filtrados ─────────────────────────────────── */
  function _filteredJobs() {
    return state.jobs.filter(j => {
      if (state.filter !== 'all' && j.status !== state.filter) return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        const title = (j.ytTitle || j.topic || '').toLowerCase();
        if (!title.includes(q)) return false;
      }
      return true;
    });
  }

  /* ── Render jobs list ───────────────────────────────── */
  function _renderJobs() {
    const jobs = _filteredJobs();
    const el = document.getElementById('queue-list');
    if (!el) return;
    if (!jobs.length) {
      const isFiltered = state.filter !== 'all' || state.search;
      el.innerHTML = _emptyState(isFiltered);
      return;
    }
    el.innerHTML = jobs.map(j => _jobCard(j)).join('');
  }

  /* ── Empty state ────────────────────────────────────── */
  function _emptyState(isFiltered) {
    if (isFiltered) {
      return `<div class="queue-empty">
        <div class="queue-empty-icon">🔍</div>
        <div class="queue-empty-title">Nenhum job com este filtro</div>
        <div class="queue-empty-sub">Tente mudar os filtros ou a busca</div>
      </div>`;
    }
    return `<div class="queue-empty">
      <div class="queue-empty-icon">🎬</div>
      <div class="queue-empty-title">Nenhum vídeo na fila ainda</div>
      <div class="queue-empty-sub">Crie seu primeiro vídeo para começar</div>
      <button class="queue-btn-new queue-empty-cta" id="queue-empty-cta">+ Criar Vídeo</button>
    </div>`;
  }

  /* ── Job card HTML ──────────────────────────────────── */
  function _jobCard(job) {
    const st    = STATUS[job.status] || STATUS.queued;
    const icon  = NICHE_ICONS[job.niche] || '🎬';
    const title = escHtml(job.ytTitle || job.topic || 'Sem título');
    const date  = job.createdAt ? new Date(job.createdAt).toLocaleString('pt-BR',
      { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '';

    const platforms = job.platforms
      ? Object.entries(job.platforms).filter(([,v]) => v?.enabled).map(([k]) => k).join(', ')
      : '';

    const isExpanded = state.expanded === job.id;

    const primaryBtn = (job.status === 'done' || job.status === 'error')
      ? `<button class="queue-action-btn queue-action-btn--ghost" data-action="reprocess" data-id="${job.id}">↺ Reprocessar</button>`
      : `<button class="queue-action-btn queue-action-btn--primary" data-action="process" data-id="${job.id}">▶ Processar</button>`;

    return `
<div class="queue-card${isExpanded ? ' queue-card--expanded' : ''}" data-job-id="${job.id}">
  <div class="queue-card-header" data-toggle="${job.id}">
    <div class="queue-card-icon">${icon}</div>
    <div class="queue-card-info">
      <div class="queue-card-title">${title}</div>
      <div class="queue-card-meta">
        ${escHtml(job.niche || '')} · ${escHtml(job.aiVideoProvider || '')}${platforms ? ' · 📺 ' + escHtml(platforms) : ''}${date ? ' · 📅 ' + date : ''}
      </div>
    </div>
    <span class="queue-status-badge" style="background:${st.bg};color:${st.color};">${st.icon} ${escHtml(st.label)}</span>
    <span class="queue-card-chevron">${isExpanded ? '▲' : '▼'}</span>
  </div>
  <div class="queue-card-body${isExpanded ? '' : ' queue-card-body--hidden'}">
    ${_jobDetails(job)}
    <div class="queue-card-actions">
      ${primaryBtn}
      <button class="queue-action-btn queue-action-btn--ghost" data-action="edit" data-id="${job.id}">✏ Editar</button>
      <div class="queue-status-dropdown-wrap" style="position:relative;display:inline-block;">
        <button class="queue-action-btn queue-action-btn--ghost" data-action="status-toggle" data-id="${job.id}">Status ▾</button>
        <div class="queue-status-dropdown" id="queue-sd-${job.id}" style="display:none;"></div>
      </div>
      <span style="flex:1;"></span>
      <button class="queue-action-btn queue-action-btn--danger" data-action="remove" data-id="${job.id}">✕ Remover</button>
    </div>
  </div>
</div>`;
  }

  /* ── Job expanded details ───────────────────────────── */
  function _jobDetails(job) {
    const scriptPreview = escHtml((job.script || '').slice(0, 150)) + (job.script?.length > 150 ? '...' : '');
    const tags = (job.ytTags || []).slice(0, 5).map(t => escHtml(t)).join(', ');
    const voiceName = job.voice ? job.voice.charAt(0).toUpperCase() + job.voice.slice(1) : '—';
    return `
<div class="queue-details-grid">
  <div class="queue-detail-box">
    <div class="queue-detail-label">ROTEIRO</div>
    <div class="queue-detail-text">${scriptPreview || '—'}</div>
  </div>
  <div class="queue-detail-box">
    <div class="queue-detail-label">CONFIGURAÇÕES</div>
    <div class="queue-detail-text">
      🎤 Voz: ${escHtml(voiceName)}<br>
      🎨 Visual: ${escHtml(job.aiVideoProvider || '—')}<br>
      🖼 BG: ${escHtml(job.bgPreset || '—')}<br>
      🔍 SEO: ${job.seoScore != null ? job.seoScore + '/100' : '—'}
    </div>
  </div>
  <div class="queue-detail-box queue-detail-box--full">
    <div class="queue-detail-label">SEO / YOUTUBE</div>
    <div class="queue-detail-text">
      <strong>Título:</strong> ${escHtml(job.ytTitle || '—')}<br>
      <strong>Tags:</strong> ${tags || '—'}
    </div>
  </div>
</div>`;
  }

  /* ── Bind events ────────────────────────────────────── */
  function _bindEvents() {
    const view = document.getElementById('queue-view');
    if (!view) return;
    view.addEventListener('click', _onClick);
    _bindSearch();
    document.removeEventListener('click', _closeDropdowns);
    document.addEventListener('click', _closeDropdowns);
  }

  function _bindSearch() {
    const searchEl = document.getElementById('queue-search');
    if (searchEl) {
      searchEl.addEventListener('input', e => {
        state.search = e.target.value;
        _renderJobs();
      });
    }
  }

  function _unbindEvents() {
    document.removeEventListener('click', _closeDropdowns);
  }

  function _closeDropdowns(e) {
    if (!e.target.closest('[data-action="status-toggle"]')) {
      document.querySelectorAll('.queue-status-dropdown').forEach(d => { d.style.display = 'none'; });
    }
  }

  function _onClick(e) {
    // New video
    if (e.target.closest('#queue-btn-new') || e.target.closest('#queue-empty-cta')) {
      window.Router?.navigate('create-video'); return;
    }
    // Tab
    const tab = e.target.closest('[data-tab]');
    if (tab) { state.filter = tab.dataset.tab; _renderToolbar(); _bindSearch(); _renderJobs(); return; }

    // Toggle expand
    const toggle = e.target.closest('[data-toggle]');
    if (toggle && !e.target.closest('[data-action]')) {
      const id = Number(toggle.dataset.toggle);
      state.expanded = state.expanded === id ? null : id;
      _renderJobs(); return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);

    switch (btn.dataset.action) {
      case 'process':       _setStatus(id, 'processing'); break;
      case 'reprocess':     _setStatus(id, 'queued');     break;
      case 'edit':          _editJob(id);                 break;
      case 'remove':        _confirmRemove(id);           break;
      case 'status-toggle': _toggleStatusDropdown(id, btn); break;
      case 'set-status':    _setStatus(id, btn.dataset.status); break;
    }
  }

  /* ── Actions ────────────────────────────────────────── */
  function _setStatus(id, status) {
    const job = state.jobs.find(j => j.id === id);
    if (!job) return;
    job.status = status;
    saveJobs();
    _renderToolbar();
    _renderJobs();
  }

  function _editJob(id) {
    const job = state.jobs.find(j => j.id === id);
    if (!job) return;
    sessionStorage.setItem('df_edit_job', JSON.stringify(job));
    window.Router?.navigate('create-video');
  }

  function _toggleStatusDropdown(id, btn) {
    const dd = document.getElementById(`queue-sd-${id}`);
    if (!dd) return;
    const isOpen = dd.style.display === 'block';
    document.querySelectorAll('.queue-status-dropdown').forEach(d => { d.style.display = 'none'; });
    if (isOpen) return;
    const job = state.jobs.find(j => j.id === id);
    dd.innerHTML = Object.entries(STATUS).map(([key, s]) => {
      const current = job?.status === key ? ' queue-sd-item--active' : '';
      return `<div class="queue-sd-item${current}" data-action="set-status" data-id="${id}" data-status="${key}">
        ${s.icon} ${escHtml(s.label)}${job?.status === key ? ' ✓' : ''}
      </div>`;
    }).join('');
    dd.style.display = 'block';
  }

  function _confirmRemove(id) {
    const job = state.jobs.find(j => j.id === id);
    if (!job) return;
    const title = job.ytTitle || job.topic || 'este job';

    const modal = document.createElement('div');
    modal.className = 'queue-modal-overlay';
    modal.innerHTML = `
      <div class="queue-modal">
        <div class="queue-modal-title">Remover job?</div>
        <div class="queue-modal-body"></div>
        <div class="queue-modal-actions">
          <button class="queue-modal-cancel">Cancelar</button>
          <button class="queue-modal-confirm">Remover</button>
        </div>
      </div>`;
    modal.querySelector('.queue-modal-body').textContent = `"${title}" será removido da fila permanentemente.`;
    modal.querySelector('.queue-modal-cancel').addEventListener('click', () => modal.remove());
    modal.querySelector('.queue-modal-confirm').addEventListener('click', () => {
      state.jobs = state.jobs.filter(j => j.id !== id);
      if (state.expanded === id) state.expanded = null;
      saveJobs();
      modal.remove();
      _renderToolbar();
      _renderJobs();
    });
    document.body.appendChild(modal);
  }

  /* ── Public API ─────────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views.queue = { render, init };

})();
