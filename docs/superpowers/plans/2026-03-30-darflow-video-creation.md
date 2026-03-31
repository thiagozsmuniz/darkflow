# DARFLOW Video Creation Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refatorar `views/create-video.js` adicionando seleção de IA, geração real de vídeo, SEO/GEO multi-plataforma, thumbnail AI e editor básico com legendas.

**Architecture:** Wizard de 6 passos reestruturados (novo Passo 2 IA & Produção, Passo 4 Voz+Visual mesclado, Passo 5 SEO&GEO expandido, Passo 6 com editor inline). Helper `window.DFAi` centraliza chamadas de API. Todo estado em objeto `state` local à IIFE.

**Tech Stack:** Vanilla JS ES6, HTML5 Video API, fetch() para chamadas REST, localStorage para API keys, canvas-design skill para thumbnails offline.

---

## Task 1: Expandir js/data.js com constantes de IA e helper DFAi

**Files:**
- Modify: `js/data.js`

- [ ] **Step 1: Adicionar constantes de provedores ao final de data.js, antes do fechamento**

Abrir `js/data.js` e adicionar ao final (antes do `})()` de fechamento se existir, ou no final do arquivo):

```js
/* ── Provedores de IA ──────────────────────────────── */
window.DFData.aiVideoProviders = [
  {
    id: 'fal', label: 'fal.ai', icon: '⚡',
    desc: 'Kling 1.6, Wan 2.1, Hailuo — múltiplos modelos',
    models: [
      { id: 'fal-ai/kling-video/v1.6/pro/text-to-video', label: 'Kling 1.6 Pro' },
      { id: 'fal-ai/wan-i2v-14b', label: 'Wan 2.1' },
      { id: 'fal-ai/minimax-video-01', label: 'Hailuo 02' },
    ],
    keyName: 'fal',
    baseUrl: 'https://fal.run',
    async: true,
  },
  {
    id: 'runway', label: 'RunwayML', icon: '🎬',
    desc: 'Gen-3 Alpha Turbo — qualidade cinematográfica',
    models: [
      { id: 'gen3a_turbo', label: 'Gen-3 Alpha Turbo' },
      { id: 'gen3a', label: 'Gen-3 Alpha' },
    ],
    keyName: 'runway',
    baseUrl: 'https://api.runwayml.com/v1',
    async: true,
  },
  {
    id: 'veo', label: 'Veo 2 (Google)', icon: '🔮',
    desc: 'Google DeepMind — alta qualidade',
    models: [
      { id: 'veo-2.0-generate-001', label: 'Veo 2.0' },
    ],
    keyName: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    async: true,
  },
  {
    id: 'heygen', label: 'HeyGen', icon: '🎭',
    desc: 'Avatar virtual falando — ideal para âncora',
    models: [
      { id: 'avatar_video_v2', label: 'Avatar Video v2' },
    ],
    keyName: 'heygen',
    baseUrl: 'https://api.heygen.com/v2',
    async: true,
  },
];

window.DFData.aiThumbProviders = [
  { id: 'flux',    label: 'FLUX Pro 1.1',  icon: '⚡', keyName: 'fal',    model: 'fal-ai/flux-pro/v1.1' },
  { id: 'dalle',   label: 'DALL·E 3',      icon: '🎨', keyName: 'openai', model: 'dall-e-3' },
  { id: 'ideogram',label: 'Ideogram 2.0',  icon: '✍️', keyName: 'ideogram', model: 'V_2' },
  { id: 'imagen',  label: 'Imagen 3',      icon: '🔮', keyName: 'gemini', model: 'imagen-3.0-generate-002' },
  { id: 'canvas',  label: 'Canvas Design', icon: '🖌️', keyName: null,     model: 'local' },
];

window.DFData.aiSeoLLMs = [
  { id: 'claude', label: 'Claude',   icon: '🤖', keyName: 'anthropic', model: 'claude-sonnet-4-6' },
  { id: 'gpt4o',  label: 'GPT-4o',  icon: '💚', keyName: 'openai',    model: 'gpt-4o' },
  { id: 'gemini', label: 'Gemini',   icon: '🔮', keyName: 'gemini',    model: 'gemini-2.0-flash' },
];

window.DFData.geoEngines = [
  { id: 'perplexity', label: 'Perplexity AI' },
  { id: 'chatgpt',    label: 'ChatGPT Search' },
  { id: 'google-ai',  label: 'Google AI Overviews' },
  { id: 'bing',       label: 'Bing Copilot' },
  { id: 'grok',       label: 'Grok' },
];

window.DFData.bgMusicTracks = [
  { id: 'none',        label: 'Sem música' },
  { id: 'corporate',   label: 'Corporate Upbeat' },
  { id: 'motivacional',label: 'Motivacional' },
  { id: 'ambient',     label: 'Ambient Tech' },
  { id: 'cinematic',   label: 'Cinematic Drama' },
];
```

- [ ] **Step 2: Adicionar window.DFAi ao final de js/data.js**

