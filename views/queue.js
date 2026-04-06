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
/* ── Layout ─────────────────────────────────────────────── */
.queue-view { padding: 32px; max-width: 900px; margin: 0 auto; }
.queue-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 24px;
}
.queue-title { font-size: 22px; font-weight: 700; color: #f1f5f9; margin: 0; }

/* ── Botão novo vídeo ─────────────────────────────────── */
.queue-btn-new {
  background: var(--accent-bg, #4ade8020);
  border: 1px solid var(--accent, #4ade80);
  color: var(--accent, #4ade80);
  padding: 8px 16px; border-radius: 8px;
  font-size: 13px; font-weight: 600; cursor: pointer;
  transition: opacity .15s;
}
.queue-btn-new:hover { opacity: .8; }

/* ── Toolbar ─────────────────────────────────────────── */
.queue-toolbar {
  display: flex; align-items: center; gap: 8px;
  border-bottom: 1px solid #1e293b;
  margin-bottom: 16px; padding-bottom: 0;
}
.queue-tabs { display: flex; gap: 2px; flex: 1; overflow-x: auto; }
.queue-tab {
  background: none; border: none; cursor: pointer;
  padding: 10px 14px; font-size: 13px; color: #64748b;
  display: flex; align-items: center; gap: 6px;
  border-bottom: 2px solid transparent; margin-bottom: -1px;
  white-space: nowrap; transition: color .15s;
}
.queue-tab:hover { color: #94a3b8; }
.queue-tab--active { color: var(--accent, #4ade80); border-bottom-color: var(--accent, #4ade80); }
.queue-tab--error .queue-tab-count { background: #f8717120 !important; color: #f87171 !important; }
.queue-tab-count {
  background: #1e293b; color: #64748b;
  padding: 1px 6px; border-radius: 10px; font-size: 11px;
}
.queue-tab--active .queue-tab-count { background: var(--accent-bg, #4ade8020); color: var(--accent, #4ade80); }
.queue-search {
  background: #111; border: 1px solid #1e293b; color: #e2e8f0;
  padding: 6px 12px; border-radius: 8px; font-size: 12px;
  width: 180px; outline: none; margin-bottom: 2px;
}
.queue-search:focus { border-color: var(--accent, #4ade80); }

/* ── Cards ───────────────────────────────────────────── */
.queue-list { display: flex; flex-direction: column; gap: 8px; }
.queue-card {
  background: #111; border: 1px solid #1e293b;
  border-radius: 10px; overflow: visible;
  transition: border-color .15s;
}
.queue-card--expanded { border-color: var(--accent, #4ade80); }
.queue-card-header {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; cursor: pointer;
}
.queue-card-header:hover .queue-card-title { color: var(--accent, #4ade80); }
.queue-card-icon {
  width: 52px; height: 36px;
  background: #1a1a2e; border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; flex-shrink: 0;
}
.queue-card-info { flex: 1; min-width: 0; }
.queue-card-title {
  font-weight: 600; font-size: 13px; color: #e2e8f0;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transition: color .15s;
}
.queue-card-meta { font-size: 11px; color: #475569; margin-top: 2px; }
.queue-status-badge {
  padding: 3px 9px; border-radius: 12px;
  font-size: 11px; font-weight: 600; white-space: nowrap; flex-shrink: 0;
}
.queue-card-chevron { color: #475569; font-size: 10px; flex-shrink: 0; }

/* ── Card body (expanded) ────────────────────────────── */
.queue-card-body { padding: 0 16px 16px; }
.queue-card-body--hidden { display: none; }

/* ── Details grid ────────────────────────────────────── */
.queue-details-grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 8px; margin-bottom: 12px;
  border-top: 1px solid #1e293b; padding-top: 12px;
}
.queue-detail-box {
  background: #0a0f1a; border-radius: 8px; padding: 10px 12px;
}
.queue-detail-box--full { grid-column: 1 / -1; }
.queue-detail-label {
  font-size: 10px; color: #475569; letter-spacing: .05em;
  font-weight: 600; margin-bottom: 5px;
}
.queue-detail-text {
  font-size: 11px; color: #94a3b8; line-height: 1.6;
  overflow: hidden; display: -webkit-box;
  -webkit-line-clamp: 4; -webkit-box-orient: vertical;
}

/* ── Action buttons ──────────────────────────────────── */
.queue-card-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.queue-action-btn {
  padding: 5px 12px; border-radius: 6px;
  font-size: 11px; font-weight: 600; cursor: pointer;
  border: 1px solid transparent; transition: opacity .15s;
}
.queue-action-btn:hover { opacity: .8; }
.queue-action-btn--primary {
  background: var(--accent-bg, #4ade8020);
  border-color: var(--accent, #4ade80);
  color: var(--accent, #4ade80);
}
.queue-action-btn--ghost {
  background: #1e293b; border-color: #2d3748; color: #94a3b8;
}
.queue-action-btn--danger {
  background: #f8717115; border-color: #f8717130; color: #f87171;
}

/* ── Status dropdown ─────────────────────────────────── */
.queue-status-dropdown {
  position: absolute; top: calc(100% + 4px); left: 0; z-index: 100;
  background: #1a1a2e; border: 1px solid #2d3748; border-radius: 8px;
  min-width: 150px; padding: 4px; box-shadow: 0 8px 24px #00000060;
}
.queue-sd-item {
  padding: 7px 12px; font-size: 12px; color: #94a3b8;
  border-radius: 5px; cursor: pointer; transition: background .1s;
}
.queue-sd-item:hover { background: #2d3748; color: #e2e8f0; }
.queue-sd-item--active { color: var(--accent, #4ade80); }

/* ── Empty state ─────────────────────────────────────── */
.queue-empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 64px 24px; gap: 8px; text-align: center;
}
.queue-empty-icon { font-size: 48px; margin-bottom: 8px; }
.queue-empty-title { font-size: 16px; font-weight: 600; color: #e2e8f0; }
.queue-empty-sub { font-size: 13px; color: #475569; margin-bottom: 8px; }
.queue-empty-cta { margin-top: 8px; }

/* ── Remove modal ────────────────────────────────────── */
.queue-modal-overlay {
  position: fixed; inset: 0; background: #00000080;
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
}
.queue-modal {
  background: #111827; border: 1px solid #2d3748;
  border-radius: 12px; padding: 28px 32px; min-width: 340px; max-width: 480px;
}
.queue-modal-title { font-size: 16px; font-weight: 700; color: #f1f5f9; margin-bottom: 12px; }
.queue-modal-body { font-size: 13px; color: #94a3b8; margin-bottom: 24px; line-height: 1.5; }
.queue-modal-actions { display: flex; justify-content: flex-end; gap: 10px; }
.queue-modal-cancel {
  background: #1e293b; border: 1px solid #2d3748; color: #94a3b8;
  padding: 8px 18px; border-radius: 7px; cursor: pointer; font-size: 13px;
}
.queue-modal-confirm {
  background: #f8717115; border: 1px solid #f8717150; color: #f87171;
  padding: 8px 18px; border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600;
}
.queue-modal-cancel:hover, .queue-modal-confirm:hover { opacity: .8; }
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
