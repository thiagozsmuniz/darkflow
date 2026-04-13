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

  const GENERATE_LABEL = '✨ Gerar com IA';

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
    // Reset per-navigation state (IIFE-level state persists across route changes)
    state.preview     = [];
    state.showPreview = false;
    state.generating  = false;
    _renderSelects();
    _bindEvents();
  }

  /* ── Selects ─────────────────────────────────────────── */
  function _renderSelects() {
    const grid = document.getElementById('bc-config-grid');
    if (!grid) return;

    const channels = _loadChannels();
    const firstChannel = channels[0] || null;
    // Validate that the remembered channel still exists; fall back to first if not
    const channelExists = channels.some(c => c.id === state.channel);
    if (!channelExists) state.channel = firstChannel ? firstChannel.id : null;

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
      if (btn) { btn.disabled = false; btn.textContent = GENERATE_LABEL; }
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
  <span class="bc-preview-icon">${escHtml(niche.icon)}</span>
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
      id:               Date.now() + index * 1000,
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

    // Close dropdown on outside click — remove before re-adding to avoid stacking
    document.removeEventListener('click', _closeGenDropdown);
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