```js
/* ── Helper de chamadas de IA ──────────────────────── */
window.DFAi = {
  getKey(name) {
    return localStorage.getItem(`df_key_${name}`) || '';
  },
  setKey(name, val) {
    localStorage.setItem(`df_key_${name}`, val);
  },

  async callAnthropic(prompt, model = 'claude-sonnet-4-6') {
    const key = this.getKey('anthropic');
    if (!key) throw new Error('API key Anthropic não configurada');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic error ${res.status}`);
    const data = await res.json();
    return data.content[0].text;
  },

  async callOpenAI(prompt, model = 'gpt-4o') {
    const key = this.getKey('openai');
    if (!key) throw new Error('API key OpenAI não configurada');
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 2048,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
    const data = await res.json();
    return data.choices[0].message.content;
  },

  async callGemini(prompt, model = 'gemini-2.0-flash') {
    const key = this.getKey('gemini');
    if (!key) throw new Error('API key Gemini não configurada');
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    if (!res.ok) throw new Error(`Gemini error ${res.status}`);
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  },

  async callLLM(llmId, prompt) {
    if (llmId === 'claude') return this.callAnthropic(prompt);
    if (llmId === 'gpt4o')  return this.callOpenAI(prompt);
    if (llmId === 'gemini') return this.callGemini(prompt);
    throw new Error(`LLM desconhecido: ${llmId}`);
  },

  async generateVideoFal(model, prompt, duration, ratio) {
    const key = this.getKey('fal');
    if (!key) throw new Error('API key fal.ai não configurada');
    const res = await fetch(`https://fal.run/${model}`, {
      method: 'POST',
      headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, duration, aspect_ratio: ratio }),
    });
    if (!res.ok) throw new Error(`fal.ai error ${res.status}`);
    const data = await res.json();
    // fal.ai pode retornar direto ou com request_id
    if (data.video?.url) return { done: true, url: data.video.url };
    if (data.request_id) return { done: false, requestId: data.request_id, provider: 'fal' };
    throw new Error('Resposta inesperada do fal.ai');
  },

  async pollFal(requestId) {
    const key = this.getKey('fal');
    const res = await fetch(`https://queue.fal.run/requests/${requestId}/status`, {
      headers: { Authorization: `Key ${key}` },
    });
    if (!res.ok) throw new Error(`fal poll error ${res.status}`);
    const data = await res.json();
    if (data.status === 'COMPLETED') {
      const result = await fetch(`https://queue.fal.run/requests/${requestId}`, {
        headers: { Authorization: `Key ${key}` },
      });
      const rd = await result.json();
      return { done: true, url: rd.video?.url || rd.output?.video?.url };
    }
    if (data.status === 'FAILED') throw new Error('Geração falhou no fal.ai');
    return { done: false };
  },

  async generateImageFal(model, prompt) {
    const key = this.getKey('fal');
    if (!key) throw new Error('API key fal.ai não configurada');
    const res = await fetch(`https://fal.run/${model}`, {
      method: 'POST',
      headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, image_size: { width: 1280, height: 720 } }),
    });
    if (!res.ok) throw new Error(`fal.ai image error ${res.status}`);
    const data = await res.json();
    return data.images?.[0]?.url || data.image?.url;
  },

  async generateImageDalle(prompt) {
    const key = this.getKey('openai');
    if (!key) throw new Error('API key OpenAI não configurada');
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'dall-e-3', prompt, n: 1, size: '1792x1024' }),
    });
    if (!res.ok) throw new Error(`DALL-E error ${res.status}`);
    const data = await res.json();
    return data.data[0].url;
  },

  async generateImageIdeogram(prompt) {
    const key = this.getKey('ideogram');
    if (!key) throw new Error('API key Ideogram não configurada');
    const res = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: { 'Api-Key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_request: { prompt, model: 'V_2', aspect_ratio: 'ASPECT_16_9' },
      }),
    });
    if (!res.ok) throw new Error(`Ideogram error ${res.status}`);
    const data = await res.json();
    return data.data[0].url;
  },

  async generateThumbnail(provider, prompt) {
    if (provider === 'flux')     return this.generateImageFal('fal-ai/flux-pro/v1.1', prompt);
    if (provider === 'dalle')    return this.generateImageDalle(prompt);
    if (provider === 'ideogram') return this.generateImageIdeogram(prompt);
    if (provider === 'canvas')   return null; // handled by agent skill
    throw new Error(`Provedor de thumbnail desconhecido: ${provider}`);
  },
};
```

- [ ] **Step 3: Verificar no browser**

Abrir `index.html` no browser. Abrir Console e executar:
```js
console.assert(Array.isArray(window.DFData.aiVideoProviders), 'aiVideoProviders ok');
console.assert(typeof window.DFAi.callLLM === 'function', 'DFAi ok');
console.log('DFAi providers:', window.DFData.aiVideoProviders.map(p => p.id));
```
Esperado: sem erros de assertion, array com ['fal','runway','veo','heygen'].

- [ ] **Step 4: Commit**

```bash
git add js/data.js
git commit -m "feat: add AI providers constants and DFAi helper to data.js"
```

---

## Task 2: Refatorar estado do wizard e STEP_LABELS

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Substituir o bloco `let state = {...}` existente**

Localizar o bloco `let state = {` (linha ~126) e substituir por:

```js
let state = {
  step: 1,
  // Passo 1
  niche: null,
  topic: '',
  // Passo 2 (IA & Produção — NOVO)
  aiVideoProvider: 'fal',
  aiVideoModel: 'fal-ai/kling-video/v1.6/pro/text-to-video',
  aiVideoDuration: 30,
  aiVideoRatio: '16:9',
  aiThumbProvider: 'flux',
  aiSeoLLM: 'claude',
  aiVideoUrl: '',
  aiVideoStatus: 'idle', // 'idle'|'generating'|'done'|'error'
  aiVideoRequestId: null,
  // Passo 3 (Roteiro)
  script: '',
  scriptGenerated: false,
  // Passo 4 (Voz + Visual — mesclado)
  activeTab4: 'voz', // 'voz'|'visual'
  voice: 'ana',
  voiceSpeed: 1.0,
  voiceTone: 'neutro',
  bgPreset: 'grad-dark',
  transition: 'smooth',
  captions: true,
  avatar: false,
  captionFont: 'syne',
  captionColor: 'white',
  // Passo 5 (SEO & GEO — expandido)
  activeTab5: 'seo', // 'seo'|'geo'|'thumb'
  activePlatform: 'youtube',
  seoScore: 0,
  seoKeywords: [],
  geoTarget: '',
  geoEngines: ['perplexity', 'chatgpt', 'google-ai', 'bing'],
  geoEntities: [],
  geoQA: [],
  geoFacts: [],
  geoSchema: '',
  platforms: {
    youtube:   { enabled: true,  title: '', desc: '', tags: [] },
    instagram: { enabled: true,  caption: '', hashtags: [] },
    tiktok:    { enabled: true,  caption: '', hashtags: [] },
    linkedin:  { enabled: false, title: '', desc: '' },
    facebook:  { enabled: false, title: '', desc: '' },
  },
  thumbPrompt: '',
  thumbUrl: '',
  // Passo 6 (Confirmar & Editar)
  editTrimIn: 0,
  editTrimOut: null,
  editSpeed: 1.0,
  editVolume: 80,
  editOverlayText: '',
  editOverlayPosition: 'end',
  editFilter: 'original',
  editBgMusic: 'none',
  editCaptions: [], // [{start, end, text}]
  editCaptionsEnabled: false,
  editCaptionFont: 'syne',
  editCaptionColor: 'white',
  // Legacy YouTube fields (mantidos para compatibilidade)
  ytTitle: '',
  ytDesc: '',
  ytTags: [],
  ytVisibility: 'public',
  ytChannel: 1,
  ytSchedule: 'now',
  ytDate: '',
  ytTime: '10:00',
};
```

- [ ] **Step 2: Substituir STEP_LABELS**

Localizar `const STEP_LABELS = ['Nicho', 'Roteiro', 'Voz', 'Visual', 'YouTube', 'Confirmar'];` e substituir por:

```js
const STEP_LABELS = ['Nicho', 'IA & Prod.', 'Roteiro', 'Voz + Visual', 'SEO & GEO', 'Confirmar'];
```

- [ ] **Step 3: Atualizar renderStep() dispatcher**

Localizar `function renderStep(n)` e substituir por:

```js
function renderStep(n) {
  const steps = [null, renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6];
  return steps[n] ? steps[n]() : '';
}
```

- [ ] **Step 4: Atualizar validateStep()**

Substituir `function validateStep()` por:

```js
function validateStep() {
  if (state.step === 1 && !state.niche) { window.toast('Selecione um nicho!', 'warning'); return false; }
  if (state.step === 1 && !state.topic.trim()) { window.toast('Informe o tópico!', 'warning'); return false; }
  if (state.step === 3 && !state.scriptGenerated) { window.toast('Gere o roteiro antes de continuar!', 'warning'); return false; }
  return true;
}
```

- [ ] **Step 5: Atualizar collectStep()**

Substituir `function collectStep()` por:

```js
function collectStep() {
  if (state.step === 3) {
    const ta = document.getElementById('script-ta');
    if (ta) state.script = ta.value;
  }
}
```

- [ ] **Step 6: Verificar no browser**

Abrir index.html → Criar Vídeo. O step indicator deve mostrar 6 passos com os novos labels. Console não deve ter erros.

- [ ] **Step 7: Commit**

```bash
git add views/create-video.js
git commit -m "feat: refactor wizard state and step labels for new 6-step structure"
```

---

## Task 3: Implementar renderStep2 — IA & Produção

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Adicionar renderStep2() após renderStep1()**

Localizar `/* ── Step 2: Script` e inserir antes:

```js
/* ── Step 2: IA & Produção ──────────────────────────── */
function renderStep2() {
  const { aiVideoProviders, aiThumbProviders, aiSeoLLMs } = window.DFData;
  const selProvider = aiVideoProviders.find(p => p.id === state.aiVideoProvider);
  const models = selProvider?.models || [];

  const costMap = { fal: '~$0.02/seg', runway: '~$0.05/seg', veo: '~$0.03/seg', heygen: '~$0.80/min' };

  return `
<div class="step-section">
  <div class="step-head">
    <h2 class="step-title">IA & <span class="grad-text">Produção</span></h2>
    <p class="step-sub">Escolha os provedores de IA para gerar vídeo, thumbnail e metadados</p>
  </div>

  <div class="ia-section">
    <label class="field-label">Provedor de Vídeo</label>
    <div class="ia-provider-grid">
      ${aiVideoProviders.map(p => `
        <div class="ia-card ${state.aiVideoProvider === p.id ? 'ia-selected' : ''}" data-video-provider="${p.id}">
          <span class="ia-icon">${p.icon}</span>
          <div class="ia-info">
            <div class="ia-name">${p.label}</div>
            <div class="ia-desc">${p.desc}</div>
          </div>
          <span class="ia-cost">${costMap[p.id] || ''}</span>
        </div>`).join('')}
    </div>
  </div>

  <div class="ia-row">
    <div class="ia-section" style="flex:1">
      <label class="field-label">Modelo</label>
      <select class="df-select" id="ai-model-select">
        ${models.map(m => `<option value="${m.id}" ${state.aiVideoModel === m.id ? 'selected' : ''}>${m.label}</option>`).join('')}
      </select>
    </div>
    <div class="ia-section" style="flex:1">
      <label class="field-label">Duração (seg)</label>
      <select class="df-select" id="ai-duration-select">
        ${[5,10,15,30,60].map(d => `<option value="${d}" ${state.aiVideoDuration === d ? 'selected' : ''}>${d}s</option>`).join('')}
      </select>
    </div>
    <div class="ia-section" style="flex:1">
      <label class="field-label">Proporção</label>
      <select class="df-select" id="ai-ratio-select">
        ${['16:9','9:16','1:1'].map(r => `<option value="${r}" ${state.aiVideoRatio === r ? 'selected' : ''}>${r}</option>`).join('')}
      </select>
    </div>
  </div>

  <div class="ia-section">
    <label class="field-label">Gerador de Thumbnail</label>
    <div class="ia-thumb-grid">
      ${aiThumbProviders.map(p => `
        <div class="ia-thumb-card ${state.aiThumbProvider === p.id ? 'ia-selected' : ''}" data-thumb-provider="${p.id}">
          <span class="ia-icon">${p.icon}</span>
          <span class="ia-name">${p.label}</span>
          ${p.id === 'canvas' ? '<span class="nav-badge">Offline</span>' : ''}
        </div>`).join('')}
    </div>
  </div>

  <div class="ia-section">
    <label class="field-label">LLM para SEO & GEO</label>
    <div class="ia-llm-grid">
      ${aiSeoLLMs.map(l => `
        <div class="ia-llm-card ${state.aiSeoLLM === l.id ? 'ia-selected' : ''}" data-llm="${l.id}">
          <span class="ia-icon">${l.icon}</span>
          <span class="ia-name">${l.label}</span>
        </div>`).join('')}
    </div>
  </div>

  <div class="ia-section">
    <label class="field-label">Status de API Keys</label>
    <div class="ia-keys-status">
      ${['anthropic','openai','gemini','fal','heygen','ideogram'].map(k => {
        const has = !!window.DFAi.getKey(k);
        return `<span class="key-badge ${has ? 'key-ok' : 'key-missing'}">${k}: ${has ? '✓' : '✗'}</span>`;
      }).join('')}
    </div>
    <p class="field-hint">Configure as chaves em Configurações → API Keys</p>
  </div>
</div>`;
}
```

- [ ] **Step 2: Adicionar estilos para os novos componentes ao renderStyles()**

Localizar a função `renderStyles()` e adicionar ao final do template CSS, antes do backtick de fechamento:

```css
/* IA & Produção */
.ia-provider-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:16px; }
.ia-card { display:flex; align-items:center; gap:12px; padding:14px; background:var(--bg-card); border:1px solid var(--border); border-radius:10px; cursor:pointer; transition:border-color .2s; }
.ia-card.ia-selected { border-color:var(--green); background:rgba(74,222,128,.06); }
.ia-icon { font-size:22px; flex-shrink:0; }
.ia-info { flex:1; }
.ia-name { font-size:13px; font-weight:600; color:var(--text); }
.ia-desc { font-size:11px; color:var(--text-muted); margin-top:2px; }
.ia-cost { font-size:10px; color:var(--yellow); font-family:var(--font-display); white-space:nowrap; }
.ia-thumb-grid, .ia-llm-grid { display:flex; gap:8px; flex-wrap:wrap; }
.ia-thumb-card, .ia-llm-card { display:flex; align-items:center; gap:6px; padding:8px 14px; background:var(--bg-card); border:1px solid var(--border); border-radius:8px; cursor:pointer; font-size:12px; color:var(--text-muted); transition:all .2s; }
.ia-thumb-card.ia-selected, .ia-llm-card.ia-selected { border-color:var(--green); color:var(--green); background:rgba(74,222,128,.06); }
.ia-row { display:flex; gap:12px; }
.ia-section { margin-bottom:18px; }
.ia-keys-status { display:flex; gap:6px; flex-wrap:wrap; margin-top:6px; }
.key-badge { padding:3px 10px; border-radius:4px; font-size:11px; font-family:var(--font-display); }
.key-ok { background:rgba(74,222,128,.15); border:1px solid rgba(74,222,128,.3); color:var(--green); }
.key-missing { background:rgba(239,68,68,.1); border:1px solid rgba(239,68,68,.3); color:#ef4444; }
```

- [ ] **Step 3: Adicionar event listeners para Step 2 no handleClick()**

Adicionar após o bloco `// Sugestão de tópico` (antes de `// Botão Gerar Script`):

```js
// IA Providers
const vp = e.target.closest('[data-video-provider]');
if (vp) {
  state.aiVideoProvider = vp.dataset.videoProvider;
  const provider = window.DFData.aiVideoProviders.find(p => p.id === state.aiVideoProvider);
  if (provider?.models[0]) state.aiVideoModel = provider.models[0].id;
  refreshContent(); return;
}
const tp = e.target.closest('[data-thumb-provider]');
if (tp) { state.aiThumbProvider = tp.dataset.thumbProvider; refreshContent(); return; }
const lp = e.target.closest('[data-llm]');
if (lp) { state.aiSeoLLM = lp.dataset.llm; refreshContent(); return; }
```

- [ ] **Step 4: Adicionar listeners de select para Step 2 no handleChange()**

Adicionar no início de `handleChange()`:

```js
if (e.target.id === 'ai-model-select')    state.aiVideoModel = e.target.value;
if (e.target.id === 'ai-duration-select') state.aiVideoDuration = parseInt(e.target.value);
if (e.target.id === 'ai-ratio-select')    state.aiVideoRatio = e.target.value;
```

- [ ] **Step 5: Verificar no browser**

Navegar para o wizard → avançar do Passo 1 para Passo 2. Deve mostrar 4 cards de provedor de vídeo, grid de thumbnails e LLMs. Clicar em cada um deve destacar a seleção.

- [ ] **Step 6: Commit**

```bash
git add views/create-video.js
git commit -m "feat: implement Step 2 IA & Producao with provider selection UI"
```

---

## Task 4: Renomear step antigo (Roteiro passa a ser Step 3)

**Files:**
- Modify: `views/create-video.js`

O roteiro já existe como `renderStep2()`. Precisamos renomeá-lo para `renderStep3()` (o novo Passo 2 foi inserido na Task 3).

- [ ] **Step 1: Renomear renderStep2 → renderStep3**

Localizar `/* ── Step 2: Script` e renomear a função:
```js
/* ── Step 3: Roteiro ────────────────────────────────── */
function renderStep3() {
```
O corpo da função permanece idêntico ao `renderStep2()` original.

- [ ] **Step 2: Adicionar botões de IA no renderStep3()**

Na div `.script-toolbar`, após os botões existentes, adicionar:

```js
<div class="script-ai-tools" id="script-ai-tools" ${!state.scriptGenerated ? 'style="display:none"' : ''}>
  <button class="btn btn-ghost btn-sm" id="btn-gen-hook">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
    ✦ Gerar Hook
  </button>
  <button class="btn btn-ghost btn-sm" id="btn-improve-script">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    ✦ Melhorar
  </button>
  <span class="retention-score" id="retention-score" style="display:none"></span>
</div>
```

- [ ] **Step 3: Adicionar handlers para botões de IA do roteiro no handleClick()**

```js
if (e.target.closest('#btn-gen-hook')) { generateHook(); return; }
if (e.target.closest('#btn-improve-script')) { improveScript(); return; }
```

- [ ] **Step 4: Implementar generateHook() e improveScript()**

Adicionar após a função `generateScript()`:

```js
async function generateHook() {
  const btn = document.getElementById('btn-gen-hook');
  if (btn) btn.textContent = 'Gerando...';
  try {
    const hook = await window.DFAi.callLLM(
      state.aiSeoLLM,
      `Crie uma abertura de gancho (hook) impactante para um vídeo sobre: "${state.topic}" no nicho de ${state.niche}. Máximo 3 frases. Retorne apenas o texto do hook, sem explicações.`
    );
    const ta = document.getElementById('script-ta');
    if (ta) {
      state.script = hook + '\n\n' + ta.value;
      ta.value = state.script;
    }
    window.toast('Hook gerado e inserido no início!', 'success');
  } catch (err) {
    window.toast('Erro ao gerar hook: ' + err.message, 'error');
  } finally {
    if (btn) btn.textContent = '✦ Gerar Hook';
  }
}

async function improveScript() {
  const ta = document.getElementById('script-ta');
  if (!ta || !ta.value.trim()) { window.toast('Escreva ou gere um roteiro primeiro!', 'warning'); return; }
  const btn = document.getElementById('btn-improve-script');
  if (btn) btn.textContent = 'Melhorando...';
  try {
    const improved = await window.DFAi.callLLM(
      state.aiSeoLLM,
      `Melhore o seguinte roteiro de vídeo para YouTube. Torne-o mais envolvente, com melhor ritmo e CTAs claros. Mantenha o idioma português. Retorne apenas o roteiro melhorado:\n\n${ta.value}`
    );
    state.script = improved;
    ta.value = improved;
    window.toast('Roteiro melhorado!', 'success');
  } catch (err) {
    window.toast('Erro ao melhorar roteiro: ' + err.message, 'error');
  } finally {
    if (btn) btn.textContent = '✦ Melhorar';
  }
}
```

- [ ] **Step 5: Verificar no browser**

Ir para Passo 3 → gerar roteiro → clicar em "✦ Melhorar". Deve mostrar spinner e atualizar o textarea.

- [ ] **Step 6: Commit**

```bash
git add views/create-video.js
git commit -m "feat: rename Step2->Step3 Roteiro and add AI hook/improve buttons"
```

---

## Task 5: Mesclar Voz + Visual no novo Step 4

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Remover renderStep3() e renderStep4() existentes e criar novo renderStep4()**

Localizar `/* ── Step 3: Voz` até o final de `renderStep4()` (linha ~436) e substituir tudo por:

```js
/* ── Step 4: Voz + Visual ───────────────────────────── */
function renderStep4() {
  return `
<div class="step-section">
  <div class="step-head">
    <h2 class="step-title">Voz & <span class="grad-text">Visual</span></h2>
    <p class="step-sub">Configure narração e estilo visual do vídeo</p>
  </div>

  <div class="tab4-nav">
    <button class="tab4-btn ${state.activeTab4 === 'voz' ? 'tab4-active' : ''}" data-tab4="voz">🎙️ Voz</button>
    <button class="tab4-btn ${state.activeTab4 === 'visual' ? 'tab4-active' : ''}" data-tab4="visual">🎨 Visual</button>
  </div>

  ${state.activeTab4 === 'voz' ? renderTab4Voz() : renderTab4Visual()}
</div>`;
}

function renderTab4Voz() {
  const nicheLabel = (window.DFData.aiVideoProviders || []);
  return `
<div class="voices-grid">
  ${VOICES.map(v => `
    <div class="voice-card ${state.voice === v.id ? 'voice-selected' : ''}" data-voice="${v.id}">
      <div class="voice-avatar">${v.name[0]}</div>
      <div class="voice-info">
        <div class="voice-name">${v.name}</div>
        <div class="voice-meta">${v.gender} · ${v.style}</div>
      </div>
      <div class="voice-bars ${state.voice === v.id ? 'bars-active' : ''}">
        ${v.bars.map(h => `<div class="bar" style="--bh:${h}px"></div>`).join('')}
      </div>
    </div>`).join('')}
</div>
<div class="voice-settings">
  <div class="voice-setting-row">
    <div class="voice-setting-group">
      <label class="field-label">Velocidade da Fala</label>
      <div class="slider-wrap">
        <span class="slider-min">0.75x</span>
        <input type="range" class="df-slider" id="voice-speed" min="75" max="150" step="5" value="${Math.round(state.voiceSpeed * 100)}">
        <span class="slider-max">1.5x</span>
        <span class="slider-val" id="speed-val">${state.voiceSpeed.toFixed(2)}x</span>
      </div>
    </div>
    <div class="voice-setting-group">
      <label class="field-label">Tom / Energia</label>
      <div class="tone-options">
        ${['calmo','neutro','energético','empolgado'].map(t => `
          <button class="tone-btn ${state.voiceTone === t ? 'tone-active' : ''}" data-tone="${t}">${t}</button>`).join('')}
      </div>
    </div>
  </div>
</div>`;
}

function renderTab4Visual() {
  return `
<div class="visual-section">
  <label class="field-label">Background</label>
  <div class="bg-grid">
    ${BG_PRESETS.map(bg => `
      <div class="bg-preset ${state.bgPreset === bg.id ? 'bg-selected' : ''}" data-bg="${bg.id}" style="background:${bg.css}">
        <span class="bg-label">${bg.label}</span>
        ${state.bgPreset === bg.id ? `<div class="bg-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></div>` : ''}
      </div>`).join('')}
  </div>
</div>
<div class="visual-section">
  <label class="field-label">Transições</label>
  <div class="transitions-grid">
    ${TRANSITIONS.map(t => `
      <button class="transition-btn ${state.transition === t.id ? 'trans-active' : ''}" data-trans="${t.id}">
        <span class="trans-icon">${t.icon}</span>
        <span>${t.label}</span>
      </button>`).join('')}
  </div>
</div>
<div class="visual-toggles">
  <div class="toggle-row">
    <div><div class="toggle-label">Legendas Automáticas</div><div class="toggle-sub">Sincronizadas com a narração</div></div>
    <label class="toggle-switch"><input type="checkbox" id="tog-captions" ${state.captions ? 'checked' : ''}><span class="toggle-track"><span class="toggle-thumb"></span></span></label>
  </div>
  <div class="toggle-row">
    <div><div class="toggle-label">Avatar de IA</div><div class="toggle-sub">Apresentador virtual gerado por IA</div></div>
    <label class="toggle-switch"><input type="checkbox" id="tog-avatar" ${state.avatar ? 'checked' : ''}><span class="toggle-track"><span class="toggle-thumb"></span></span></label>
  </div>
</div>`;
}
```

- [ ] **Step 2: Adicionar CSS das tabs ao renderStyles()**

```css
.tab4-nav { display:flex; gap:2px; background:var(--bg-card); border-radius:8px; padding:3px; margin-bottom:20px; }
.tab4-btn { flex:1; padding:8px; background:transparent; border:none; color:var(--text-muted); border-radius:6px; cursor:pointer; font-size:12px; font-family:var(--font-body); transition:all .2s; }
.tab4-btn.tab4-active { background:rgba(74,222,128,.12); color:var(--green); font-weight:600; }
```

- [ ] **Step 3: Adicionar handler de tab no handleClick()**

```js
const tab4 = e.target.closest('[data-tab4]');
if (tab4) { state.activeTab4 = tab4.dataset.tab4; refreshContent(); return; }
```

- [ ] **Step 4: Verificar no browser**

Ir para Passo 4. Deve mostrar botões "Voz" e "Visual". Clicar alterna entre as duas views preservando seleções.

- [ ] **Step 5: Commit**

```bash
git add views/create-video.js
git commit -m "feat: merge Voz+Visual into Step 4 with sub-tabs"
```

---

## Task 6: Implementar Step 5 — SEO por Plataforma

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Substituir renderStep5() por nova implementação**

Localizar `/* ── Step 5: YouTube` até o final de `renderStep5()` e substituir por:

```js
/* ── Step 5: SEO & GEO ──────────────────────────────── */
function renderStep5() {
  return `
<div class="step-section">
  <div class="step-head">
    <h2 class="step-title">SEO & <span class="grad-text">GEO</span></h2>
    <p class="step-sub">Otimize para buscadores tradicionais e motores de IA</p>
  </div>

  <div class="tab5-nav">
    <button class="tab5-btn ${state.activeTab5 === 'seo' ? 'tab5-active' : ''}" data-tab5="seo">📊 SEO por Plataforma</button>
    <button class="tab5-btn ${state.activeTab5 === 'geo' ? 'tab5-active' : ''}" data-tab5="geo">🌐 GEO para IAs</button>
    <button class="tab5-btn ${state.activeTab5 === 'thumb' ? 'tab5-active' : ''}" data-tab5="thumb">🖼️ Thumbnail</button>
  </div>

  ${state.activeTab5 === 'seo'   ? renderTab5Seo()   : ''}
  ${state.activeTab5 === 'geo'   ? renderTab5Geo()   : ''}
  ${state.activeTab5 === 'thumb' ? renderTab5Thumb() : ''}
</div>`;
}

function renderTab5Seo() {
  const platforms = [
    { id:'youtube',   icon:'▶', label:'YouTube',   color:'#ef4444' },
    { id:'instagram', icon:'📷', label:'Instagram', color:'#a855f7' },
    { id:'tiktok',    icon:'♪',  label:'TikTok',    color:'#ec4899' },
    { id:'linkedin',  icon:'💼', label:'LinkedIn',  color:'#3b82f6' },
    { id:'facebook',  icon:'👤', label:'Facebook',  color:'#60a5fa' },
  ];
  const score = calcSeoScore();
  const p = state.platforms[state.activePlatform];

  return `
<div class="seo-score-bar">
  <div class="seo-score-left">
    <span class="seo-score-label">Score SEO Global</span>
    <div class="seo-bar-track"><div class="seo-bar-fill" style="width:${score}%"></div></div>
  </div>
  <span class="seo-score-num">${score}/100</span>
</div>

<button class="btn btn-primary btn-sm seo-gen-all" id="btn-seo-gen-all">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
  ✦ Gerar todos os campos com IA
</button>

<div class="platform-tabs">
  ${platforms.map(pl => `
    <button class="platform-tab ${state.activePlatform === pl.id ? 'ptab-active' : ''}"
            data-platform="${pl.id}" style="--ptab-color:${pl.color}">
      ${pl.icon} ${pl.label}
    </button>`).join('')}
</div>

<div class="platform-fields">
  ${state.activePlatform === 'youtube' ? `
    <div class="field-group">
      <div class="field-label-row">
        <label class="field-label">Título</label>
        <span class="char-count">${(p.title||'').length}/100</span>
      </div>
      <input type="text" class="df-input" id="seo-title" value="${p.title||''}" maxlength="100" placeholder="Título otimizado para SEO...">
    </div>
    <div class="field-group">
      <label class="field-label">Descrição</label>
      <textarea class="df-textarea" id="seo-desc" rows="4" placeholder="Descrição com keywords...">${p.desc||''}</textarea>
    </div>
    <div class="field-group">
      <label class="field-label">Tags</label>
      <div class="tags-input-wrap" id="tags-wrap">
        ${(p.tags||[]).map(t => `<span class="tag-chip">${t}<button class="tag-remove" data-tag="${t}">×</button></span>`).join('')}
        <input type="text" class="tags-input" id="tag-input" placeholder="Enter para adicionar...">
      </div>
    </div>
  ` : `
    <div class="field-group">
      <div class="field-label-row">
        <label class="field-label">${['instagram','tiktok'].includes(state.activePlatform) ? 'Caption' : 'Título'}</label>
        <span class="char-count">${(p.title||p.caption||'').length}/${['instagram','tiktok'].includes(state.activePlatform) ? 2200 : 200}</span>
      </div>
      <textarea class="df-textarea" id="seo-caption" rows="3" placeholder="Texto para ${state.activePlatform}...">${p.caption||p.title||''}</textarea>
    </div>
    <div class="field-group">
      <label class="field-label">Hashtags</label>
      <div class="tags-input-wrap" id="tags-wrap">
        ${(p.hashtags||p.tags||[]).map(t => `<span class="tag-chip">#${t}<button class="tag-remove" data-tag="${t}">×</button></span>`).join('')}
        <input type="text" class="tags-input" id="tag-input" placeholder="sem o # — Enter para adicionar...">
      </div>
    </div>
  `}
</div>

<div class="yt-row-2" style="margin-top:16px">
  <div class="field-group">
    <label class="field-label">Canal</label>
    <select class="df-select" id="yt-channel">
      ${(window.DFData.channels||[]).map(c => `<option value="${c.id}" ${state.ytChannel === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
    </select>
  </div>
  <div class="field-group">
    <label class="field-label">Visibilidade</label>
    <select class="df-select" id="yt-visibility">
      <option value="public" ${state.ytVisibility==='public'?'selected':''}>🌍 Público</option>
      <option value="unlisted" ${state.ytVisibility==='unlisted'?'selected':''}>🔗 Não listado</option>
      <option value="private" ${state.ytVisibility==='private'?'selected':''}>🔒 Privado</option>
    </select>
  </div>
</div>`;
}

function calcSeoScore() {
  let score = 0;
  const yt = state.platforms.youtube;
  if ((yt.title||'').length > 30)  score += 25;
  if ((yt.title||'').length > 50)  score += 10;
  if ((yt.desc||'').length > 100)  score += 20;
  if ((yt.desc||'').length > 300)  score += 10;
  if ((yt.tags||[]).length >= 5)   score += 15;
  if ((yt.tags||[]).length >= 10)  score += 10;
  if (state.platforms.instagram.caption) score += 5;
  if (state.platforms.tiktok.caption)    score += 5;
  return Math.min(score, 100);
}
```

- [ ] **Step 2: Adicionar CSS do SEO ao renderStyles()**

```css
.seo-score-bar { display:flex; align-items:center; gap:14px; background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:12px 14px; margin-bottom:14px; }
.seo-score-left { flex:1; }
.seo-score-label { font-size:11px; color:var(--text-muted); display:block; margin-bottom:5px; }
.seo-bar-track { height:6px; background:rgba(255,255,255,.06); border-radius:3px; }
.seo-bar-fill { height:6px; background:linear-gradient(90deg,var(--green),var(--yellow)); border-radius:3px; transition:width .4s; }
.seo-score-num { font-size:18px; font-weight:700; color:var(--green); font-family:var(--font-display); white-space:nowrap; }
.seo-gen-all { width:100%; margin-bottom:14px; justify-content:center; }
.tab5-nav { display:flex; gap:2px; background:var(--bg-card); border-radius:8px; padding:3px; margin-bottom:16px; }
.tab5-btn { flex:1; padding:8px 6px; background:transparent; border:none; color:var(--text-muted); border-radius:6px; cursor:pointer; font-size:11px; font-family:var(--font-body); transition:all .2s; }
.tab5-btn.tab5-active { background:rgba(74,222,128,.12); color:var(--green); font-weight:600; }
.platform-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px; }
.platform-tab { padding:5px 12px; border-radius:20px; border:1px solid var(--border); background:var(--bg-card); color:var(--text-muted); font-size:11px; cursor:pointer; transition:all .2s; }
.platform-tab.ptab-active { border-color:var(--ptab-color,var(--green)); color:var(--ptab-color,var(--green)); background:rgba(255,255,255,.04); }
.field-label-row { display:flex; justify-content:space-between; margin-bottom:4px; }
```

- [ ] **Step 3: Adicionar handlers de SEO no handleClick() e handleInput()**

No `handleClick()`, após os handlers de Step 2:
```js
const tab5 = e.target.closest('[data-tab5]');
if (tab5) { state.activeTab5 = tab5.dataset.tab5; refreshContent(); return; }

const ptab = e.target.closest('[data-platform]');
if (ptab) { state.activePlatform = ptab.dataset.platform; refreshContent(); return; }

if (e.target.closest('#btn-seo-gen-all')) { generateAllSeo(); return; }
```

No `handleInput()`, adicionar:
```js
if (e.target.id === 'seo-title') {
  state.platforms[state.activePlatform].title = e.target.value;
  const c = e.target.parentElement.querySelector('.char-count');
  if (c) c.textContent = `${e.target.value.length}/100`;
}
if (e.target.id === 'seo-desc')    state.platforms[state.activePlatform].desc = e.target.value;
if (e.target.id === 'seo-caption') {
  const p = state.platforms[state.activePlatform];
  if ('caption' in p) p.caption = e.target.value; else p.title = e.target.value;
}
```

- [ ] **Step 4: Implementar generateAllSeo()**

```js
async function generateAllSeo() {
  const btn = document.getElementById('btn-seo-gen-all');
  if (btn) { btn.disabled = true; btn.textContent = '✦ Gerando...'; }
  try {
    const prompt = `Você é especialista em SEO para redes sociais. Com base no roteiro abaixo sobre "${state.topic}" (nicho: ${state.niche}), gere metadados otimizados.

Retorne APENAS um JSON válido com esta estrutura exata:
{
  "youtube": { "title": "...", "desc": "...", "tags": ["tag1","tag2",...] },
  "instagram": { "caption": "...", "hashtags": ["hashtag1",...] },
  "tiktok": { "caption": "...", "hashtags": ["hashtag1",...] },
  "linkedin": { "title": "...", "desc": "..." },
  "facebook": { "title": "...", "desc": "..." }
}

Regras: YouTube título max 100 chars, descrição com keywords no início, mínimo 10 tags.
Instagram/TikTok: caption engajante + 20-30 hashtags relevantes.

Roteiro:
${state.script.slice(0, 1500)}`;

    const raw = await window.DFAi.callLLM(state.aiSeoLLM, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Resposta não contém JSON válido');
    const data = JSON.parse(jsonMatch[0]);

    if (data.youtube)   Object.assign(state.platforms.youtube,   data.youtube);
    if (data.instagram) Object.assign(state.platforms.instagram, data.instagram);
    if (data.tiktok)    Object.assign(state.platforms.tiktok,    data.tiktok);
    if (data.linkedin)  Object.assign(state.platforms.linkedin,  data.linkedin);
    if (data.facebook)  Object.assign(state.platforms.facebook,  data.facebook);

    // Sync legacy fields
    state.ytTitle = state.platforms.youtube.title;
    state.ytDesc  = state.platforms.youtube.desc;
    state.ytTags  = state.platforms.youtube.tags;

    refreshContent();
    window.toast('Metadados SEO gerados para todas as plataformas!', 'success');
  } catch (err) {
    window.toast('Erro ao gerar SEO: ' + err.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> ✦ Gerar todos os campos com IA'; }
  }
}
```

- [ ] **Step 5: Verificar no browser**

Passo 5 → clicar "Gerar todos os campos com IA" com key do Anthropic configurada → campos preenchidos em todas as plataformas.

- [ ] **Step 6: Commit**

```bash
git add views/create-video.js
git commit -m "feat: implement Step 5 SEO tab with platform fields and AI generation"
```

---

## Task 7: Implementar Step 5 — GEO para IAs

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Implementar renderTab5Geo()**

Adicionar após `calcSeoScore()`:

```js
function renderTab5Geo() {
  const engines = window.DFData.geoEngines || [];
  return `
<div class="geo-section">
  <label class="field-label">Motores de Busca IA Alvo</label>
  <div class="geo-engines">
    ${engines.map(e => `
      <button class="geo-engine-btn ${state.geoEngines.includes(e.id) ? 'geo-engine-active' : ''}" data-engine="${e.id}">
        ${state.geoEngines.includes(e.id) ? '✓' : '○'} ${e.label}
      </button>`).join('')}
  </div>
</div>

<div class="geo-section">
  <label class="field-label">GEO Local (opcional)</label>
  <input type="text" class="df-input" id="geo-target" value="${state.geoTarget}" placeholder="Ex: São Paulo, Brasil">
</div>

<button class="btn btn-primary btn-sm" id="btn-geo-gen" style="margin-bottom:16px">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
  ✦ Gerar GEO completo com IA
</button>

<div class="geo-section">
  <label class="field-label">Entidades Semânticas <span class="badge-ai">✦ IA</span></label>
  <div class="geo-entities">
    ${state.geoEntities.length
      ? state.geoEntities.map(e => `<span class="entity-chip">${e}</span>`).join('')
      : '<span class="field-hint">Clique em "Gerar GEO" para extrair entidades do roteiro</span>'}
  </div>
</div>

<div class="geo-section">
  <label class="field-label">Pares Q&A para Snippets <span class="badge-ai">✦ IA</span></label>
  <div class="geo-qa-list">
    ${state.geoQA.length
      ? state.geoQA.map((qa, i) => `
          <div class="qa-item">
            <div class="qa-q">❓ ${qa.q}</div>
            <div class="qa-a">${qa.a}</div>
          </div>`).join('')
      : '<span class="field-hint">Clique em "Gerar GEO" para criar os pares Q&A</span>'}
  </div>
</div>

<div class="geo-section">
  <label class="field-label">Fatos Citáveis <span class="badge-ai">✦ IA</span></label>
  <div class="geo-facts-list">
    ${state.geoFacts.length
      ? state.geoFacts.map(f => `<div class="fact-item">📌 ${f}</div>`).join('')
      : '<span class="field-hint">Clique em "Gerar GEO" para extrair fatos citáveis</span>'}
  </div>
</div>

<div class="geo-section">
  <label class="field-label">Schema VideoObject (JSON-LD) <span class="badge-ai">✦ Auto</span></label>
  <textarea class="df-textarea df-mono" id="geo-schema" rows="4" readonly>${state.geoSchema}</textarea>
</div>`;
}
```

- [ ] **Step 2: Adicionar CSS do GEO ao renderStyles()**

```css
.geo-section { margin-bottom:18px; }
.geo-engines { display:flex; gap:8px; flex-wrap:wrap; margin-top:6px; }
.geo-engine-btn { padding:5px 14px; border-radius:20px; border:1px solid var(--border); background:var(--bg-card); color:var(--text-muted); font-size:12px; cursor:pointer; transition:all .2s; }
.geo-engine-btn.geo-engine-active { border-color:var(--green); color:var(--green); background:rgba(74,222,128,.08); }
.badge-ai { font-size:10px; color:var(--green); font-weight:400; margin-left:6px; }
.geo-entities { display:flex; gap:6px; flex-wrap:wrap; margin-top:6px; min-height:28px; }
.entity-chip { background:rgba(96,165,250,.12); border:1px solid rgba(96,165,250,.3); border-radius:4px; padding:2px 8px; font-size:11px; color:#60a5fa; }
.geo-qa-list, .geo-facts-list { display:flex; flex-direction:column; gap:8px; margin-top:6px; }
.qa-item { background:var(--bg-card); border-left:2px solid var(--green); padding:8px 12px; border-radius:0 6px 6px 0; }
.qa-q { font-size:12px; color:var(--yellow); margin-bottom:3px; }
.qa-a { font-size:11px; color:var(--text-muted); }
.fact-item { background:var(--bg-card); border:1px solid var(--border); border-radius:6px; padding:7px 12px; font-size:12px; color:var(--text); }
.df-mono { font-family: monospace; font-size:11px; }
```

- [ ] **Step 3: Adicionar handlers de GEO no handleClick() e handleInput()**

No `handleClick()`:
```js
const eng = e.target.closest('[data-engine]');
if (eng) {
  const id = eng.dataset.engine;
  if (state.geoEngines.includes(id)) state.geoEngines = state.geoEngines.filter(x => x !== id);
  else state.geoEngines.push(id);
  refreshContent(); return;
}
if (e.target.closest('#btn-geo-gen')) { generateGeo(); return; }
```

No `handleInput()`:
```js
if (e.target.id === 'geo-target') state.geoTarget = e.target.value;
```

- [ ] **Step 4: Implementar generateGeo()**

```js
async function generateGeo() {
  const btn = document.getElementById('btn-geo-gen');
  if (btn) { btn.disabled = true; btn.textContent = 'Gerando...'; }
  try {
    const geoStr = state.geoTarget ? ` Foco geográfico: ${state.geoTarget}.` : '';
    const prompt = `Analise o roteiro de vídeo abaixo e retorne APENAS um JSON com esta estrutura:
{
  "entities": ["entidade1", "entidade2", ...],
  "qa": [{"q": "pergunta", "a": "resposta curta"}, ...],
  "facts": ["fato citável 1", "fato citável 2", ...],
  "thumbPrompt": "prompt em inglês para gerar thumbnail no estilo YouTube, alta qualidade, 1280x720"
}

Regras: 5-8 entidades semânticas (conceitos, pessoas, lugares). 3-5 pares Q&A que o vídeo responde. 3-5 fatos/estatísticas mencionados. Thumb prompt em inglês detalhado.${geoStr}

Roteiro: ${state.script.slice(0,2000)}`;

    const raw = await window.DFAi.callLLM(state.aiSeoLLM, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('JSON não encontrado na resposta');
    const data = JSON.parse(jsonMatch[0]);

    state.geoEntities = data.entities || [];
    state.geoQA       = data.qa || [];
    state.geoFacts    = data.facts || [];
    if (data.thumbPrompt) state.thumbPrompt = data.thumbPrompt;

    // Gerar schema VideoObject
    const ytTitle = state.platforms.youtube.title || state.topic;
    const ytDesc  = state.platforms.youtube.desc  || '';
    state.geoSchema = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: ytTitle,
      description: ytDesc,
      keywords: state.platforms.youtube.tags?.join(', ') || '',
      about: state.geoEntities.map(e => ({ '@type': 'Thing', name: e })),
    }, null, 2);

    refreshContent();
    window.toast('GEO gerado com sucesso!', 'success');
  } catch (err) {
    window.toast('Erro ao gerar GEO: ' + err.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> ✦ Gerar GEO completo com IA'; }
  }
}
```

- [ ] **Step 5: Verificar no browser**

Passo 5 → aba GEO → clicar "Gerar GEO" → entidades, Q&A, fatos e schema devem aparecer.

- [ ] **Step 6: Commit**

```bash
git add views/create-video.js
git commit -m "feat: implement Step 5 GEO tab with AI entity extraction and Q&A generation"
```

---

## Task 8: Implementar Step 5 — Thumbnail

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Implementar renderTab5Thumb()**

```js
function renderTab5Thumb() {
  const providers = window.DFData.aiThumbProviders || [];
  return `
<div class="geo-section">
  <label class="field-label">Modo de Geração</label>
  <div class="ia-thumb-grid" style="margin-top:6px">
    ${providers.map(p => `
      <div class="ia-thumb-card ${state.aiThumbProvider === p.id ? 'ia-selected' : ''}" data-thumb-provider="${p.id}">
        <span class="ia-icon">${p.icon}</span>
        <span class="ia-name">${p.label}</span>
        ${p.id === 'canvas' ? '<span class="nav-badge">Offline</span>' : ''}
      </div>`).join('')}
  </div>
</div>

<div class="geo-section">
  <div class="field-label-row">
    <label class="field-label">Prompt da Thumbnail</label>
    ${state.thumbPrompt ? '<span class="badge-ai">✦ Gerado pelo GEO</span>' : ''}
  </div>
  <textarea class="df-textarea" id="thumb-prompt" rows="3"
    placeholder="Descreva a thumbnail em inglês para melhor resultado...">${state.thumbPrompt}</textarea>
</div>

<div style="display:flex;gap:8px;margin-bottom:14px">
  <button class="btn btn-primary" id="btn-gen-thumb" style="flex:1">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    ✦ Gerar Thumbnail
  </button>
  <label class="btn btn-ghost" style="cursor:pointer">
    Upload Manual
    <input type="file" accept="image/*" id="thumb-upload" style="display:none">
  </label>
</div>

<div class="thumb-preview" id="thumb-preview">
  ${state.thumbUrl
    ? `<img src="${state.thumbUrl}" alt="Thumbnail" style="width:100%;border-radius:8px;border:1px solid var(--border)">`
    : '<span class="field-hint">Preview da thumbnail aparece aqui após geração</span>'}
</div>`;
}
```

- [ ] **Step 2: Adicionar CSS da thumbnail ao renderStyles()**

```css
.thumb-preview { background:var(--bg-card); border:1px dashed var(--border); border-radius:8px; min-height:80px; display:flex; align-items:center; justify-content:center; padding:12px; }
```

- [ ] **Step 3: Adicionar handlers de thumbnail no handleClick() e handleInput()**

No `handleClick()`:
```js
if (e.target.closest('#btn-gen-thumb')) { generateThumbnail(); return; }
```

No `handleInput()`:
```js
if (e.target.id === 'thumb-prompt') state.thumbPrompt = e.target.value;
```

No `handleChange()`:
```js
if (e.target.id === 'thumb-upload' && e.target.files[0]) {
  const url = URL.createObjectURL(e.target.files[0]);
  state.thumbUrl = url;
  const prev = document.getElementById('thumb-preview');
  if (prev) prev.innerHTML = `<img src="${url}" alt="Thumbnail" style="width:100%;border-radius:8px">`;
}
```

- [ ] **Step 4: Implementar generateThumbnail()**

```js
async function generateThumbnail() {
  if (!state.thumbPrompt.trim()) {
    window.toast('Informe o prompt da thumbnail!', 'warning'); return;
  }
  const btn = document.getElementById('btn-gen-thumb');
  if (btn) { btn.disabled = true; btn.textContent = 'Gerando...'; }
  try {
    const url = await window.DFAi.generateThumbnail(state.aiThumbProvider, state.thumbPrompt);
    if (!url) {
      window.toast('Canvas Design: o agente irá gerar a thumbnail como .png no diretório do projeto.', 'success');
      return;
    }
    state.thumbUrl = url;
    const prev = document.getElementById('thumb-preview');
    if (prev) prev.innerHTML = `<img src="${url}" alt="Thumbnail" style="width:100%;border-radius:8px;border:1px solid var(--border)">`;
    window.toast('Thumbnail gerada!', 'success');
  } catch (err) {
    window.toast('Erro ao gerar thumbnail: ' + err.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> ✦ Gerar Thumbnail'; }
  }
}
```

- [ ] **Step 5: Verificar no browser**

Passo 5 → aba Thumbnail → inserir prompt → clicar gerar (com key fal.ai) → imagem aparece no preview.

- [ ] **Step 6: Commit**

```bash
git add views/create-video.js
git commit -m "feat: implement Step 5 Thumbnail tab with AI image generation and upload"
```

---

## Task 9: Implementar Step 6 — Player de Vídeo + Editor

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Substituir renderStep6() por nova implementação**

Localizar `/* ── Step 6: Confirmar` e substituir `renderStep6()` inteiramente por:

```js
/* ── Step 6: Confirmar & Editar ─────────────────────── */
function renderStep6() {
  const niche   = NICHES.find(n => n.id === state.niche);
  const voice   = VOICES.find(v => v.id === state.voice);
  const channel = (window.DFData.channels||[]).find(c => c.id === state.ytChannel);
  const score   = calcSeoScore();
  const duration = state.editTrimOut || state.aiVideoDuration;
  const trimIn   = state.editTrimIn || 0;

  return `
<div class="step-section step6-layout">
  <div class="step-head">
    <h2 class="step-title">Confirmar & <span class="grad-text">Editar</span></h2>
    <p class="step-sub">Revise o vídeo gerado e faça ajustes antes de enviar</p>
  </div>

  <div class="editor-grid">

    <!-- Coluna esquerda: player -->
    <div class="editor-player-col">
      <div class="field-label" style="margin-bottom:8px">PRÉVIA DO VÍDEO</div>
      <div class="video-player-wrap" id="video-player-wrap">
        ${state.aiVideoUrl
          ? `<video id="preview-video" src="${state.aiVideoUrl}" style="width:100%;border-radius:8px;border:1px solid var(--border)" preload="metadata"></video>`
          : `<div class="video-placeholder">
               ${state.aiVideoStatus === 'generating'
                 ? '<div class="gen-spinner"></div><p style="color:var(--text-muted);font-size:12px;margin-top:10px">Gerando vídeo...</p>'
                 : '<p style="color:var(--text-muted);font-size:12px">Vídeo será gerado ao processar</p>'}
             </div>`}
      </div>

      ${state.aiVideoUrl ? `
      <!-- Controles custom -->
      <div class="video-controls" id="video-controls">
        <div class="vc-progress" id="vc-progress">
          <div class="vc-progress-fill" id="vc-progress-fill" style="width:0%"></div>
        </div>
        <div class="vc-row">
          <button class="vc-btn" id="vc-play">▶</button>
          <span class="vc-time" id="vc-time">0:00 / ${Math.floor(duration/60)}:${String(duration%60).padStart(2,'0')}</span>
          <div style="flex:1"></div>
          <button class="vc-btn" id="vc-mute">🔊</button>
          <button class="vc-btn" id="vc-full">⛶</button>
        </div>
      </div>

      <!-- Timeline de corte -->
      <div class="trim-timeline">
        <div class="field-label" style="margin-bottom:6px;font-size:10px">CORTE — arraste os marcadores</div>
        <div class="trim-track" id="trim-track">
          <div class="trim-waveform">${Array.from({length:40}, (_,i) => `<div class="trim-bar" style="height:${8+Math.random()*14|0}px"></div>`).join('')}</div>
          <div class="trim-in-marker"  id="trim-in"  style="left:${(trimIn/duration)*100}%"  data-marker="in"></div>
          <div class="trim-out-marker" id="trim-out" style="left:${((state.editTrimOut||duration)/duration)*100}%" data-marker="out"></div>
        </div>
        <div class="trim-labels">
          <span>IN: ${trimIn}s</span>
          <span>duração: ${(state.editTrimOut||duration) - trimIn}s</span>
          <span>OUT: ${state.editTrimOut||duration}s</span>
        </div>
      </div>` : ''}

      <!-- Captions com IA -->
      <div class="editor-section">
        <div class="editor-section-head">
          <span class="field-label">Legendas com IA</span>
          <label class="toggle-switch" style="transform:scale(.8)">
            <input type="checkbox" id="tog-edit-captions" ${state.editCaptionsEnabled ? 'checked' : ''}>
            <span class="toggle-track"><span class="toggle-thumb"></span></span>
          </label>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn btn-ghost btn-sm" id="btn-gen-captions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            ✦ Gerar Legendas
          </button>
          ${state.editCaptions.length ? `<span class="badge badge-green">${state.editCaptions.length} cues</span>` : ''}
        </div>
        ${state.editCaptions.length ? `
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
          <span class="field-label" style="width:100%;margin-bottom:2px">Estilo:</span>
          ${['syne','orbitron'].map(f => `<button class="tone-btn ${state.editCaptionFont===f?'tone-active':''}" data-cap-font="${f}">${f}</button>`).join('')}
          ${['white','yellow','green'].map(c => `<button class="tone-btn ${state.editCaptionColor===c?'tone-active':''}" data-cap-color="${c}" style="text-transform:capitalize">${c}</button>`).join('')}
        </div>` : ''}
      </div>
    </div>

    <!-- Coluna direita: controles de edição -->
    <div class="editor-controls-col">
      <div class="field-label" style="margin-bottom:12px">EDIÇÕES BÁSICAS</div>

      <div class="editor-section">
        <label class="field-label" style="font-size:10px">VELOCIDADE</label>
        <div class="speed-btns">
          ${[0.5,0.75,1,1.25,1.5].map(s => `
            <button class="speed-btn ${state.editSpeed===s?'speed-active':''}" data-speed="${s}">${s}×</button>`).join('')}
        </div>
      </div>

      <div class="editor-section">
        <div class="field-label-row" style="margin-bottom:4px">
          <label class="field-label" style="font-size:10px">VOLUME</label>
          <span style="font-size:10px;color:var(--green)">${state.editVolume}%</span>
        </div>
        <input type="range" class="df-slider" id="edit-volume" min="0" max="100" value="${state.editVolume}">
      </div>

      <div class="editor-section">
        <label class="field-label" style="font-size:10px">TEXTO SOBREPOSTO</label>
        <input type="text" class="df-input" id="edit-overlay" value="${state.editOverlayText}" placeholder="Ex: Link na bio, inscreva-se...">
        <div class="speed-btns" style="margin-top:6px">
          ${['início','fim','personalizado'].map(p => `
            <button class="speed-btn ${state.editOverlayPosition===p?'speed-active':''}" data-overlay-pos="${p}" style="font-size:10px">${p}</button>`).join('')}
        </div>
      </div>

      <div class="editor-section">
        <label class="field-label" style="font-size:10px">FILTRO VISUAL</label>
        <div class="speed-btns">
          ${['original','cinematic','vibrant','dark'].map(f => `
            <button class="speed-btn ${state.editFilter===f?'speed-active':''}" data-filter="${f}">${f}</button>`).join('')}
        </div>
      </div>

      <div class="editor-section">
        <label class="field-label" style="font-size:10px">MÚSICA DE FUNDO</label>
        <select class="df-select" id="edit-music">
          ${(window.DFData.bgMusicTracks||[]).map(t => `<option value="${t.id}" ${state.editBgMusic===t.id?'selected':''}>${t.label}</option>`).join('')}
        </select>
      </div>

      <!-- Resumo do job -->
      <div class="confirm-chips">
        <span class="key-badge key-ok">▶ ${state.aiVideoProvider}</span>
        <span class="key-badge key-ok">🖼 ${state.aiThumbProvider}</span>
        <span class="key-badge key-ok">📊 SEO ${score}/100</span>
        <span class="key-badge key-ok">🌐 GEO: ${state.geoEngines.length} motores</span>
        ${state.editCaptionsEnabled ? '<span class="key-badge key-ok">💬 Legendas</span>' : ''}
      </div>
    </div>
  </div>

  <div class="confirm-cta">
    <div class="confirm-estimate">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      Tempo estimado: <strong>8–15 minutos</strong>
    </div>
    <div class="confirm-credits">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
      Créditos: <strong class="grad-text">150 créditos</strong>
    </div>
  </div>
</div>`;
}
```

- [ ] **Step 2: Adicionar CSS do editor ao renderStyles()**

```css
.editor-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
.editor-player-col, .editor-controls-col { display:flex; flex-direction:column; gap:0; }
.video-player-wrap { background:#000; border-radius:8px; aspect-ratio:16/9; display:flex; align-items:center; justify-content:center; overflow:hidden; margin-bottom:8px; }
.video-placeholder { display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; }
.video-controls { background:var(--bg-card); border:1px solid var(--border); border-radius:0 0 8px 8px; padding:8px; margin-top:-2px; }
.vc-progress { height:4px; background:rgba(255,255,255,.08); border-radius:2px; cursor:pointer; margin-bottom:6px; }
.vc-progress-fill { height:4px; background:var(--green); border-radius:2px; transition:width .1s; }
.vc-row { display:flex; align-items:center; gap:8px; }
.vc-btn { background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:14px; padding:2px 4px; }
.vc-time { font-size:11px; color:var(--text-muted); font-family:monospace; }
.trim-timeline { background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:10px; margin-top:8px; }
.trim-track { height:36px; background:var(--bg-deep); border-radius:4px; position:relative; overflow:hidden; margin:4px 0; }
.trim-waveform { display:flex; align-items:center; gap:1px; height:100%; padding:4px; }
.trim-bar { flex:1; background:rgba(74,222,128,.35); border-radius:1px; min-width:2px; }
.trim-in-marker, .trim-out-marker { position:absolute; top:0; width:3px; height:100%; background:var(--yellow); cursor:ew-resize; }
.trim-labels { display:flex; justify-content:space-between; font-size:10px; color:var(--yellow); margin-top:4px; }
.editor-section { background:var(--bg-card); border:1px solid var(--border); border-radius:8px; padding:10px; margin-bottom:8px; }
.editor-section-head { display:flex; justify-content:space-between; align-items:center; }
.speed-btns { display:flex; gap:4px; flex-wrap:wrap; margin-top:4px; }
.speed-btn { padding:4px 10px; background:var(--bg-deep); border:1px solid var(--border); border-radius:4px; color:var(--text-muted); font-size:11px; cursor:pointer; }
.speed-btn.speed-active { background:rgba(74,222,128,.12); border-color:var(--green); color:var(--green); }
.confirm-chips { display:flex; gap:6px; flex-wrap:wrap; margin-top:auto; padding-top:12px; }
```

- [ ] **Step 3: Adicionar handlers do editor em handleClick()**

```js
// Editor Step 6
const spd = e.target.closest('[data-speed]');
if (spd) {
  state.editSpeed = parseFloat(spd.dataset.speed);
  const v = document.getElementById('preview-video');
  if (v) v.playbackRate = state.editSpeed;
  refreshContent(); return;
}
const flt = e.target.closest('[data-filter]');
if (flt) {
  state.editFilter = flt.dataset.filter;
  const filterMap = { original:'none', cinematic:'contrast(1.1) saturate(0.85) sepia(0.1)', vibrant:'saturate(1.4) contrast(1.05)', dark:'brightness(0.8) contrast(1.2)' };
  const v = document.getElementById('preview-video');
  if (v) v.style.filter = filterMap[state.editFilter] || 'none';
  refreshContent(); return;
}
const ovp = e.target.closest('[data-overlay-pos]');
if (ovp) { state.editOverlayPosition = ovp.dataset.overlayPos; refreshContent(); return; }
const capFont = e.target.closest('[data-cap-font]');
if (capFont) { state.editCaptionFont = capFont.dataset.capFont; refreshContent(); return; }
const capColor = e.target.closest('[data-cap-color]');
if (capColor) { state.editCaptionColor = capColor.dataset.capColor; refreshContent(); return; }
if (e.target.closest('#btn-gen-captions')) { generateCaptions(); return; }
if (e.target.closest('#vc-play')) { toggleVideoPlay(); return; }
```

No `handleInput()`:
```js
if (e.target.id === 'edit-volume') {
  state.editVolume = parseInt(e.target.value);
  const v = document.getElementById('preview-video');
  if (v) v.volume = state.editVolume / 100;
  const lbl = e.target.parentElement.querySelector('span[style]');
  if (lbl) lbl.textContent = `${state.editVolume}%`;
}
if (e.target.id === 'edit-overlay') state.editOverlayText = e.target.value;
```

No `handleChange()`:
```js
if (e.target.id === 'edit-music')       state.editBgMusic = e.target.value;
if (e.target.id === 'tog-edit-captions') {
  state.editCaptionsEnabled = e.target.checked;
  refreshContent();
}
```

- [ ] **Step 4: Implementar toggleVideoPlay()**

```js
function toggleVideoPlay() {
  const v = document.getElementById('preview-video');
  const btn = document.getElementById('vc-play');
  if (!v) return;
  if (v.paused) {
    v.play();
    if (btn) btn.textContent = '⏸';
    v.ontimeupdate = () => {
      const pct = (v.currentTime / v.duration) * 100;
      const fill = document.getElementById('vc-progress-fill');
      if (fill) fill.style.width = pct + '%';
      const time = document.getElementById('vc-time');
      if (time) {
        const cur = Math.floor(v.currentTime);
        const tot = Math.floor(v.duration || 0);
        time.textContent = `${Math.floor(cur/60)}:${String(cur%60).padStart(2,'0')} / ${Math.floor(tot/60)}:${String(tot%60).padStart(2,'0')}`;
      }
      // Legendas overlay
      if (state.editCaptionsEnabled && state.editCaptions.length) {
        const cur2 = v.currentTime;
        const cue = state.editCaptions.find(c => cur2 >= c.start && cur2 <= c.end);
        let ov = document.getElementById('caption-overlay');
        if (!ov) {
          ov = document.createElement('div');
          ov.id = 'caption-overlay';
          ov.style.cssText = `position:absolute;bottom:40px;left:0;right:0;text-align:center;pointer-events:none;z-index:10;`;
          const wrap = document.getElementById('video-player-wrap');
          if (wrap) { wrap.style.position = 'relative'; wrap.appendChild(ov); }
        }
        ov.innerHTML = cue ? `<span style="background:rgba(0,0,0,.7);color:${state.editCaptionColor};font-family:${state.editCaptionFont==='orbitron'?'Orbitron':'Syne'},sans-serif;font-size:14px;padding:3px 10px;border-radius:4px">${cue.text}</span>` : '';
      }
    };
  } else {
    v.pause();
    if (btn) btn.textContent = '▶';
  }
}
```

- [ ] **Step 5: Verificar no browser**

Passo 6 deve mostrar player (placeholder se sem vídeo), controles de edição, e chips de resumo. Clicar nos botões de velocidade/filtro deve atualizar o estado.

- [ ] **Step 6: Commit**

```bash
git add views/create-video.js
git commit -m "feat: implement Step 6 video player and editor controls"
```

---

## Task 10: Implementar geração de legendas com IA

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Implementar generateCaptions()**

Adicionar após `generateThumbnail()`:

```js
async function generateCaptions() {
  if (!state.script.trim()) { window.toast('Gere o roteiro antes de criar legendas!', 'warning'); return; }
  const btn = document.getElementById('btn-gen-captions');
  if (btn) { btn.disabled = true; btn.textContent = 'Gerando legendas...'; }
  try {
    const duration = state.editTrimOut || state.aiVideoDuration || 60;
    const wordCount = state.script.trim().split(/\s+/).length;
    const prompt = `Divida o roteiro abaixo em legendas para um vídeo de ${duration} segundos.
Distribua os cues proporcionalmente ao longo do tempo total.
Retorne APENAS um array JSON: [{"start": 0, "end": 3.5, "text": "Texto da legenda"}, ...]
Máximo 7 palavras por cue. Cubra todo o roteiro de forma sequencial.

Roteiro:
${state.script}`;

    const raw = await window.DFAi.callLLM(state.aiSeoLLM, prompt);
    const arrMatch = raw.match(/\[[\s\S]*\]/);
    if (!arrMatch) throw new Error('Array JSON não encontrado');
    const cues = JSON.parse(arrMatch[0]);
    if (!Array.isArray(cues) || !cues.length) throw new Error('Cues inválidos');

    state.editCaptions = cues;
    state.editCaptionsEnabled = true;
    refreshContent();
    window.toast(`${cues.length} legendas geradas!`, 'success');
  } catch (err) {
    window.toast('Erro ao gerar legendas: ' + err.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> ✦ Gerar Legendas'; }
  }
}
```

- [ ] **Step 2: Verificar no browser**

Passo 6 → clicar "✦ Gerar Legendas" → badge "N cues" aparece + toggle ativado automaticamente.

- [ ] **Step 3: Commit**

```bash
git add views/create-video.js
git commit -m "feat: add AI caption generation with WebVTT-style cues in Step 6"
```

---

## Task 11: Atualizar submitToQueue e finalizar integração

**Files:**
- Modify: `views/create-video.js`

- [ ] **Step 1: Atualizar submitToQueue() para incluir novos campos de estado**

Localizar `function submitToQueue()` e substituir por:

```js
function submitToQueue() {
  const job = {
    id: Date.now(),
    status: 'queued',
    createdAt: new Date().toISOString(),
    niche:    state.niche,
    topic:    state.topic,
    script:   state.script,
    // IA
    aiVideoProvider: state.aiVideoProvider,
    aiVideoModel:    state.aiVideoModel,
    aiVideoDuration: state.aiVideoDuration,
    aiVideoRatio:    state.aiVideoRatio,
    aiThumbProvider: state.aiThumbProvider,
    aiSeoLLM:        state.aiSeoLLM,
    aiVideoUrl:      state.aiVideoUrl,
    // Voz + Visual
    voice:     state.voice,
    voiceSpeed:state.voiceSpeed,
    voiceTone: state.voiceTone,
    bgPreset:  state.bgPreset,
    transition:state.transition,
    captions:  state.captions,
    avatar:    state.avatar,
    // SEO
    platforms: state.platforms,
    seoScore:  calcSeoScore(),
    // GEO
    geoEngines:  state.geoEngines,
    geoEntities: state.geoEntities,
    geoQA:       state.geoQA,
    geoFacts:    state.geoFacts,
    geoSchema:   state.geoSchema,
    geoTarget:   state.geoTarget,
    // Thumbnail
    thumbPrompt: state.thumbPrompt,
    thumbUrl:    state.thumbUrl,
    // Edição
    editTrimIn:        state.editTrimIn,
    editTrimOut:       state.editTrimOut,
    editSpeed:         state.editSpeed,
    editVolume:        state.editVolume,
    editOverlayText:   state.editOverlayText,
    editFilter:        state.editFilter,
    editBgMusic:       state.editBgMusic,
    editCaptions:      state.editCaptions,
    editCaptionsEnabled: state.editCaptionsEnabled,
    // Legacy YouTube
    ytTitle:      state.platforms.youtube.title || state.ytTitle,
    ytDesc:       state.platforms.youtube.desc  || state.ytDesc,
    ytTags:       state.platforms.youtube.tags  || state.ytTags,
    ytVisibility: state.ytVisibility,
    ytChannel:    state.ytChannel,
    ytSchedule:   state.ytSchedule,
    ytDate:       state.ytDate,
    ytTime:       state.ytTime,
  };

  const queue = JSON.parse(localStorage.getItem('df_queue') || '[]');
  queue.push(job);
  localStorage.setItem('df_queue', JSON.stringify(queue));
  window.updateQueueBadge(queue.length);
  window.toast('Vídeo adicionado à fila!', 'success');
  window.Router?.navigate('queue');
}
```

- [ ] **Step 2: Adicionar IA no Passo 1 — sugestões de tópico trending**

No `renderStep1()`, após o bloco de sugestões existente, adicionar o botão:

```js
<button class="btn btn-ghost btn-sm" id="btn-trending-topics" style="margin-top:10px">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
  ✦ Sugerir tópicos trending com IA
</button>
<div id="trending-suggestions"></div>
```

No `handleClick()` antes dos handlers de nicho:
```js
if (e.target.closest('#btn-trending-topics')) { suggestTrendingTopics(); return; }
const trendSug = e.target.closest('[data-trend]');
if (trendSug) { state.topic = trendSug.dataset.trend; refreshContent(); return; }
```

- [ ] **Step 3: Implementar suggestTrendingTopics()**

```js
async function suggestTrendingTopics() {
  if (!state.niche) { window.toast('Selecione um nicho primeiro!', 'warning'); return; }
  const btn = document.getElementById('btn-trending-topics');
  if (btn) { btn.disabled = true; btn.textContent = 'Buscando...'; }
  try {
    const raw = await window.DFAi.callLLM(
      state.aiSeoLLM,
      `Sugira 5 tópicos de vídeo para YouTube no nicho "${state.niche}" que estão em alta em 2026. Foco em alto volume de busca e baixa concorrência. Retorne APENAS um JSON: {"topics": ["tópico 1", "tópico 2", ...]}`
    );
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('JSON não encontrado');
    const data = JSON.parse(match[0]);
    const container = document.getElementById('trending-suggestions');
    if (container && data.topics) {
      container.innerHTML = `<div class="suggestions" style="margin-top:8px">
        <span class="suggestions-label">✦ Trending:</span>
        ${data.topics.map(t => `<button class="suggestion-chip" data-trend="${t}">${t}</button>`).join('')}
      </div>`;
    }
  } catch (err) {
    window.toast('Erro ao buscar trending: ' + err.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg> ✦ Sugerir tópicos trending com IA'; }
  }
}
```

- [ ] **Step 4: Verificar fluxo completo no browser**

Percorrer todos os 6 passos: Nicho → IA & Produção → Roteiro → Voz+Visual → SEO&GEO → Confirmar.
Clicar "Enviar para Fila" → deve mostrar toast de sucesso e navegar para /queue.
Verificar no Console: `JSON.parse(localStorage.getItem('df_queue'))` deve retornar array com o job.

- [ ] **Step 5: Commit final**

```bash
git add views/create-video.js js/data.js
git commit -m "feat: complete DARFLOW video creation wizard with AI providers, SEO/GEO, thumbnail and video editor"
```

---

## Self-Review Checklist

- [x] **Spec coverage:** Todos os 11 requisitos do spec cobertos: providers (Task 1), state (Task 2), Step 2 UI (Task 3), Step 3 improvements (Task 4), Step 4 merge (Task 5), Step 5 SEO (Task 6), Step 5 GEO (Task 7), Step 5 Thumbnail (Task 8), Step 6 player+editor (Task 9), AI captions (Task 10), submitToQueue+Step1 AI (Task 11)
- [x] **No placeholders:** Todos os passos têm código completo
- [x] **Type consistency:** `state.platforms[id]` usado consistentemente; `calcSeoScore()` chamado nos Tasks 6 e 11; `window.DFAi` definido em Task 1 antes de ser usado em Tasks 6-10
- [x] **Step numbers:** `validateStep()` atualizado em Task 2 (step 3 valida roteiro, não step 2); `collectStep()` atualizado
- [x] **Async patterns:** `generateAllSeo`, `generateGeo`, `generateCaptions`, `generateHook`, `improveScript` todos async com try/catch e feedback de loading
