# Batch Create View (Etapa 4) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `views/batch-create.js` — a view that lets users configure shared settings, enter multiple video topics, preview the job list, and submit all jobs to the queue at once.

**Architecture:** Single IIFE in `views/batch-create.js` registering `window.Views.batch = { render, init }`, following the exact same pattern as `views/channels.js` and `views/queue.js`. No frameworks. All state in a local `state` object. DOM events via delegated `_onClick` + targeted listeners. CSS injected via `<style id="bc-styles">` inside `render()`.

**Tech Stack:** Vanilla JS (ES2015+), localStorage, `window.DFData`, `window.DFAi.callLLM`, `window.toast`, `window.Router.navigate`, `window.updateQueueBadge`

---

## File Structure

- **Create:** `views/batch-create.js` — entire view (IIFE, ~400 lines)
- **Modify:** `index.html` line 237 — uncomment `<script src="views/batch-create.js"></script>`

---

## Codebase Context (read before starting)

- **Pattern reference:** `views/channels.js` — exact same IIFE, escHtml, getStyles, render, init, _bindEvents pattern
- **Job object reference:** `views/create-video.js` → `submitToQueue()` — shows the full job schema; batch-create must create compatible jobs
- **DFData structure:** `js/data.js` — `window.DFData.channels` (array of `{id, name, handle}`), `window.DFData.aiVideoProviders` (array of `{id, label}`)
- **Router:** `window.Router.navigate('queue')` — navigates to another view
- **AI calls:** `window.DFAi?.callLLM('claude', prompt)` — async, may throw; returns string

---

## Task 1: Scaffold — IIFE, constants, CSS, static HTML shell

**Files:**
- Create: `views/batch-create.js`
- Modify: `index.html` (line 237)

This task creates the full file skeleton: constants, state shape, `escHtml`, `getStyles` (all CSS), `render` (static HTML shell with placeholder areas), `init` (calls _renderSelects, _bindEvents), and registers `window.Views.batch`. The config selects and topics textarea are rendered as static HTML in this task — wiring them to state comes in Task 2 and 3.

- [ ] **Step 1: Create `views/batch-create.js` with the full scaffold**

```js
/* ============================================================
   DARFLOW — View: Criação em Lote
   ============================================================ */

(function () {

  /* ── Constantes ──────────────────────────────────────── */
  const NICHES = [
    { id: 'financas',     label: 'Finanças',     icon: '💰' },
    { id: 'tecnologia',   label: 'Tecnologia',   icon: '💻' },
    { id: 'saude',        label: 'Saúde',         icon: '🏥' },
    { id: 'educacao',     label: 'Educação',      icon: '📚' },
    { id: 'lifestyle',    label: 'Lifestyle',    icon: '✨' },
    { id: 'motivacional', label: 'Motivacional', icon: '💪' },
    { id: 'culinaria',    label: 'Culinária',    icon: '🍕' },
    { id: 'noticias',     label: 'Notícias',     icon: '🌍' },
  ];

  const VOICES = [
    { id: 'ana',     name: 'Ana',     style: 'Natural'      },
    { id: 'carlos',  name: 'Carlos',  style: 'Profissional' },
    { id: 'sofia',   name: 'Sofia',   style: 'Entusiasmada' },
    { id: 'rafael',  name: 'Rafael',  style: 'Casual'       },
    { id: 'isabela', name: 'Isabela', style: 'Calma'        },
    { id: 'marcos',  name: 'Marcos',  style: 'Energético'   },
  ];

  const PROVIDER_DEFAULT_MODELS = {
    fal:    'fal-ai/kling-video/v1.6/pro/text-to-video',
    runway: 'gen3a_turbo',
    veo:    'veo-2.0-generate-001',
    heygen: 'avatar_video_v2',
  };

  /* ── Estado ──────────────────────────────────────────── */
  let state = {
    niche:       'financas',
    channel:     null,      // Number (id) | null
    provider:    'fal',
    voice:       'ana',
    topics:      '',        // textarea content
    preview:     [],        // array of strings confirmed for submit
    showPreview: false,
    generating:  false,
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

  function _getTopics() {
    return state.topics
      .split('\n')
      .map(t => t.trim())
      .filter(Boolean);
  }

  /* ── CSS ─────────────────────────────────────────────── */
  function getStyles() {
    return `<style id="bc-styles">
