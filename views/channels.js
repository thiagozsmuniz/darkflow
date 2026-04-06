/* ============================================================
   DARFLOW — View: Canais
   ============================================================ */

(function () {

  const { fmt, fmtCurrency } = window.DFComponents;

  /* ── Constantes ──────────────────────────────────────── */
  const AVATAR_COLORS = ['#4ade80','#60a5fa','#a78bfa','#f472b6','#fb923c','#facc15'];
  const STORAGE_KEY   = 'df_channels';

  /* ── Estado ──────────────────────────────────────────── */
  let state = {
    channels:  [],    // array persistido em localStorage
    modalMode: null,  // null | 'add' | 'edit'
    editId:    null,  // Number | null
  };

  /* ── Helpers ─────────────────────────────────────────── */
  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  function loadChannels() {
    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      stored = [];
    }
    if (stored.length === 0) {
      // Seed from DFData so wizard dropdown keeps working
      state.channels = (window.DFData?.channels || []).map(c => ({
        id:        c.id,
        name:      c.name,
        handle:    c.handle,
        status:    c.status || 'active',
        createdAt: new Date().toISOString(),
      }));
      _persist();
    } else {
      state.channels = stored;
    }
  }

  function _persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.channels));
  }

  function getStats(id) {
    return (window.DFData?.channels || []).find(c => c.id === id) || null;
  }

  function _avatarColor(index) {
    return AVATAR_COLORS[index % AVATAR_COLORS.length];
  }

  /* ── CSS ─────────────────────────────────────────────── */
  function getStyles() {
    return `<style id="ch-styles">
/* ── Layout ─────────────────────────────────────────── */
.ch-view { padding: 32px; max-width: 960px; margin: 0 auto; }
.ch-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 28px;
}
.ch-title { font-size: 22px; font-weight: 700; color: #f1f5f9; margin: 0; }

/* ── Botão adicionar ─────────────────────────────────── */
.ch-btn-add {
  background: var(--accent-bg, #4ade8020);
  border: 1px solid var(--accent, #4ade80);
  color: var(--accent, #4ade80);
  padding: 8px 16px; border-radius: 8px;
  font-size: 13px; font-weight: 600; cursor: pointer;
  transition: opacity .15s;
}
.ch-btn-add:hover { opacity: .8; }

/* ── Tabela ──────────────────────────────────────────── */
.ch-table-wrap { background: #111; border: 1px solid #1e293b; border-radius: 12px; overflow: hidden; }
.ch-thead {
  display: grid;
  grid-template-columns: 2.5fr 1fr 1fr 1fr 1fr 1fr 90px;
  padding: 10px 16px;
  border-bottom: 1px solid #1e293b;
  font-size: 11px; font-weight: 600; color: #475569;
  letter-spacing: .05em;
}
.ch-row {
  display: grid;
  grid-template-columns: 2.5fr 1fr 1fr 1fr 1fr 1fr 90px;
  padding: 12px 16px;
  align-items: center;
  border-bottom: 1px solid #0f172a;
  transition: background .1s;
}
.ch-row:last-child { border-bottom: none; }
.ch-row:hover { background: #0f172a; }

/* ── Célula canal (avatar + nome + handle) ───────────── */
.ch-cell-channel { display: flex; align-items: center; gap: 10px; }
.ch-avatar {
  width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 13px; color: #0a0a0a;
  flex-shrink: 0;
}
.ch-name { font-weight: 600; font-size: 13px; color: #e2e8f0; }
.ch-handle { font-size: 11px; color: #475569; margin-top: 1px; }

/* ── Células de stat ─────────────────────────────────── */
.ch-stat { font-size: 13px; color: #94a3b8; }

/* ── Status badge ────────────────────────────────────── */
.ch-status-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 3px 9px; border-radius: 12px;
  font-size: 11px; font-weight: 600; white-space: nowrap;
}
.ch-status-badge--active  { background: #4ade8015; color: #4ade80; }
.ch-status-badge--pending { background: #facc1515; color: #facc15; }

/* ── Ações ───────────────────────────────────────────── */
.ch-actions { display: flex; gap: 6px; }
.ch-btn-edit {
  background: #1e293b; border: 1px solid #2d3748; color: #94a3b8;
  padding: 4px 10px; border-radius: 5px; font-size: 11px; cursor: pointer;
  transition: opacity .15s;
}
.ch-btn-edit:hover { opacity: .8; }
.ch-btn-remove {
  background: #f8717115; border: 1px solid #f8717130; color: #f87171;
  padding: 4px 10px; border-radius: 5px; font-size: 11px; cursor: pointer;
  transition: opacity .15s;
}
.ch-btn-remove:hover { opacity: .8; }

/* ── Empty state ─────────────────────────────────────── */
.ch-empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 64px 24px; gap: 8px; text-align: center;
}
.ch-empty-icon  { font-size: 48px; margin-bottom: 8px; }
.ch-empty-title { font-size: 16px; font-weight: 600; color: #e2e8f0; }
.ch-empty-sub   { font-size: 13px; color: #475569; margin-bottom: 8px; }

/* ── Modal (add/edit) ────────────────────────────────── */
.ch-modal-overlay {
  position: fixed; inset: 0; background: #00000080;
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
}
.ch-modal {
  background: #111827; border: 1px solid #2d3748;
  border-radius: 12px; padding: 28px 32px;
  min-width: 360px; max-width: 480px; width: 100%;
}
.ch-modal-title { font-size: 16px; font-weight: 700; color: #f1f5f9; margin-bottom: 20px; }
.ch-field { margin-bottom: 16px; }
.ch-field-label { font-size: 11px; font-weight: 600; color: #475569; letter-spacing: .05em; margin-bottom: 6px; display: block; }
.ch-input {
  width: 100%; background: #0a0f1a; border: 1px solid #2d3748; color: #e2e8f0;
  padding: 8px 12px; border-radius: 7px; font-size: 13px; outline: none;
  box-sizing: border-box; transition: border-color .15s;
}
.ch-input:focus { border-color: var(--accent, #4ade80); }
.ch-input-error { border-color: #f87171 !important; }
.ch-field-hint { font-size: 11px; color: #475569; margin-top: 4px; }
.ch-modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }
.ch-modal-cancel {
  background: #1e293b; border: 1px solid #2d3748; color: #94a3b8;
  padding: 8px 18px; border-radius: 7px; cursor: pointer; font-size: 13px;
}
.ch-modal-save {
  background: var(--accent-bg, #4ade8020); border: 1px solid var(--accent, #4ade80);
  color: var(--accent, #4ade80);
  padding: 8px 18px; border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600;
}
.ch-modal-cancel:hover, .ch-modal-save:hover { opacity: .8; }

/* ── Confirm remove modal ────────────────────────────── */
.ch-confirm-overlay {
  position: fixed; inset: 0; background: #00000080;
  display: flex; align-items: center; justify-content: center;
  z-index: 1001;
}
.ch-confirm {
  background: #111827; border: 1px solid #2d3748;
  border-radius: 12px; padding: 28px 32px;
  min-width: 340px; max-width: 440px;
}
.ch-confirm-title { font-size: 16px; font-weight: 700; color: #f1f5f9; margin-bottom: 12px; }
.ch-confirm-body  { font-size: 13px; color: #94a3b8; margin-bottom: 24px; line-height: 1.5; }
.ch-confirm-actions { display: flex; justify-content: flex-end; gap: 10px; }
.ch-confirm-cancel {
  background: #1e293b; border: 1px solid #2d3748; color: #94a3b8;
  padding: 8px 18px; border-radius: 7px; cursor: pointer; font-size: 13px;
}
.ch-confirm-remove {
  background: #f8717115; border: 1px solid #f8717150; color: #f87171;
  padding: 8px 18px; border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600;
}
.ch-confirm-cancel:hover, .ch-confirm-remove:hover { opacity: .8; }
</style>`;
  }

  /* ── Render (shell estático) ─────────────────────────── */
  function render() {
    const existing = document.getElementById('ch-styles');
    if (existing) existing.remove();
    document.head.insertAdjacentHTML('beforeend', getStyles());

    return `
<div class="ch-view" id="ch-view">
  <div class="ch-header">
    <h1 class="ch-title">Canais</h1>
    <button class="ch-btn-add" id="ch-btn-add">+ Conectar Canal</button>
  </div>
  <div id="ch-table-area"><!-- table or empty state --></div>
</div>`;
  }

  /* ── Init ────────────────────────────────────────────── */
  function init() {
    loadChannels();
    _renderTable();
    _bindEvents();
  }

  /* ── Render tabela ───────────────────────────────────── */
  function _renderTable() {
    const el = document.getElementById('ch-table-area');
    if (!el) return;

    if (!state.channels.length) {
      el.innerHTML = `
<div class="ch-empty">
  <div class="ch-empty-icon">📺</div>
  <div class="ch-empty-title">Nenhum canal conectado</div>
  <div class="ch-empty-sub">Adicione seu primeiro canal do YouTube</div>
  <button class="ch-btn-add" id="ch-empty-cta">+ Conectar Canal</button>
</div>`;
      return;
    }

    const rows = state.channels.map((ch, idx) => {
      const st    = getStats(ch.id);
      const color = _avatarColor(idx);
      const initial = escHtml((ch.name || '?')[0].toUpperCase());
      const statusCls = ch.status === 'active' ? 'ch-status-badge--active' : 'ch-status-badge--pending';
      const statusLabel = ch.status === 'active' ? '● Ativo' : '⏳ Pendente';

      return `
<div class="ch-row">
  <div class="ch-cell-channel">
    <div class="ch-avatar" style="background:${color}20;border:1px solid ${color}40;color:${color};">${initial}</div>
    <div>
      <div class="ch-name">${escHtml(ch.name)}</div>
      <div class="ch-handle">${escHtml(ch.handle)}</div>
    </div>
  </div>
  <div class="ch-stat">${st ? fmt(st.subs) : '—'}</div>
  <div class="ch-stat">${st ? fmt(st.views) : '—'}</div>
  <div class="ch-stat">${st?.monetized ? fmtCurrency(st.rpm) : '—'}</div>
  <div class="ch-stat">${st?.monetized ? fmtCurrency(st.revenue) : '—'}</div>
  <div><span class="ch-status-badge ${statusCls}">${statusLabel}</span></div>
  <div class="ch-actions">
    <button class="ch-btn-edit"   data-action="edit"   data-id="${ch.id}">✏</button>
    <button class="ch-btn-remove" data-action="remove" data-id="${ch.id}">✕</button>
  </div>
</div>`;
    }).join('');

    el.innerHTML = `
<div class="ch-table-wrap">
  <div class="ch-thead">
    <span>CANAL</span><span>INSCRITOS</span><span>VIEWS</span>
    <span>RPM</span><span>RECEITA/MÊS</span><span>STATUS</span><span></span>
  </div>
  ${rows}
</div>`;
  }

  /* ── Modal add/edit ──────────────────────────────────── */
  function _openModal(mode, id) {
    // Prevent stacking modals
    if (document.getElementById('ch-modal-overlay')) return;
    state.modalMode = mode;
    state.editId    = id || null;

    const ch = mode === 'edit' ? state.channels.find(c => c.id === id) : null;
    const title = mode === 'add' ? 'Conectar Canal' : 'Editar Canal';

    const overlay = document.createElement('div');
    overlay.className = 'ch-modal-overlay';
    overlay.id = 'ch-modal-overlay';
    overlay.innerHTML = `
<div class="ch-modal">
  <div class="ch-modal-title">${escHtml(title)}</div>
  <div class="ch-field">
    <label class="ch-field-label" for="ch-input-name">NOME DO CANAL</label>
    <input class="ch-input" id="ch-input-name" type="text"
           placeholder="Ex: Tech Insights BR"
           value="${escHtml(ch?.name || '')}">
  </div>
  <div class="ch-field">
    <label class="ch-field-label" for="ch-input-handle">HANDLE (@)</label>
    <input class="ch-input" id="ch-input-handle" type="text"
           placeholder="@seucanal"
           value="${escHtml(ch?.handle || '')}">
    <div class="ch-field-hint">Começe com @ ou será adicionado automaticamente</div>
  </div>
  <div class="ch-modal-actions">
    <button class="ch-modal-cancel" id="ch-modal-cancel">Cancelar</button>
    <button class="ch-modal-save"   id="ch-modal-save">${mode === 'add' ? 'Conectar' : 'Salvar'}</button>
  </div>
</div>`;
    document.body.appendChild(overlay);

    document.getElementById('ch-input-name').focus();
    document.getElementById('ch-modal-cancel').addEventListener('click', _closeModal);
    document.getElementById('ch-modal-save').addEventListener('click', _saveModal);
  }

  function _closeModal() {
    const overlay = document.getElementById('ch-modal-overlay');
    if (overlay) overlay.remove();
    state.modalMode = null;
    state.editId    = null;
  }

  function _saveModal() {
    const nameEl   = document.getElementById('ch-input-name');
    const handleEl = document.getElementById('ch-input-handle');
    if (!nameEl || !handleEl) return;

    const name   = nameEl.value.trim();
    const rawHandle = handleEl.value.trim();
    let valid = true;

    // Validate
    nameEl.classList.remove('ch-input-error');
    handleEl.classList.remove('ch-input-error');

    if (!name) { nameEl.classList.add('ch-input-error'); valid = false; }
    if (!rawHandle) { handleEl.classList.add('ch-input-error'); valid = false; }
    if (!valid) return;

    const handle = rawHandle.startsWith('@') ? rawHandle : '@' + rawHandle;

    if (state.modalMode === 'add') {
      state.channels.push({
        id:        Date.now(),
        name,
        handle,
        status:    'pending',
        createdAt: new Date().toISOString(),
      });
      window.toast('Canal conectado!', 'success');
    } else {
      const ch = state.channels.find(c => c.id === state.editId);
      if (ch) { ch.name = name; ch.handle = handle; }
      window.toast('Canal atualizado!', 'success');
    }

    _persist();
    _closeModal();
    _renderTable();
  }

  /* ── Confirm remove ──────────────────────────────────── */
  function _confirmRemove(id) {
    const ch = state.channels.find(c => c.id === id);
    if (!ch) return;

    const overlay = document.createElement('div');
    overlay.className = 'ch-confirm-overlay';
    overlay.innerHTML = `
<div class="ch-confirm">
  <div class="ch-confirm-title">Remover canal?</div>
  <div class="ch-confirm-body"></div>
  <div class="ch-confirm-actions">
    <button class="ch-confirm-cancel">Cancelar</button>
    <button class="ch-confirm-remove">Remover</button>
  </div>
</div>`;
    overlay.querySelector('.ch-confirm-body').textContent =
      `"${ch.name}" será removido permanentemente.`;
    overlay.querySelector('.ch-confirm-cancel').addEventListener('click', () => overlay.remove());
    overlay.querySelector('.ch-confirm-remove').addEventListener('click', () => {
      state.channels = state.channels.filter(c => c.id !== id);
      _persist();
      overlay.remove();
      _renderTable();
      window.toast('Canal removido.', 'success');
    });
    document.body.appendChild(overlay);
  }

  /* ── Eventos ─────────────────────────────────────────── */
  function _bindEvents() {
    const view = document.getElementById('ch-view');
    if (!view) return;
    view.addEventListener('click', _onClick);
  }

  function _onClick(e) {
    if (e.target.closest('#ch-btn-add') || e.target.closest('#ch-empty-cta')) {
      _openModal('add'); return;
    }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.action === 'edit')   _openModal('edit', id);
    if (btn.dataset.action === 'remove') _confirmRemove(id);
  }

  /* ── Public API ─────────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views.channels = { render, init };

})();