.bc-view { padding: 32px; max-width: 800px; margin: 0 auto; }
.bc-title { font-size: 22px; font-weight: 700; color: #f1f5f9; margin: 0 0 4px; }
.bc-subtitle { font-size: 13px; color: #475569; margin: 0 0 28px; }

/* ── Seção ───────────────────────────────────────────── */
.bc-section {
  background: #111; border: 1px solid #1e293b;
  border-radius: 12px; padding: 20px 24px; margin-bottom: 16px;
}
.bc-section-title {
  font-size: 11px; font-weight: 600; color: #475569;
  letter-spacing: .06em; text-transform: uppercase; margin-bottom: 16px;
}

/* ── Config grid ─────────────────────────────────────── */
.bc-config-grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.bc-field {}
.bc-label {
  display: block; font-size: 11px; font-weight: 600;
  color: #475569; letter-spacing: .05em; margin-bottom: 6px;
}
.bc-select {
  width: 100%; background: #0a0f1a; border: 1px solid #2d3748;
  color: #e2e8f0; padding: 8px 12px; border-radius: 7px;
  font-size: 13px; outline: none; cursor: pointer;
  transition: border-color .15s; box-sizing: border-box;
}
.bc-select:focus { border-color: var(--accent, #4ade80); }

/* ── Topics header ───────────────────────────────────── */
.bc-topics-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 12px;
}
.bc-topic-count {
  font-size: 12px; color: #475569;
  background: #1e293b; padding: 3px 8px; border-radius: 5px;
}
.bc-gen-wrap { position: relative; display: flex; align-items: center; gap: 8px; }
.bc-btn-generate {
  background: var(--accent-bg, #4ade8020);
  border: 1px solid var(--accent, #4ade80);
  color: var(--accent, #4ade80);
  padding: 6px 14px; border-radius: 7px;
  font-size: 12px; font-weight: 600; cursor: pointer;
  transition: opacity .15s; white-space: nowrap;
}
.bc-btn-generate:hover:not(:disabled) { opacity: .8; }
.bc-btn-generate:disabled { opacity: .5; cursor: not-allowed; }
.bc-gen-dropdown {
  position: absolute; top: calc(100% + 6px); right: 0;
  background: #111827; border: 1px solid #2d3748; border-radius: 8px;
  overflow: hidden; z-index: 100; min-width: 100px;
  display: none;
}
.bc-gen-dropdown.bc-gen-dropdown--open { display: block; }
.bc-gen-option {
  padding: 9px 16px; font-size: 13px; color: #e2e8f0;
  cursor: pointer; transition: background .1s;
}
.bc-gen-option:hover { background: #1e293b; }

/* ── Textarea ─────────────────────────────────────────── */
.bc-textarea {
  width: 100%; min-height: 200px;
  background: #0a0f1a; border: 1px solid #2d3748;
  color: #e2e8f0; padding: 12px; border-radius: 8px;
  font-size: 13px; line-height: 1.6; resize: vertical;
  outline: none; box-sizing: border-box; font-family: inherit;
  transition: border-color .15s;
}
.bc-textarea:focus { border-color: var(--accent, #4ade80); }
.bc-textarea:read-only { opacity: .6; cursor: not-allowed; }

/* ── Botão preview ───────────────────────────────────── */
.bc-btn-preview-wrap { display: flex; justify-content: flex-end; margin-top: 12px; }
.bc-btn-preview {
  background: #1e293b; border: 1px solid #2d3748; color: #e2e8f0;
  padding: 8px 18px; border-radius: 8px; font-size: 13px;
  font-weight: 600; cursor: pointer; transition: opacity .15s;
}
.bc-btn-preview:hover { opacity: .8; }

/* ── Preview section ─────────────────────────────────── */
.bc-preview { display: none; }
.bc-preview--visible { display: block; }
.bc-preview-item {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 0; border-bottom: 1px solid #0f172a;
}
.bc-preview-item:last-child { border-bottom: none; }
.bc-preview-icon { font-size: 20px; flex-shrink: 0; }
.bc-preview-topic { flex: 1; font-size: 13px; color: #e2e8f0; }
.bc-preview-meta { font-size: 11px; color: #475569; white-space: nowrap; }
.bc-preview-remove {
  background: none; border: none; color: #475569;
  font-size: 16px; cursor: pointer; padding: 2px 6px;
  border-radius: 4px; transition: color .15s;
}
.bc-preview-remove:hover { color: #f87171; }

/* ── Preview footer ──────────────────────────────────── */
.bc-preview-footer {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 16px; padding-top: 16px; border-top: 1px solid #1e293b;
  gap: 10px;
}
.bc-preview-count { font-size: 13px; color: #94a3b8; }
.bc-preview-actions { display: flex; gap: 10px; }
.bc-btn-edit {
  background: #1e293b; border: 1px solid #2d3748; color: #94a3b8;
  padding: 8px 16px; border-radius: 8px; font-size: 13px; cursor: pointer;
  transition: opacity .15s;
}
.bc-btn-edit:hover { opacity: .8; }
.bc-btn-submit {
  background: var(--accent-bg, #4ade8020);
  border: 1px solid var(--accent, #4ade80);
  color: var(--accent, #4ade80);
  padding: 8px 20px; border-radius: 8px;
  font-size: 13px; font-weight: 600; cursor: pointer;
  transition: opacity .15s;
}
.bc-btn-submit:hover:not(:disabled) { opacity: .8; }
.bc-btn-submit:disabled { opacity: .4; cursor: not-allowed; }

/* ── Empty removed state ─────────────────────────────── */
.bc-preview-empty {
  text-align: center; padding: 24px; color: #475569; font-size: 13px;
}
</style>`;
  }

  /* ── Render (shell estático) ─────────────────────────── */
  function render() {
    const existing = document.getElementById('bc-styles');
    if (existing) existing.remove();
    document.head.insertAdjacentHTML('beforeend', getStyles());

    return `
<div class="bc-view" id="bc-view">
  <h1 class="bc-title">Criação em Lote</h1>
  <p class="bc-subtitle">Configure uma vez, crie vários vídeos</p>

  <!-- Configurações compartilhadas -->
  <div class="bc-section">
    <div class="bc-section-title">Configurações</div>
    <div class="bc-config-grid" id="bc-config-grid">
      <!-- populado por _renderSelects() -->
    </div>
  </div>

  <!-- Tópicos -->
  <div class="bc-section">
    <div class="bc-topics-header">
      <span class="bc-section-title" style="margin:0">Tópicos</span>
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="bc-topic-count" id="bc-topic-count">0 tópicos</span>
        <div class="bc-gen-wrap">
          <button class="bc-btn-generate" id="bc-btn-generate">✨ Gerar com IA</button>
          <div class="bc-gen-dropdown" id="bc-gen-dropdown">
            <div class="bc-gen-option" data-qty="5">5 tópicos</div>
            <div class="bc-gen-option" data-qty="10">10 tópicos</div>
            <div class="bc-gen-option" data-qty="20">20 tópicos</div>
          </div>
        </div>
      </div>
    </div>
    <textarea
      class="bc-textarea"
      id="bc-textarea"
      placeholder="Um tópico por linha..."
    ></textarea>
    <div class="bc-btn-preview-wrap">
      <button class="bc-btn-preview" id="bc-btn-preview">Pré-visualizar →</button>
    </div>
  </div>

  <!-- Preview -->
  <div class="bc-section bc-preview" id="bc-preview">
    <div class="bc-section-title">Preview</div>
    <div id="bc-preview-list"><!-- items --></div>
    <div class="bc-preview-footer">
      <span class="bc-preview-count" id="bc-preview-count">0 vídeos prontos para envio</span>
      <div class="bc-preview-actions">
        <button class="bc-btn-edit" id="bc-btn-edit">← Editar</button>
        <button class="bc-btn-submit" id="bc-btn-submit" disabled>Adicionar à Fila</button>
      </div>
    </div>
  </div>
</div>`;
  }

  /* ── Init ────────────────────────────────────────────── */
  function init() {
    _renderSelects();
    _bindEvents();
  }

  /* ── Selects ─────────────────────────────────────────── */
  function _renderSelects() {
    const grid = document.getElementById('bc-config-grid');
    if (!grid) return;

    const channels = _loadChannels();
    const firstChannel = channels[0] || null;
    if (state.channel === null && firstChannel) state.channel = firstChannel.id;

    const providers = (window.DFData?.aiVideoProviders || [
      { id: 'fal',    label: 'fal.ai'  },
      { id: 'runway', label: 'Runway'  },
      { id: 'veo',    label: 'Google Veo' },
      { id: 'heygen', label: 'HeyGen' },
    ]);

    const nicheOptions = NICHES.map(n =>
      `<option value="${escHtml(n.id)}" ${state.niche === n.id ? 'selected' : ''}>
         ${escHtml(n.icon)} ${escHtml(n.label)}
       </option>`
    ).join('');

    const channelOptions = channels.length
      ? channels.map(c =>
          `<option value="${escHtml(String(c.id))}" ${state.channel === c.id ? 'selected' : ''}>
             ${escHtml(c.name)}
           </option>`
        ).join('')
      : '<option value="">Nenhum canal cadastrado</option>';

    const providerOptions = providers.map(p =>
      `<option value="${escHtml(p.id)}" ${state.provider === p.id ? 'selected' : ''}>
         ${escHtml(p.label)}
       </option>`
    ).join('');

    const voiceOptions = VOICES.map(v =>
      `<option value="${escHtml(v.id)}" ${state.voice === v.id ? 'selected' : ''}>
         ${escHtml(v.name)} — ${escHtml(v.style)}
       </option>`
    ).join('');

    grid.innerHTML = `
<div class="bc-field">
  <label class="bc-label" for="bc-sel-niche">NICHO</label>
  <select class="bc-select" id="bc-sel-niche">${nicheOptions}</select>
</div>
<div class="bc-field">
  <label class="bc-label" for="bc-sel-channel">CANAL</label>
  <select class="bc-select" id="bc-sel-channel">${channelOptions}</select>
</div>
<div class="bc-field">
  <label class="bc-label" for="bc-sel-provider">AI PROVIDER</label>
  <select class="bc-select" id="bc-sel-provider">${providerOptions}</select>
</div>
<div class="bc-field">
  <label class="bc-label" for="bc-sel-voice">VOZ</label>
  <select class="bc-select" id="bc-sel-voice">${voiceOptions}</select>
</div>`;
  }

  function _loadChannels() {
    try {
      return JSON.parse(localStorage.getItem('df_channels') || '[]');
    } catch (e) {
      return [];
    }
  }

  /* ── Topics counter ──────────────────────────────────── */
  function _updateCounter() {
    const count = _getTopics().length;
    const el = document.getElementById('bc-topic-count');
    if (el) el.textContent = `${count} tópico${count !== 1 ? 's' : ''}`;
  }

  /* ── AI Generate ─────────────────────────────────────── */
  async function _generateAI(count) {
    if (state.generating) return;
    if (!window.DFAi) {
      window.toast('Configure uma chave de API nas Configurações', 'warning');
      return;
    }

    const niche = NICHES.find(n => n.id === state.niche) || NICHES[0];
    const prompt = `Gere ${count} títulos de vídeos do YouTube sobre ${niche.label} em português brasileiro.\nCada título deve ser específico, atraente e otimizado para SEO.\nRetorne apenas os títulos, um por linha, sem numeração ou marcadores.`;

    state.generating = true;
    const btn = document.getElementById('bc-btn-generate');
    const ta  = document.getElementById('bc-textarea');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Gerando...'; }
    if (ta)  ta.readOnly = true;

    try {
      const result = await window.DFAi.callLLM('claude', prompt);
      state.topics = (result || '').trim();
      if (ta) ta.value = state.topics;
      _updateCounter();
    } catch (e) {
      window.toast('Erro ao gerar tópicos. Tente novamente.', 'error');
    } finally {
      state.generating = false;
      if (btn) { btn.disabled = false; btn.textContent = '✨ Gerar com IA'; }
      if (ta)  ta.readOnly = false;
    }
  }

  /* ── Preview ─────────────────────────────────────────── */
  function _renderPreview() {
    const niche   = NICHES.find(n => n.id === state.niche) || NICHES[0];
    const providerLabel = (window.DFData?.aiVideoProviders || []).find(p => p.id === state.provider)?.label || state.provider;
    const voice   = VOICES.find(v => v.id === state.voice) || VOICES[0];
    const listEl  = document.getElementById('bc-preview-list');
    const countEl = document.getElementById('bc-preview-count');
    const submitBtn = document.getElementById('bc-btn-submit');

    if (!listEl) return;

    if (!state.preview.length) {
      listEl.innerHTML = `<div class="bc-preview-empty">Todos os itens foram removidos. Adicione novos tópicos.</div>`;
      if (countEl) countEl.textContent = '0 vídeos prontos para envio';
      if (submitBtn) submitBtn.disabled = true;
      // Hide preview, show topics section
      const previewEl = document.getElementById('bc-preview');
      if (previewEl) previewEl.classList.remove('bc-preview--visible');
      state.showPreview = false;
      return;
    }

    listEl.innerHTML = state.preview.map((topic, idx) => {
      const truncated = topic.length > 60 ? topic.slice(0, 60) + '...' : topic;
      return `
<div class="bc-preview-item">
  <span class="bc-preview-icon">${niche.icon}</span>
  <span class="bc-preview-topic">${escHtml(truncated)}</span>
  <span class="bc-preview-meta">${escHtml(providerLabel)} · ${escHtml(voice.name)}</span>
  <button class="bc-preview-remove" data-remove="${idx}" title="Remover">✕</button>
</div>`;
    }).join('');

    const n = state.preview.length;
    if (countEl) countEl.textContent = `${n} vídeo${n !== 1 ? 's' : ''} pronto${n !== 1 ? 's' : ''} para envio`;
    if (submitBtn) submitBtn.disabled = false;
  }

  function _removePreviewItem(idx) {
    state.preview.splice(idx, 1);
    _renderPreview();
  }

  /* ── Submit ──────────────────────────────────────────── */
  function _submitQueue() {
    if (!state.preview.length) return;

    let queue = [];
    try {
      queue = JSON.parse(localStorage.getItem('df_queue') || '[]');
    } catch (e) {
      queue = [];
    }

    const jobs = state.preview.map((topicText, index) => ({
      id:               Date.now() + index,
      status:           'queued',
      createdAt:        new Date().toISOString(),
      niche:            state.niche,
      nicheCustomLabel: '',
      topic:            topicText,
      script:           '',
      aiVideoProvider:  state.provider,
      aiVideoModel:     PROVIDER_DEFAULT_MODELS[state.provider] || '',
      aiVideoDuration:  30,
      aiVideoRatio:     '16:9',
      aiThumbProvider:  'flux',
      aiSeoLLM:         'claude',
      aiVideoUrl:       '',
      voice:            state.voice,
      voiceSpeed:       1.0,
      voiceTone:        'neutro',
      bgPreset:         'grad-dark',
      transition:       'smooth',
      captions:         true,
      avatar:           false,
      platforms: {
        youtube:   { enabled: true,  title: '', desc: '', tags: [] },
        instagram: { enabled: false, caption: '', hashtags: [] },
        tiktok:    { enabled: false, caption: '', hashtags: [] },
        linkedin:  { enabled: false, title: '', desc: '' },
        facebook:  { enabled: false, title: '', desc: '' },
      },
      seoScore:         0,
      seoTitle:         '',
      geoTarget:        '',
      geoEngines:       [],
      geoEntities:      [],
      geoQA:            [],
      geoFacts:         [],
      geoSchema:        '',
      thumbPrompt:      '',
      thumbUrl:         '',
      editTrimIn:       0,
      editTrimOut:      null,
      editSpeed:        1.0,
      editVolume:       80,
      editOverlayText:  '',
      editFilter:       'original',
      editBgMusic:      'none',
      editCaptions:     [],
      editCaptionsEnabled: false,
      editCaptionFont:  'syne',
      editCaptionColor: 'white',
      ytTitle:          '',
      ytDesc:           '',
      ytTags:           [],
      ytVisibility:     'public',
      ytChannel:        state.channel,
      ytSchedule:       'now',
      ytDate:           '',
      ytTime:           '10:00',
    }));

    jobs.forEach(j => queue.push(j));
    localStorage.setItem('df_queue', JSON.stringify(queue));
    window.updateQueueBadge?.(queue.length);
    window.toast(`${jobs.length} vídeo${jobs.length !== 1 ? 's' : ''} adicionado${jobs.length !== 1 ? 's' : ''} à fila!`, 'success');
    window.Router?.navigate('queue');
  }

  /* ── Eventos ─────────────────────────────────────────── */
  function _bindEvents() {
    const view = document.getElementById('bc-view');
    if (!view) return;
    view.addEventListener('click', _onClick);

    const ta = document.getElementById('bc-textarea');
    if (ta) {
      ta.addEventListener('input', () => {
        state.topics = ta.value;
        _updateCounter();
      });
    }

    // Selects
    ['bc-sel-niche', 'bc-sel-channel', 'bc-sel-provider', 'bc-sel-voice'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        if (id === 'bc-sel-niche')    state.niche    = el.value;
        if (id === 'bc-sel-channel')  state.channel  = Number(el.value) || null;
        if (id === 'bc-sel-provider') state.provider = el.value;
        if (id === 'bc-sel-voice')    state.voice    = el.value;
      });
    });

    // Close dropdown on outside click
    document.addEventListener('click', _closeGenDropdown);
  }

  function _closeGenDropdown(e) {
    if (!e.target.closest('#bc-btn-generate') && !e.target.closest('#bc-gen-dropdown')) {
      const dd = document.getElementById('bc-gen-dropdown');
      if (dd) dd.classList.remove('bc-gen-dropdown--open');
    }
  }

  function _onClick(e) {
    // Generate AI button — toggle dropdown
    if (e.target.closest('#bc-btn-generate')) {
      e.stopPropagation();
      if (state.generating) return;
      const dd = document.getElementById('bc-gen-dropdown');
      if (dd) dd.classList.toggle('bc-gen-dropdown--open');
      return;
    }

    // Dropdown option selected
    const genOpt = e.target.closest('.bc-gen-option');
    if (genOpt) {
      const dd = document.getElementById('bc-gen-dropdown');
      if (dd) dd.classList.remove('bc-gen-dropdown--open');
      const qty = Number(genOpt.dataset.qty);
      _generateAI(qty);
      return;
    }

    // Preview button
    if (e.target.closest('#bc-btn-preview')) {
      const topics = _getTopics();
      if (!topics.length) {
        window.toast('Adicione pelo menos um tópico', 'warning');
        return;
      }
      state.preview = [...topics];
      state.showPreview = true;
      const previewEl = document.getElementById('bc-preview');
      if (previewEl) previewEl.classList.add('bc-preview--visible');
      _renderPreview();
      return;
    }

    // Edit button (back to topics)
    if (e.target.closest('#bc-btn-edit')) {
      state.showPreview = false;
      const previewEl = document.getElementById('bc-preview');
      if (previewEl) previewEl.classList.remove('bc-preview--visible');
      return;
    }

    // Remove preview item
    const removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) {
      _removePreviewItem(Number(removeBtn.dataset.remove));
      return;
    }

    // Submit
    if (e.target.closest('#bc-btn-submit')) {
      _submitQueue();
      return;
    }
  }

  /* ── Public API ──────────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views.batch = { render, init };

})();
```

- [ ] **Step 2: Uncomment the script tag in `index.html`**

Find line 237 in `index.html`:
```html
  <!-- <script src="views/batch-create.js"></script> Etapa 4 -->
```
Replace with:
```html
  <script src="views/batch-create.js"></script>          <!-- Etapa 4 -->
```

- [ ] **Step 3: Open browser and navigate to the batch route**

Open `index.html` in browser (or reload if already open). Click the "Criação em Lote" sidebar link (route `batch`).

Expected:
- Title "Criação em Lote" with subtitle visible
- 3 sections rendered: Configurações, Tópicos, Preview (Preview hidden)
- Config grid shows 4 selects: Nicho, Canal, AI Provider, Voz
- Nicho select pre-selected to "💰 Finanças"
- Textarea empty with placeholder "Um tópico por linha..."
- Counter shows "0 tópicos"
- "✨ Gerar com IA" button visible
- "Pré-visualizar →" button visible
- No console errors

- [ ] **Step 4: Commit**

```bash
git add views/batch-create.js index.html
git commit -m "feat(batch-create): scaffold view — constants, CSS, HTML shell, register window.Views.batch"
```

---

## Task 2: Config selects wiring + Topics textarea

**Files:**
- Modify: `views/batch-create.js` — verify selects update state correctly and textarea counter works

> **Note:** The selects and textarea binding are already written in Task 1. This task verifies them with manual tests and adds nothing new to the code. If any of the behaviors below fail, fix the code.

- [ ] **Step 1: Test Nicho select updates state**

In browser console, navigate to batch view. Open DevTools console. Change the Nicho select to "Tecnologia". Then run:

```js
// Access state via closure inspection isn't possible, but verify via side effect:
// Change nicho, then type a topic, click Preview → check the icon in preview
```

Simpler: type a topic in textarea, click "Pré-visualizar →", confirm preview shows `💻` icon for Tecnologia.

- [ ] **Step 2: Test textarea counter**

Type 3 lines in textarea (including one blank line):
```
Como investir R$100

Melhores ETFs para 2026
```

Expected: counter shows "2 tópicos" (blank line not counted).

- [ ] **Step 3: Test preview button validation**

Clear textarea completely. Click "Pré-visualizar →".

Expected: `window.toast('Adicione pelo menos um tópico', 'warning')` fires — toast with yellow/warning style appears.

- [ ] **Step 4: Test Canal select populates from localStorage**

Open DevTools → Application → localStorage. Check that `df_channels` has data (seeded by channels.js on first load). If empty, navigate to Canais view first to seed it.

Return to batch view. Canal select should show channel names from localStorage.

- [ ] **Step 5: No fixes needed → no new commit. If fixes were needed, commit them:**

```bash
git add views/batch-create.js
git commit -m "fix(batch-create): fix select/textarea wiring issues"
```

---

## Task 3: Preview list + Remove + Submit

**Files:**
- Modify: `views/batch-create.js` — verify preview renders, remove works, submit creates jobs

> **Note:** All preview and submit code is already written in Task 1. This task verifies the behaviors with manual tests. Fix any issues found.

- [ ] **Step 1: Test preview renders correctly**

In batch view, type 2 topics:
```
Como investir R$100
Melhores ETFs para 2026
```

Click "Pré-visualizar →".

Expected:
- Preview section appears
- 2 items listed, each showing: niche icon, truncated topic, "fal.ai · Ana", ✕ button
- Footer shows "2 vídeos prontos para envio"
- "Adicionar à Fila" button enabled

- [ ] **Step 2: Test remove item**

Click ✕ on the first item.

Expected:
- List updates to 1 item
- Footer shows "1 vídeo pronto para envio"

Remove the last item.

Expected:
- Preview section hides (returns to topics view)
- Message "Todos os itens foram removidos..." shown briefly before hiding

- [ ] **Step 3: Test "← Editar" button**

Add 2 topics, click preview, then click "← Editar".

Expected:
- Preview section hides
- Topics section visible again with textarea still filled

- [ ] **Step 4: Test submit creates jobs in df_queue**

Add 2 topics, click preview, click "Adicionar à Fila".

Expected:
- Toast: "2 vídeos adicionados à fila!"
- App navigates to Queue view
- In Queue view, 2 new jobs visible with status "Aguardando"

Verify job data in localStorage:
```js
JSON.parse(localStorage.getItem('df_queue')).slice(-2).map(j => ({
  topic: j.topic,
  niche: j.niche,
  provider: j.aiVideoProvider,
  voice: j.voice,
  status: j.status,
  channel: j.ytChannel,
}))
```

Expected: 2 objects with correct niche, provider, voice, status: 'queued'.

- [ ] **Step 5: Test AI generate button dropdown**

Click "✨ Gerar com IA" (without DFAi configured).

Expected: dropdown opens showing "5 tópicos", "10 tópicos", "20 tópicos".

Click outside dropdown.

Expected: dropdown closes.

Click "✨ Gerar com IA" again, then click "5 tópicos".

If `window.DFAi` is undefined: toast "Configure uma chave de API nas Configurações" appears.
If configured: loading state appears, textarea fills with 5 topics.

- [ ] **Step 6: Fix any issues found, then commit**

```bash
git add views/batch-create.js
git commit -m "feat(batch-create): complete — preview, remove, submit to queue, AI generate"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task that covers it |
|---|---|
| Cabeçalho com título + subtítulo | Task 1 |
| Grid 2×2 config: nicho, canal, provider, voz | Task 1 |
| Nicho default `financas` | Task 1 (state default) |
| Canal default = primeiro canal localStorage | Task 1 (_renderSelects seeds state.channel) |
| Provider default `fal` | Task 1 (state default) |
| Voz default `ana` | Task 1 (state default) |
| Contador dinâmico "X tópicos" | Task 1 (_updateCounter on textarea input) |
| Dropdown qty 5/10/20 | Task 1 (_onClick genOpt handler) |
| Fecha dropdown ao selecionar | Task 1 (classList.remove in _onClick) |
| Loading state no botão | Task 1 (_generateAI sets disabled + textContent) |
| Textarea readonly durante geração | Task 1 (_generateAI sets readOnly) |
| Toast se DFAi ausente | Task 1 (_generateAI guard) |
| Toast se erro na chamada | Task 1 (try/catch in _generateAI) |
| Validação: pelo menos 1 tópico | Task 1 (_onClick preview button) |
| Toast se nenhum tópico | Task 1 (window.toast warning) |
| Preview item: ícone + tópico truncado + meta + ✕ | Task 1 (_renderPreview) |
| Truncar a 60 chars | Task 1 (slice(0, 60) + '...') |
| Botão ✕ remove item | Task 1 (_removePreviewItem) |
| Todos removidos → oculta preview | Task 1 (_renderPreview empties state.preview) |
| Botão "← Editar" volta para topics | Task 1 (_onClick #bc-btn-edit) |
| Contador "X vídeos prontos" | Task 1 (_renderPreview countEl) |
| Submit desabilitado se preview vazio | Task 1 (submitBtn.disabled) |
| Job object com todos os campos | Task 1 (_submitQueue) |
| `id: Date.now() + index` | Task 1 |
| PROVIDER_DEFAULT_MODELS | Task 1 |
| Appends a df_queue | Task 1 |
| updateQueueBadge?.() | Task 1 |
| Toast sucesso | Task 1 |
| Router.navigate('queue') | Task 1 |
| escHtml em todo conteúdo dinâmico | Task 1 (nicho, canal, tópicos, provider, voice) |
| CSS prefix `bc-` | Task 1 |
| `window.Views.batch = { render, init }` | Task 1 |
| Uncomment script tag in index.html | Task 1 Step 2 |

**Placeholder scan:** None found.

**Type consistency:** `state.channel` is `Number | null`. `_renderSelects` uses `Number(el.value) || null` for channel. `_submitQueue` passes `state.channel` directly to `ytChannel`. Consistent.

---

Plan complete and saved to `docs/superpowers/plans/2026-04-03-darflow-batch-create.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
