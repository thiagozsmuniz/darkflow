/* ============================================================
   DARFLOW — View: Criar Vídeo (Wizard 6 Steps)
   ============================================================ */

(function () {
  const { fmtCurrency, statusBadge } = window.DFComponents;

  /* ── Constantes ─────────────────────────────────────────── */
  const NICHES = [
    { id: 'financas',    label: 'Finanças',      icon: '💰', color: '#facc15' },
    { id: 'tecnologia',  label: 'Tecnologia',    icon: '💻', color: '#4ade80' },
    { id: 'saude',       label: 'Saúde',          icon: '🏥', color: '#34d399' },
    { id: 'educacao',    label: 'Educação',       icon: '📚', color: '#60a5fa' },
    { id: 'lifestyle',   label: 'Lifestyle',     icon: '✨', color: '#a78bfa' },
    { id: 'motivacional',label: 'Motivacional',  icon: '💪', color: '#f97316' },
    { id: 'culinaria',   label: 'Culinária',     icon: '🍕', color: '#fb7185' },
    { id: 'noticias',    label: 'Notícias',      icon: '🌍', color: '#38bdf8' },
    { id: 'custom',      label: 'Personalizado', icon: '✏️', color: '#94a3b8' },
  ];

  const VOICES = [
    { id: 'ana',     name: 'Ana',     gender: 'Feminina',  style: 'Natural',       lang: 'pt-BR', bars: [3,5,4,7,6,8,5,4,6,7,5,3,6,8,4] },
    { id: 'carlos',  name: 'Carlos',  gender: 'Masculino', style: 'Profissional',  lang: 'pt-BR', bars: [5,7,6,8,7,9,6,7,8,6,5,7,6,8,7] },
    { id: 'sofia',   name: 'Sofia',   gender: 'Feminina',  style: 'Entusiasmada',  lang: 'pt-BR', bars: [6,8,7,9,8,7,9,8,6,9,7,8,9,7,8] },
    { id: 'rafael',  name: 'Rafael',  gender: 'Masculino', style: 'Casual',        lang: 'pt-BR', bars: [4,5,4,6,5,4,6,5,4,5,6,4,5,4,5] },
    { id: 'isabela', name: 'Isabela', gender: 'Feminina',  style: 'Calma',         lang: 'pt-BR', bars: [3,4,3,5,4,3,4,5,3,4,3,5,4,3,4] },
    { id: 'marcos',  name: 'Marcos',  gender: 'Masculino', style: 'Energético',    lang: 'pt-BR', bars: [7,9,8,9,7,9,8,7,9,8,9,7,8,9,8] },
  ];

  const BG_PRESETS = [
    { id: 'grad-dark',   label: 'Dark Tech',    css: 'linear-gradient(135deg,#040d04,#0d2010)' },
    { id: 'grad-green',  label: 'Verde Neon',   css: 'linear-gradient(135deg,#052e16,#166534)' },
    { id: 'grad-gold',   label: 'Ouro',         css: 'linear-gradient(135deg,#1c1002,#78350f)' },
    { id: 'grad-blue',   label: 'Oceano',       css: 'linear-gradient(135deg,#0c1a3a,#1e3a8a)' },
    { id: 'grad-purple', label: 'Galáxia',      css: 'linear-gradient(135deg,#1a0533,#4c1d95)' },
    { id: 'grad-sunset', label: 'Pôr do Sol',   css: 'linear-gradient(135deg,#450a0a,#9a3412)' },
    { id: 'particles',   label: 'Partículas',   css: 'radial-gradient(ellipse at 30% 50%,#0a2010,#040d04)' },
    { id: 'abstract',    label: 'Abstrato',     css: 'conic-gradient(from 180deg,#0d2010,#0c1a3a,#1a0533,#0d2010)' },
  ];

  const TRANSITIONS = [
    { id: 'smooth',  label: 'Suave',     icon: '〰️' },
    { id: 'cut',     label: 'Corte',     icon: '✂️' },
    { id: 'zoom',    label: 'Zoom',      icon: '🔍' },
    { id: 'slide',   label: 'Deslize',   icon: '➡️' },
    { id: 'fade',    label: 'Fade',      icon: '🌫️' },
    { id: 'flip',    label: 'Flip 3D',   icon: '🔄' },
  ];

  const SCRIPTS = {
    financas: `# 7 Segredos Financeiros que os Ricos Não Contam

Você sabia que 90% das pessoas passam a vida toda sem aprender os fundamentos básicos das finanças pessoais? Hoje vou revelar os 7 segredos que a elite financeira guarda a sete chaves.

**Segredo #1: Pague-se Primeiro**
Antes de pagar qualquer conta, separe pelo menos 20% da sua renda para investimentos. Isso é o que os milionários fazem — automaticamente, sem pensar duas vezes.

**Segredo #2: O Poder dos Juros Compostos**
Einstein chamou os juros compostos de "a oitava maravilha do mundo". R$500 investidos por mês a 1% ao mês se tornam R$1.200.000 em 30 anos. O tempo é seu maior aliado.

**Segredo #3: Fontes de Renda Múltiplas**
A maioria dos milionários tem pelo menos 7 fontes de renda. Não dependa de um único salário. Diversifique com renda passiva, investimentos e negócios paralelos.

**Segredo #4: Ativos vs. Passivos**
Ricos compram ativos — coisas que colocam dinheiro no bolso. Pobres compram passivos — coisas que tiram dinheiro do bolso. Antes de qualquer compra, pergunte: isso me gera ou me custa dinheiro?

**Segredo #5: Educação Financeira Contínua**
Invista pelo menos 1 hora por dia aprendendo sobre dinheiro. Livros, podcasts, cursos. O melhor investimento que você pode fazer é em você mesmo.

**Segredo #6: A Regra dos 72**
Divida 72 pela taxa de retorno anual do seu investimento para saber em quantos anos seu dinheiro dobra. A 10% ao ano, seu dinheiro dobra em 7,2 anos.

**Segredo #7: Pense em Décadas, Não em Meses**
Os maiores patrimônios foram construídos com paciência e consistência. Não existe fórmula mágica — existe disciplina e tempo.

Se este conteúdo te ajudou, deixa seu like e se inscreve no canal. Novo vídeo toda semana com estratégias práticas para transformar sua vida financeira.`,

    tecnologia: `# Como a Inteligência Artificial Vai Mudar Tudo em 2026

Estamos vivendo a maior revolução tecnológica da história da humanidade. E ela está acontecendo agora, em tempo real, enquanto você assiste a este vídeo.

**O que está mudando agora mesmo**
Empresas como Google, OpenAI e Anthropic estão lançando modelos de IA que superam humanos em tarefas específicas. Programação, redação, análise de dados, diagnóstico médico — nada está imune.

**Os 5 setores mais afetados**
Primeiro: atendimento ao cliente. Chatbots já resolvem 80% das demandas sem intervenção humana. Segundo: desenvolvimento de software — ferramentas de IA geram código funcional em segundos. Terceiro: marketing e criação de conteúdo, exatamente como este vídeo que você está assistindo agora.

**O que você deve fazer hoje**
Não fuja da IA — abrace ela. Aprenda a usar as ferramentas disponíveis. Quem dominar a IA nos próximos 2 anos vai estar muito à frente de quem ignorar essa revolução.

**As profissões do futuro**
Engenheiro de prompts, curador de IA, especialista em ética de dados. Habilidades humanas como criatividade, empatia e pensamento crítico vão se valorizar ainda mais.

O futuro não vai esperar por quem não está preparado. Se inscreva no canal para ficar por dentro de todas as novidades do mundo tech.`,

    saude: `# 10 Hábitos que Vão Transformar sua Saúde em 30 Dias

A diferença entre uma pessoa saudável e uma doente geralmente não está na genética — está nos hábitos diários. Hoje vou te mostrar 10 mudanças simples com impacto científico comprovado.

**Hábito 1: Beba Água ao Acordar**
Antes do café, tome 500ml de água. Seu corpo passa 7-8 horas sem hidratação. Esse simples hábito melhora o metabolismo em até 30% nas primeiras horas do dia.

**Hábito 2: Caminhe 30 Minutos por Dia**
Não precisa de academia. Caminhada reduz risco de diabetes em 50%, melhora saúde cardiovascular e libera endorfina — o hormônio da felicidade.

**Hábito 3: Durma entre 7 e 9 horas**
O sono é quando seu corpo repara tecidos, consolida memórias e regula hormônios. Dormir menos de 6 horas aumenta risco de obesidade, diabetes e doenças cardíacas.

Esses são apenas os 3 primeiros. No vídeo completo mostro todos os 10 hábitos com explicação científica detalhada. Se inscreve no canal e ativa o sininho para não perder.`,

    motivacional: `# Sua Vida Muda Quando Você Para de Esperar Condições Perfeitas

Quantas vezes você disse "vou começar quando..."? Quando tiver mais dinheiro. Quando terminar este projeto. Quando os filhos crescerem. Quando o momento for certo.

O momento certo nunca vai chegar. E sabe por quê? Porque o único momento que existe é agora.

**A paralisia da perfeição mata mais sonhos do que o fracasso**
A maioria das pessoas nunca começa porque tem medo de não ser perfeita. Mas a pessoa de sucesso não é aquela que nunca falha — é aquela que falha, aprende e continua.

**O segredo dos que chegam lá**
Não é talento. Não é sorte. É consistência. Fazer uma coisa pequena todo dia, mesmo sem vontade, mesmo quando ninguém está olhando. É isso que separa quem sonha de quem realiza.

Comece hoje. Com o que você tem. Onde você está.`,
  };

  /* ── Estado do wizard ───────────────────────────────── */
  let state = {
    step: 1,
    // Passo 1
    niche: null,
    nicheCustomLabel: '',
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
    _editJobId: null,
  };

  let typewriterTimer = null;

  const STEP_LABELS = ['Nicho', 'IA & Prod.', 'Roteiro', 'Voz + Visual', 'SEO & GEO', 'Confirmar'];

  /* ════════════════════════════════════════════════════════
     RENDER PRINCIPAL
     ════════════════════════════════════════════════════════ */
  function render() {
    return `
<div class="wizard-view view-enter">
  ${renderStyles()}
  ${renderStepIndicator()}
  <div class="wizard-body">
    <div class="wizard-content" id="wizard-content">
      ${renderStep(state.step)}
    </div>
    ${renderNavigation()}
  </div>
</div>`;
  }

  /* ── Step Indicator ─────────────────────────────────── */
  function renderStepIndicator() {
    return `
<div class="step-indicator">
  ${STEP_LABELS.map((label, i) => {
    const n = i + 1;
    const done    = n < state.step;
    const active  = n === state.step;
    const cls     = done ? 'step-done' : active ? 'step-active' : 'step-pending';
    return `
      ${i > 0 ? `<div class="step-connector ${done ? 'connector-done' : ''}"></div>` : ''}
      <div class="step-bubble-wrap ${cls}" data-jump="${n}">
        <div class="step-bubble">
          ${done
            ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`
            : n}
        </div>
        <span class="step-label">${label}</span>
      </div>`;
  }).join('')}
</div>`;
  }

  /* ── Navigation Buttons ─────────────────────────────── */
  function renderNavigation() {
    const isFirst = state.step === 1;
    const isLast  = state.step === 6;
    return `
<div class="wizard-nav">
  <button class="btn btn-ghost" id="btn-prev" ${isFirst ? 'disabled' : ''}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
    Voltar
  </button>
  <div class="wizard-nav-center">
    <span class="wizard-step-info">Passo ${state.step} de 6</span>
  </div>
  ${isLast
    ? `<button class="btn btn-primary" id="btn-submit">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 2 11 13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        Enviar para Fila
       </button>`
    : `<button class="btn btn-primary" id="btn-next">
        Próximo
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
       </button>`
  }
</div>`;
  }

  /* ════════════════════════════════════════════════════════
     STEPS
     ════════════════════════════════════════════════════════ */
  function renderStep(n) {
    const steps = [null, renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6];
    return steps[n] ? steps[n]() : '';
  }

  /* ── Step 1: Nicho & Tópico ─────────────────────────── */
  function renderStep1() {
    const suggestions = {
      financas:     ['Como sair das dívidas em 90 dias', '7 investimentos para iniciantes', 'Renda passiva do zero'],
      tecnologia:   ['IA que está mudando o mercado em 2026', 'Apps que vão transformar sua vida', '5 ferramentas gratuitas de IA'],
      saude:        ['Hábitos que mudam sua saúde em 30 dias', 'Alimentos que aumentam energia', 'Como dormir melhor'],
      educacao:     ['Técnicas de estudo que funcionam', 'Como aprender qualquer coisa rápido', 'Método Pomodoro explicado'],
      lifestyle:    ['Rotina matinal de alta performance', 'Minimalismo: viva com menos', 'Produtividade sem burnout'],
      motivacional: ['Por que você não conquista seus objetivos', 'O poder da disciplina', 'Como mudar sua mentalidade'],
      culinaria:    ['Receitas rápidas para a semana', '5 pratos saudáveis em 20 min', 'Meal prep para iniciantes'],
      noticias:     ['As 5 maiores notícias da semana', 'O que mudou no mercado hoje', 'Resumo das principais tendências'],
    };
    const tips = state.niche ? (suggestions[state.niche] || []) : [];

    return `
<div class="step-section">
  <div class="step-head">
    <h2 class="step-title">Escolha o <span class="grad-text">Nicho</span></h2>
    <p class="step-sub">Selecione o nicho do vídeo e informe o tópico específico</p>
  </div>

  <div class="niche-grid">
    ${NICHES.map(n => `
      <div class="niche-card ${state.niche === n.id ? 'niche-selected' : ''}"
           data-niche="${n.id}" style="--niche-color:${n.color}">
        <span class="niche-emoji">${n.icon}</span>
        <span class="niche-label">${n.label}</span>
      </div>`).join('')}
  </div>

  ${state.niche === 'custom' ? `
  <div style="margin-top:12px;">
    <label class="field-label">Nome do seu nicho</label>
    <input
      type="text"
      id="niche-custom-input"
      class="topic-input"
      placeholder="Ex: Lo-fi, ASMR, Meditação, Unboxing..."
      value="${state.nicheCustomLabel}"
      maxlength="40"
      style="margin-top:6px;"
    />
  </div>` : ''}

  <div class="topic-section">
    <label class="field-label">Tópico do Vídeo</label>
    <div class="topic-input-wrap">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input
        type="text"
        id="topic-input"
        class="topic-input"
        placeholder="Ex: Como investir R$500 por mês e ficar rico..."
        value="${state.topic}"
        maxlength="120"
      />
      <span class="char-count" id="topic-count">${state.topic.length}/120</span>
    </div>

    <button class="btn btn-ghost btn-sm" id="btn-trending-topics" style="margin-top:10px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
      ✦ Sugerir tópicos trending com IA
    </button>
    <div id="trending-suggestions"></div>

    ${tips.length ? `
      <div class="suggestions">
        <span class="suggestions-label">Sugestões:</span>
        ${tips.map(t => `<button class="suggestion-chip" data-tip="${t}">${t}</button>`).join('')}
      </div>` : ''}
  </div>
</div>`;
  }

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

  /* ── Step 3: Roteiro ─────────────────────────────────── */
  function renderStep3() {
    const nicheLabel = state.niche === 'custom'
      ? (state.nicheCustomLabel.trim() || 'Personalizado')
      : (NICHES.find(n => n.id === state.niche)?.label || 'Geral');
    return `
<div class="step-section">
  <div class="step-head">
    <h2 class="step-title">Roteiro com <span class="grad-text">IA</span></h2>
    <p class="step-sub">Gere e edite o roteiro do seu vídeo</p>
  </div>

  <div class="script-toolbar">
    <div class="script-meta">
      <span class="badge badge-green">${nicheLabel}</span>
      <span class="script-topic-tag">${state.topic || 'Tópico não definido'}</span>
    </div>
    <div class="script-actions">
      <button class="btn btn-secondary" id="btn-regen" ${!state.scriptGenerated ? 'disabled' : ''}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        Regenerar
      </button>
      <button class="btn btn-primary" id="btn-gen-script" ${state.scriptGenerated ? 'style="display:none"' : ''}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        Gerar Roteiro
      </button>
    </div>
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
  </div>

  <div class="script-box" id="script-box">
    ${state.scriptGenerated
      ? `<textarea class="script-textarea" id="script-ta" spellcheck="false"></textarea>`
      : `<div class="script-empty">
           <div class="script-empty-icon">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
           </div>
           <p>Clique em <strong>Gerar Roteiro</strong> para criar o roteiro com IA</p>
           <p class="script-empty-sub">Baseado no nicho e tópico selecionados</p>
         </div>`}
  </div>

  ${state.scriptGenerated ? `
    <div class="script-stats">
      <span class="script-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>${state.script.split(/\s+/).filter(Boolean).length} palavras</span>
      <span class="script-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>~${Math.round(state.script.split(/\s+/).filter(Boolean).length / 140)} min de vídeo</span>
      <span class="script-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>Gerado por IA</span>
    </div>` : ''}
</div>`;
  }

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
      <input type="text" class="df-input" id="seo-title" value="${(p.title||'').replace(/"/g,'&quot;')}" maxlength="100" placeholder="Título otimizado para SEO...">
    </div>
    <div class="field-group">
      <label class="field-label">Descrição</label>
      <textarea class="df-textarea" id="seo-desc" rows="4" placeholder="Descrição com keywords..."></textarea>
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
      <textarea class="df-textarea" id="seo-caption" rows="3" placeholder="Texto para ${state.activePlatform}..."></textarea>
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

  function renderTab5Geo() {
    const engines = window.DFData.geoEngines || [];
    return `
<div class="geo-section">
  <label class="field-label">Motores de Busca IA Alvo</label>
  <div class="geo-engines">
    ${engines.map(eng => `
      <button class="geo-engine-btn ${state.geoEngines.includes(eng.id) ? 'geo-engine-active' : ''}" data-engine="${eng.id}">
        ${state.geoEngines.includes(eng.id) ? '✓' : '○'} ${eng.label}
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
      ? state.geoEntities.map(ent => `<span class="entity-chip">${ent}</span>`).join('')
      : '<span class="field-hint">Clique em "Gerar GEO" para extrair entidades do roteiro</span>'}
  </div>
</div>

<div class="geo-section">
  <label class="field-label">Pares Q&amp;A para Snippets <span class="badge-ai">✦ IA</span></label>
  <div class="geo-qa-list">
    ${state.geoQA.length
      ? state.geoQA.map((qa) => `
          <div class="qa-item">
            <div class="qa-q">❓ ${qa.q}</div>
            <div class="qa-a">${qa.a}</div>
          </div>`).join('')
      : '<span class="field-hint">Clique em "Gerar GEO" para criar os pares Q&amp;A</span>'}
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
  <textarea class="df-textarea df-mono" id="geo-schema" rows="4" readonly></textarea>
</div>`;
  }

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
    placeholder="Descreva a thumbnail em inglês para melhor resultado..."></textarea>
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

  /* ── Step 6: Confirmar ───────────────────────────────── */
  /* ── Step 6: Confirmar & Editar ─────────────────────── */
  function renderStep6() {
    const score    = calcSeoScore();
    const duration = state.editTrimOut || state.aiVideoDuration;
    const trimIn   = state.editTrimIn || 0;

    return `
<div class="step-section">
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
      <div class="video-controls" id="video-controls">
        <div class="vc-progress" id="vc-progress">
          <div class="vc-progress-fill" id="vc-progress-fill" style="width:0%"></div>
        </div>
        <div class="vc-row">
          <button class="vc-btn" id="vc-play">▶</button>
          <span class="vc-time" id="vc-time">0:00 / ${Math.floor(duration/60)}:${String(duration%60).padStart(2,'0')}</span>
          <div style="flex:1"></div>
          <button class="vc-btn" id="vc-mute" style="display:none">🔊</button>
          <button class="vc-btn" id="vc-full" style="display:none">⛶</button>
        </div>
      </div>

      <div class="trim-timeline">
        <div class="field-label" style="margin-bottom:6px;font-size:10px">CORTE — arraste os marcadores</div>
        <div class="trim-track" id="trim-track">
          <div class="trim-waveform">${Array.from({length:40}, () => `<div class="trim-bar" style="height:${8 + Math.floor(Math.random()*14)}px"></div>`).join('')}</div>
          <div class="trim-in-marker"  id="trim-in"  style="left:${(trimIn/duration)*100}%"  data-marker="in"></div>
          <div class="trim-out-marker" id="trim-out" style="left:${((state.editTrimOut||duration)/duration)*100}%" data-marker="out"></div>
        </div>
        <div class="trim-labels">
          <span>IN: ${trimIn}s</span>
          <span>duração: ${(state.editTrimOut||duration) - trimIn}s</span>
          <span>OUT: ${state.editTrimOut||duration}s</span>
        </div>
      </div>` : ''}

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
          <span id="volume-display" style="font-size:10px;color:var(--green)">${state.editVolume}%</span>
        </div>
        <input type="range" class="df-slider" id="edit-volume" min="0" max="100" value="${state.editVolume}">
      </div>

      <div class="editor-section">
        <label class="field-label" style="font-size:10px">TEXTO SOBREPOSTO</label>
        <input type="text" class="df-input" id="edit-overlay" value="${(state.editOverlayText||'').replace(/"/g,'&quot;')}" placeholder="Ex: Link na bio, inscreva-se...">
        <div class="speed-btns" style="margin-top:6px">
          ${['início','fim','personalizado'].map(pos => `
            <button class="speed-btn ${state.editOverlayPosition===pos?'speed-active':''}" data-overlay-pos="${pos}" style="font-size:10px">${pos}</button>`).join('')}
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

  /* ════════════════════════════════════════════════════════
     INIT — Event Listeners
     ════════════════════════════════════════════════════════ */
  function init() {
    // Check if we're editing an existing job
    const editRaw = sessionStorage.getItem('df_edit_job');
    if (editRaw) {
      sessionStorage.removeItem('df_edit_job');
      try {
        const job = JSON.parse(editRaw);
        // Map job fields back to state
        state.niche        = job.niche        || state.niche;
        state.nicheCustomLabel = job.nicheCustomLabel || state.nicheCustomLabel;
        state.topic        = job.topic        || state.topic;
        state.script       = job.script       || state.script;
        state.voice        = job.voice        || state.voice;
        state.voiceSpeed   = job.voiceSpeed   ?? state.voiceSpeed;
        state.voiceTone    = job.voiceTone    || state.voiceTone;
        state.bgPreset     = job.bgPreset     || state.bgPreset;
        state.transition   = job.transition   || state.transition;
        state.captions     = job.captions     ?? state.captions;
        state.avatar       = job.avatar       ?? state.avatar;
        state.platforms    = job.platforms    || state.platforms;
        state.aiVideoProvider = job.aiVideoProvider || state.aiVideoProvider;
        state.aiVideoModel    = job.aiVideoModel    || state.aiVideoModel;
        state.aiThumbProvider = job.aiThumbProvider || state.aiThumbProvider;
        state.aiSeoLLM        = job.aiSeoLLM        || state.aiSeoLLM;
        state.ytTitle      = job.ytTitle      || state.ytTitle;
        state.ytDesc       = job.ytDesc       || state.ytDesc;
        state.ytTags       = job.ytTags       || state.ytTags;
        state.ytVisibility = job.ytVisibility || state.ytVisibility;
        state.thumbPrompt  = job.thumbPrompt  || state.thumbPrompt;
        state.thumbUrl     = job.thumbUrl     || state.thumbUrl;
        state.seoTitle     = job.seoTitle      || state.seoTitle;
        state.step = 1; // Start at step 1 regardless
        // Store original job id so submitToQueue can UPDATE instead of INSERT
        state._editJobId = job.id;
      } catch (err) {
        console.warn('df_edit_job parse error', err);
      }
    }

    const content = document.getElementById('wizard-content');
    if (!content) return;

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
  }

  function handleClick(e) {
    if (!document.getElementById('wizard-content')) {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('input', handleInput);
      document.removeEventListener('change', handleChange);
      return;
    }

    if (e.target.closest('#btn-trending-topics')) { suggestTrendingTopics(); return; }
    const trendSug = e.target.closest('[data-trend]');
    if (trendSug) { state.topic = trendSug.dataset.trend; refreshContent(); return; }

    // Nicho
    const niche = e.target.closest('.niche-card');
    if (niche) { state.niche = niche.dataset.niche; refreshContent(); return; }

    // Sugestão de tópico
    const tip = e.target.closest('.suggestion-chip');
    if (tip) {
      state.topic = tip.dataset.tip;
      const input = document.getElementById('topic-input');
      if (input) { input.value = state.topic; refreshCount(); }
      return;
    }

    // IA Providers
    const vp = e.target.closest('[data-video-provider]');
    if (vp) {
      const prevProvider = state.aiVideoProvider;
      state.aiVideoProvider = vp.dataset.videoProvider;
      if (state.aiVideoProvider !== prevProvider) {
        const provider = window.DFData.aiVideoProviders.find(p => p.id === state.aiVideoProvider);
        if (provider?.models[0]) state.aiVideoModel = provider.models[0].id;
      }
      refreshContent(); return;
    }
    const tp = e.target.closest('[data-thumb-provider]');
    if (tp) { state.aiThumbProvider = tp.dataset.thumbProvider; refreshContent(); return; }
    const lp = e.target.closest('[data-llm]');
    if (lp) { state.aiSeoLLM = lp.dataset.llm; refreshContent(); return; }

    // Botão Gerar Script
    if (e.target.closest('#btn-gen-script')) { generateScript(); return; }
    if (e.target.closest('#btn-regen')) { state.scriptGenerated = false; state.script = ''; generateScript(); return; }
    if (e.target.closest('#btn-gen-hook')) { generateHook(); return; }
    if (e.target.closest('#btn-improve-script')) { improveScript(); return; }

    // Tab4
    const tab4 = e.target.closest('[data-tab4]');
    if (tab4) { state.activeTab4 = tab4.dataset.tab4; refreshContent(); return; }

    // Tab5
    const tab5 = e.target.closest('[data-tab5]');
    if (tab5) { state.activeTab5 = tab5.dataset.tab5; refreshContent(); return; }

    const ptab = e.target.closest('[data-platform]');
    if (ptab) { state.activePlatform = ptab.dataset.platform; refreshContent(); return; }

    if (e.target.closest('#btn-seo-gen-all')) { generateAllSeo(); return; }

    const eng = e.target.closest('[data-engine]');
    if (eng) {
      const id = eng.dataset.engine;
      if (state.geoEngines.includes(id)) state.geoEngines = state.geoEngines.filter(x => x !== id);
      else state.geoEngines.push(id);
      refreshContent(); return;
    }
    if (e.target.closest('#btn-geo-gen')) { generateGeo(); return; }
    if (e.target.closest('#btn-gen-thumb')) { generateThumbnailImg(); return; }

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

    // Voz
    const vc = e.target.closest('.voice-card');
    if (vc) { state.voice = vc.dataset.voice; refreshContent(); return; }

    // Tom
    const tone = e.target.closest('.tone-btn');
    if (tone) { state.voiceTone = tone.dataset.tone; refreshContent(); return; }

    // Background
    const bg = e.target.closest('.bg-preset');
    if (bg) { state.bgPreset = bg.dataset.bg; refreshContent(); return; }

    // Transição
    const trans = e.target.closest('[data-trans]');
    if (trans) { state.transition = trans.dataset.trans; refreshContent(); return; }

    // Tag remove
    const tagRm = e.target.closest('.tag-remove');
    if (tagRm) {
      const removed = tagRm.dataset.tag;
      state.ytTags = state.ytTags.filter(t => t !== removed);
      const p = state.platforms[state.activePlatform];
      if (p.tags) p.tags = p.tags.filter(t => t !== removed);
      if (p.hashtags) p.hashtags = p.hashtags.filter(t => t !== removed);
      refreshContent(); return;
    }

    // Step jump
    const bubble = e.target.closest('.step-bubble-wrap[data-jump]');
    if (bubble) {
      const n = parseInt(bubble.dataset.jump);
      if (n < state.step) { state.step = n; fullRefresh(); }
      return;
    }

    // Nav
    if (e.target.closest('#btn-prev')) { if (state.step > 1) { state.step--; fullRefresh(); } return; }
    if (e.target.closest('#btn-next')) { if (validateStep()) { collectStep(); state.step++; fullRefresh(); } return; }
    if (e.target.closest('#btn-submit')) { submitToQueue(); return; }
  }

  function handleInput(e) {
    if (!document.getElementById('wizard-content')) return;

    if (e.target.id === 'topic-input') {
      state.topic = e.target.value;
      refreshCount();
    }
    if (e.target.id === 'niche-custom-input') {
      state.nicheCustomLabel = e.target.value;
    }
    if (e.target.id === 'script-ta') state.script = e.target.value;
    if (e.target.id === 'voice-speed') {
      state.voiceSpeed = e.target.value / 100;
      const v = document.getElementById('speed-val');
      if (v) v.textContent = state.voiceSpeed.toFixed(2) + 'x';
    }
    if (e.target.id === 'yt-title') {
      state.ytTitle = e.target.value;
      const c = document.getElementById('title-count');
      if (c) c.textContent = `${state.ytTitle.length}/100 caracteres`;
    }
    if (e.target.id === 'yt-desc')  state.ytDesc    = e.target.value;
    if (e.target.id === 'yt-date')  state.ytDate    = e.target.value;
    if (e.target.id === 'yt-time')  state.ytTime    = e.target.value;
    if (e.target.id === 'tag-input' && e.key === 'Enter') addTag(e.target.value.trim());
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
    if (e.target.id === 'geo-target') state.geoTarget = e.target.value;
    if (e.target.id === 'thumb-prompt') state.thumbPrompt = e.target.value;
    if (e.target.id === 'edit-volume') {
      state.editVolume = parseInt(e.target.value);
      const v = document.getElementById('preview-video');
      if (v) v.volume = state.editVolume / 100;
      const lbl = document.getElementById('volume-display');
      if (lbl) lbl.textContent = `${state.editVolume}%`;
    }
    if (e.target.id === 'edit-overlay') state.editOverlayText = e.target.value;
  }

  function handleChange(e) {
    if (!document.getElementById('wizard-content')) return;
    if (e.target.id === 'ai-model-select')    state.aiVideoModel = e.target.value;
    if (e.target.id === 'ai-duration-select') state.aiVideoDuration = parseInt(e.target.value);
    if (e.target.id === 'ai-ratio-select')    state.aiVideoRatio = e.target.value;
    if (e.target.id === 'tog-captions') state.captions = e.target.checked;
    if (e.target.id === 'tog-avatar')   state.avatar   = e.target.checked;
    if (e.target.id === 'yt-channel')   state.ytChannel = parseInt(e.target.value);
    if (e.target.id === 'yt-visibility') state.ytVisibility = e.target.value;
    if (e.target.name === 'schedule') {
      state.ytSchedule = e.target.value;
      const sf = document.getElementById('schedule-fields');
      if (sf) sf.style.display = state.ytSchedule === 'schedule' ? '' : 'none';
    }
    if (e.target.id === 'thumb-upload' && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      state.thumbUrl = url;
      const prev = document.getElementById('thumb-preview');
      if (prev) prev.innerHTML = `<img src="${url}" alt="Thumbnail" style="width:100%;border-radius:8px">`;
    }
    if (e.target.id === 'edit-music') state.editBgMusic = e.target.value;
    if (e.target.id === 'tog-edit-captions') {
      state.editCaptionsEnabled = e.target.checked;
      refreshContent();
    }
  }

  document.addEventListener('keydown', function onKey(e) {
    if (!document.getElementById('wizard-content')) { document.removeEventListener('keydown', onKey); return; }
    const tagInput = document.getElementById('tag-input');
    if (e.target === tagInput && e.key === 'Enter') { addTag(tagInput.value.trim()); tagInput.value = ''; }
  });

  /* ── Helpers de UI ───────────────────────────────────── */
  function refreshCount() {
    const c = document.getElementById('topic-count');
    if (c) c.textContent = `${state.topic.length}/120`;
  }

  function setScriptTextarea() {
    const ta = document.getElementById('script-ta');
    if (ta && state.scriptGenerated) ta.value = state.script;
  }

  function setTabTextareas() {
    const p = state.platforms[state.activePlatform];
    const seoDesc = document.getElementById('seo-desc');
    if (seoDesc) seoDesc.value = p.desc || '';
    const seoCaption = document.getElementById('seo-caption');
    if (seoCaption) seoCaption.value = p.caption || p.title || '';
    const thumbPrompt = document.getElementById('thumb-prompt');
    if (thumbPrompt) thumbPrompt.value = state.thumbPrompt || '';
    const geoSchema = document.getElementById('geo-schema');
    if (geoSchema) geoSchema.value = state.geoSchema || '';
  }

  function refreshContent() {
    const c = document.getElementById('wizard-content');
    if (!c) return;
    c.innerHTML = renderStep(state.step);
    setScriptTextarea();
    setTabTextareas();
  }

  function fullRefresh() {
    const view = document.querySelector('.wizard-view');
    if (!view) return;
    view.innerHTML = renderStyles() + renderStepIndicator() + `
      <div class="wizard-body">
        <div class="wizard-content" id="wizard-content">${renderStep(state.step)}</div>
        ${renderNavigation()}
      </div>`;
    setScriptTextarea();
    setTabTextareas();
  }

  function collectStep() {
    if (state.step === 3) {
      const ta = document.getElementById('script-ta');
      if (ta) state.script = ta.value;
    }
  }

  function validateStep() {
    if (state.step === 1 && !state.niche) { window.toast('Selecione um nicho!', 'warning'); return false; }
    if (state.step === 1 && state.niche === 'custom' && !state.nicheCustomLabel.trim()) { window.toast('Informe o nome do seu nicho!', 'warning'); return false; }
    if (state.step === 1 && !state.topic.trim()) { window.toast('Informe o tópico!', 'warning'); return false; }
    if (state.step === 3 && !state.scriptGenerated) { window.toast('Gere o roteiro antes de continuar!', 'warning'); return false; }
    return true;
  }

  function addTag(tag) {
    if (!tag || state.ytTags.includes(tag) || state.ytTags.length >= 10) return;
    state.ytTags.push(tag);
    // Keep platform tags in sync for YouTube
    if (state.activePlatform === 'youtube' && !state.platforms.youtube.tags.includes(tag)) {
      state.platforms.youtube.tags.push(tag);
    }
    const wrap = document.getElementById('tags-wrap');
    const input = document.getElementById('tag-input');
    if (wrap && input) {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.innerHTML = `${tag}<button class="tag-remove" data-tag="${tag}">×</button>`;
      wrap.insertBefore(chip, input);
      input.value = '';
    }
  }

  /* ── Helper: retorna o label legível do nicho atual ─── */
  function getNicheLabel() {
    if (state.niche === 'custom') return state.nicheCustomLabel.trim() || 'Personalizado';
    return NICHES.find(n => n.id === state.niche)?.label || state.niche;
  }

  /* ── Geração de Script (typewriter) ─────────────────── */
  async function generateScript() {
    const box = document.getElementById('script-box');
    if (!box) return;

    const btn = document.getElementById('btn-gen-script');
    if (btn) { btn.disabled = true; btn.innerHTML = `<div class="spinner" style="width:14px;height:14px;border-width:2px;margin-right:6px"></div>Gerando...`; }

    box.innerHTML = `
      <div class="script-generating">
        <div class="gen-spinner"></div>
        <p class="gen-text" id="gen-text">Analisando tópico...</p>
      </div>`;

    const phases = ['Analisando tópico...', 'Estruturando roteiro...', 'Gerando conteúdo...', 'Revisando...', 'Finalizando...'];
    let pi = 0;
    const phaseTimer = setInterval(() => {
      pi++;
      const gt = document.getElementById('gen-text');
      if (gt && phases[pi]) gt.textContent = phases[pi];
    }, 600);

    const finishScript = (scriptText) => {
      clearInterval(phaseTimer);
      state.script = scriptText;
      state.scriptGenerated = true;

      box.innerHTML = `<textarea class="script-textarea" id="script-ta" spellcheck="false"></textarea>`;
      const ta = document.getElementById('script-ta');
      if (!ta) return;

      if (btn) btn.style.display = 'none';
      const regen = document.getElementById('btn-regen');
      if (regen) regen.disabled = false;

      // Typewriter
      let i = 0;
      const speed = 8;
      function type() {
        if (i < scriptText.length) {
          ta.value += scriptText[i++];
          ta.scrollTop = ta.scrollHeight;
          typewriterTimer = setTimeout(type, speed);
        } else {
          // Mostrar stats
          const toolbar = document.querySelector('.script-toolbar');
          if (toolbar) {
            const stats = document.createElement('div');
            stats.className = 'script-stats';
            stats.innerHTML = `
              <span class="script-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>${scriptText.split(/\s+/).filter(Boolean).length} palavras</span>
              <span class="script-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>~${Math.round(scriptText.split(/\s+/).filter(Boolean).length / 140)} min</span>
              <span class="script-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>Gerado por IA</span>`;
            toolbar.after(stats);
          }
          window.toast('Roteiro gerado com sucesso!', 'success');
        }
      }
      type();
    };

    // Nicho personalizado → chama LLM real; nichos predefinidos → script mock
    if (state.niche === 'custom') {
      const nicheLabel = getNicheLabel();
      const key = window.DFAi.getKey(state.aiSeoLLM);
      if (!key) {
        clearInterval(phaseTimer);
        if (btn) { btn.disabled = false; btn.innerHTML = `✦ Gerar Roteiro`; }
        box.innerHTML = '';
        window.toast('Configure a API key do LLM em Configurações para gerar roteiros personalizados', 'warning');
        return;
      }
      try {
        const gt = document.getElementById('gen-text');
        if (gt) gt.textContent = 'Chamando IA...';
        const scriptText = await window.DFAi.callLLM(
          state.aiSeoLLM,
          `Crie um roteiro completo para um vídeo do YouTube no nicho de "${nicheLabel}" sobre o tópico: "${state.topic}".
O roteiro deve ter: título chamativo, introdução com gancho, 3-5 seções com conteúdo relevante, e conclusão com CTA.
Escreva em português do Brasil, tom envolvente, aproximadamente 300-400 palavras.
Retorne apenas o roteiro, sem explicações adicionais.`
        );
        finishScript(scriptText);
      } catch (e) {
        clearInterval(phaseTimer);
        if (btn) { btn.disabled = false; btn.innerHTML = `✦ Gerar Roteiro`; }
        box.innerHTML = '';
        window.toast('Erro ao gerar roteiro: ' + e.message, 'error');
      }
    } else {
      setTimeout(() => {
        const scriptText = SCRIPTS[state.niche] || SCRIPTS['financas'];
        finishScript(scriptText);
      }, 3000);
    }
  }

  async function generateHook() {
    const btn = document.getElementById('btn-gen-hook');
    if (btn) btn.textContent = 'Gerando...';
    try {
      const hook = await window.DFAi.callLLM(
        state.aiSeoLLM,
        `Crie uma abertura de gancho (hook) impactante para um vídeo sobre: "${state.topic}" no nicho de ${getNicheLabel()}. Máximo 3 frases. Retorne apenas o texto do hook, sem explicações.`
      );
      const ta = document.getElementById('script-ta');
      if (ta) {
        state.script = ta.value;
        state.script = hook + '\n\n' + state.script;
        ta.value = state.script;
      }
      window.toast('Hook gerado e inserido no início!', 'success');
    } catch (err) {
      window.toast('Erro ao gerar hook: ' + err.message, 'error');
    } finally {
      if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg> ✦ Gerar Hook';
    }
  }

  async function improveScript() {
    const ta = document.getElementById('script-ta');
    if (!ta || !ta.value.trim()) { window.toast('Escreva ou gere um roteiro primeiro!', 'warning'); return; }
    if (ta.value.length > 8000) { window.toast('Roteiro muito longo para melhorar com IA (máx. 8000 caracteres)', 'warning'); return; }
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
      if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> ✦ Melhorar';
    }
  }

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

Regras: 5-8 entidades semânticas. 3-5 pares Q&A. 3-5 fatos/estatísticas. Thumb prompt em inglês detalhado.${geoStr}

Roteiro: ${state.script.slice(0,2000)}`;

      const raw = await window.DFAi.callLLM(state.aiSeoLLM, prompt);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('JSON não encontrado na resposta');
      const data = JSON.parse(jsonMatch[0]);

      state.geoEntities = data.entities || [];
      state.geoQA       = data.qa || [];
      state.geoFacts    = data.facts || [];
      if (data.thumbPrompt) state.thumbPrompt = data.thumbPrompt;

      const ytTitle = state.platforms.youtube.title || state.topic;
      const ytDesc  = state.platforms.youtube.desc  || '';
      state.geoSchema = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: ytTitle,
        description: ytDesc,
        keywords: state.platforms.youtube.tags?.join(', ') || '',
        about: state.geoEntities.map(ent => ({ '@type': 'Thing', name: ent })),
      }, null, 2);

      refreshContent();
      window.toast('GEO gerado com sucesso!', 'success');
    } catch (err) {
      window.toast('Erro ao gerar GEO: ' + err.message, 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> ✦ Gerar GEO completo com IA'; }
    }
  }

  async function generateThumbnailImg() {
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
        if (state.editCaptionsEnabled && state.editCaptions.length) {
          const cur2 = v.currentTime;
          const cue = state.editCaptions.find(c => cur2 >= c.start && cur2 <= c.end);
          let ov = document.getElementById('caption-overlay');
          if (!ov) {
            ov = document.createElement('div');
            ov.id = 'caption-overlay';
            ov.style.cssText = 'position:absolute;bottom:40px;left:0;right:0;text-align:center;pointer-events:none;z-index:10;';
            const wrap = document.getElementById('video-player-wrap');
            if (wrap) { wrap.style.position = 'relative'; wrap.appendChild(ov); }
          }
          ov.innerHTML = '';
          if (cue) {
            const span = document.createElement('span');
            span.textContent = cue.text;
            span.style.cssText = `background:rgba(0,0,0,.7);color:${state.editCaptionColor};font-family:${state.editCaptionFont==='orbitron'?'Orbitron':'Syne'},sans-serif;font-size:14px;padding:3px 10px;border-radius:4px`;
            ov.appendChild(span);
          }
        }
      };
    } else {
      v.pause();
      if (btn) btn.textContent = '▶';
    }
  }

  async function generateCaptions() {
    if (!state.script.trim()) { window.toast('Gere o roteiro antes de criar legendas!', 'warning'); return; }
    const btn = document.getElementById('btn-gen-captions');
    if (btn) { btn.disabled = true; btn.textContent = 'Gerando legendas...'; }
    try {
      const duration = state.editTrimOut || state.aiVideoDuration || 60;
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

  async function suggestTrendingTopics() {
    if (!state.niche) { window.toast('Selecione um nicho primeiro!', 'warning'); return; }
    const btn = document.getElementById('btn-trending-topics');
    if (btn) { btn.disabled = true; btn.textContent = 'Buscando...'; }
    try {
      const raw = await window.DFAi.callLLM(
        state.aiSeoLLM,
        `Sugira 5 tópicos de vídeo para YouTube no nicho "${getNicheLabel()}" que estão em alta em 2026. Foco em alto volume de busca e baixa concorrência. Retorne APENAS um JSON: {"topics": ["tópico 1", "tópico 2", ...]}`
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

  /* ── Enviar para Fila ────────────────────────────────── */
  function submitToQueue() {
    if (!state.niche || !state.topic.trim() || !state.script.trim()) {
      window.toast('Complete os passos obrigatórios: nicho, tópico e roteiro', 'warning');
      return;
    }
    const existingCreatedAt = state._editJobId
      ? (JSON.parse(localStorage.getItem('df_queue') || '[]').find(q => q.id === state._editJobId)?.createdAt || null)
      : null;
    const job = {
      id: Date.now(),
      status: 'queued',
      createdAt: existingCreatedAt || new Date().toISOString(),
      niche:    state.niche,
      nicheCustomLabel: state.nicheCustomLabel || '',
      topic:    state.topic,
      script:   state.script,
      aiVideoProvider: state.aiVideoProvider,
      aiVideoModel:    state.aiVideoModel,
      aiVideoDuration: state.aiVideoDuration,
      aiVideoRatio:    state.aiVideoRatio,
      aiThumbProvider: state.aiThumbProvider,
      aiSeoLLM:        state.aiSeoLLM,
      aiVideoUrl:      state.aiVideoUrl,
      voice:     state.voice,
      voiceSpeed:state.voiceSpeed,
      voiceTone: state.voiceTone,
      bgPreset:  state.bgPreset,
      transition:state.transition,
      captions:  state.captions,
      avatar:    state.avatar,
      platforms: state.platforms,
      seoScore:  calcSeoScore(),
      seoTitle:  state.seoTitle || '',
      geoEngines:  state.geoEngines,
      geoEntities: state.geoEntities,
      geoQA:       state.geoQA,
      geoFacts:    state.geoFacts,
      geoSchema:   state.geoSchema,
      geoTarget:   state.geoTarget,
      thumbPrompt: state.thumbPrompt,
      thumbUrl:    state.thumbUrl,
      editTrimIn:        state.editTrimIn,
      editTrimOut:       state.editTrimOut,
      editSpeed:         state.editSpeed,
      editVolume:        state.editVolume,
      editOverlayText:   state.editOverlayText,
      editFilter:        state.editFilter,
      editBgMusic:       state.editBgMusic,
      editCaptions:      state.editCaptions,
      editCaptionsEnabled: state.editCaptionsEnabled,
      editCaptionFont:   state.editCaptionFont,
      editCaptionColor:  state.editCaptionColor,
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
    // If editing an existing job, replace it instead of appending
    if (state._editJobId) {
      const idx = queue.findIndex(q => q.id === state._editJobId);
      if (idx !== -1) {
        job.id = state._editJobId;       // preserve original id
        queue[idx] = job;
        state._editJobId = null;
        localStorage.setItem('df_queue', JSON.stringify(queue));
        window.updateQueueBadge?.(queue.length);
        window.toast('Vídeo atualizado na fila!', 'success');
        window.Router?.navigate('queue');
        return;
      }
    }
    queue.push(job);
    localStorage.setItem('df_queue', JSON.stringify(queue));
    window.updateQueueBadge(queue.length);
    window.toast('Vídeo adicionado à fila!', 'success');
    window.Router?.navigate('queue');
  }

  /* ════════════════════════════════════════════════════════
     ESTILOS INLINE
     ════════════════════════════════════════════════════════ */
  function renderStyles() {
    return `<style>
.wizard-view { display:flex; flex-direction:column; gap:0; max-width:860px; margin:0 auto; }

/* Step indicator */
.step-indicator { display:flex; align-items:center; justify-content:center; padding:0 0 28px; gap:0; }
.step-connector { flex:1; max-width:64px; height:2px; background:var(--border); transition:background var(--trans-md); }
.connector-done { background:var(--grad-h); }
.step-bubble-wrap { display:flex; flex-direction:column; align-items:center; gap:6px; cursor:default; }
.step-done .step-bubble-wrap, .step-pending .step-bubble-wrap { cursor:pointer; }
.step-bubble {
  width:32px; height:32px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  font-family:var(--font-display); font-size:12px; font-weight:700;
  border:2px solid var(--border); color:var(--text-muted);
  transition:all var(--trans-md);
}
.step-done .step-bubble   { background:rgba(74,222,128,0.15); border-color:var(--green); color:var(--green); }
.step-active .step-bubble { background:var(--grad); border-color:transparent; color:#040d04; box-shadow:0 0 16px rgba(74,222,128,0.4); }
.step-label { font-size:10px; font-family:var(--font-display); letter-spacing:0.06em; color:var(--text-dim); white-space:nowrap; }
.step-active .step-label  { color:var(--green); }
.step-done .step-label    { color:var(--text-muted); }
.step-bubble svg { width:14px; height:14px; }

/* Wizard body */
.wizard-body { background:var(--surface-2); border:1px solid var(--border); border-radius:var(--radius-lg); overflow:hidden; }
.wizard-content { padding:32px; min-height:420px; }
.wizard-nav {
  display:flex; align-items:center; justify-content:space-between;
  padding:16px 24px; border-top:1px solid var(--border);
  background:var(--surface-1);
}
.wizard-nav-center { flex:1; display:flex; justify-content:center; }
.wizard-step-info { font-family:var(--font-display); font-size:10px; letter-spacing:0.1em; color:var(--text-dim); }
.wizard-nav button[disabled] { opacity:0.3; pointer-events:none; }

/* Step sections */
.step-section { display:flex; flex-direction:column; gap:24px; }
.step-head { margin-bottom:4px; }
.step-title { font-family:var(--font-display); font-size:20px; font-weight:900; letter-spacing:0.04em; }
.step-sub   { font-size:13px; color:var(--text-muted); margin-top:5px; }

/* Step 1: Nicho */
.niche-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; }
.niche-card {
  display:flex; flex-direction:column; align-items:center; gap:8px;
  padding:16px 8px; border-radius:var(--radius-sm); border:1px solid var(--border);
  background:var(--surface-3); cursor:pointer;
  transition:all var(--trans); text-align:center;
}
.niche-card:hover { border-color:var(--niche-color,var(--green)); background:rgba(74,222,128,0.05); transform:translateY(-2px); }
.niche-selected   { border-color:var(--niche-color,var(--green)) !important; background:rgba(74,222,128,0.08) !important; box-shadow:0 0 14px rgba(74,222,128,0.2); }
.niche-emoji { font-size:24px; line-height:1; }
.niche-label { font-size:11px; font-weight:600; font-family:var(--font-display); letter-spacing:0.05em; color:var(--text-sec); }

/* Topic input */
.topic-section { display:flex; flex-direction:column; gap:10px; }
.field-label { font-size:11px; font-family:var(--font-display); letter-spacing:0.08em; color:var(--text-muted); text-transform:uppercase; }
.topic-input-wrap { display:flex; align-items:center; gap:10px; background:var(--surface-3); border:1px solid var(--border); border-radius:var(--radius-sm); padding:0 14px; transition:border-color var(--trans); }
.topic-input-wrap:focus-within { border-color:var(--border-bright); }
.topic-input-wrap svg { width:15px; height:15px; color:var(--text-dim); flex-shrink:0; }
.topic-input { flex:1; background:none; border:none; outline:none; color:var(--text); font-family:var(--font-body); font-size:14px; padding:13px 0; }
.topic-input::placeholder { color:var(--text-dim); }
.char-count { font-size:11px; color:var(--text-dim); white-space:nowrap; }
.suggestions { display:flex; flex-wrap:wrap; gap:7px; align-items:center; }
.suggestions-label { font-size:11px; color:var(--text-dim); }
.suggestion-chip { font-size:11px; padding:4px 12px; border-radius:99px; border:1px solid var(--border); background:var(--surface-3); color:var(--text-sec); cursor:pointer; transition:all var(--trans); }
.suggestion-chip:hover { border-color:var(--border-bright); color:var(--green); }

/* Step 2: Script */
.script-toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.script-meta  { display:flex; align-items:center; gap:8px; }
.script-topic-tag { font-size:12px; color:var(--text-sec); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:280px; }
.script-actions { display:flex; gap:8px; }
.script-box { border:1px solid var(--border); border-radius:var(--radius-sm); overflow:hidden; min-height:280px; background:var(--surface-3); }
.script-textarea { width:100%; min-height:280px; background:none; border:none; outline:none; resize:vertical; color:var(--text); font-family:var(--font-body); font-size:13px; line-height:1.7; padding:18px; }
.script-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:280px; gap:8px; color:var(--text-muted); }
.script-empty-icon { width:52px; height:52px; border-radius:14px; background:var(--surface-4); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; margin-bottom:8px; }
.script-empty-icon svg { width:24px; height:24px; color:var(--text-dim); }
.script-empty strong { color:var(--green); }
.script-empty-sub { font-size:11px; }
.script-generating { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:280px; gap:14px; }
.gen-spinner { width:36px; height:36px; border:3px solid var(--border-md); border-top-color:var(--green); border-radius:50%; animation:spin 0.7s linear infinite; }
.gen-text { font-size:13px; color:var(--text-muted); font-family:var(--font-display); letter-spacing:0.06em; }
.script-stats { display:flex; gap:20px; padding:10px 0 0; }
.script-stat { display:flex; align-items:center; gap:5px; font-size:11px; color:var(--text-muted); }
.script-stat svg { width:13px; height:13px; }

/* Step 3: Voz */
.voices-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
.voice-card {
  display:flex; align-items:center; gap:10px; padding:13px;
  border:1px solid var(--border); border-radius:var(--radius-sm);
  background:var(--surface-3); cursor:pointer; transition:all var(--trans);
}
.voice-card:hover  { border-color:var(--border-bright); }
.voice-selected    { border-color:var(--green) !important; background:rgba(74,222,128,0.07) !important; }
.voice-avatar { width:34px; height:34px; border-radius:8px; background:var(--grad); display:flex; align-items:center; justify-content:center; font-family:var(--font-display); font-size:13px; font-weight:700; color:#040d04; flex-shrink:0; }
.voice-info { flex:1; min-width:0; }
.voice-name { font-size:13px; font-weight:600; color:var(--text); }
.voice-meta { font-size:10px; color:var(--text-muted); margin-top:2px; }
.voice-bars { display:flex; align-items:center; gap:2px; height:20px; }
.voice-bars .bar { width:3px; height:var(--bh); border-radius:99px; background:var(--border-md); transition:background var(--trans); }
.bars-active .bar { background:var(--green); animation:barPulse 0.8s ease-in-out infinite alternate; }
.bar:nth-child(odd)  { animation-delay:0.1s; }
.bar:nth-child(even) { animation-delay:0.3s; }
@keyframes barPulse { from { transform:scaleY(0.5); opacity:0.5; } to { transform:scaleY(1); opacity:1; } }

.voice-settings { background:var(--surface-3); border:1px solid var(--border); border-radius:var(--radius-sm); padding:18px; }
.voice-setting-row { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
.voice-setting-group { display:flex; flex-direction:column; gap:10px; }
.slider-wrap { display:flex; align-items:center; gap:8px; }
.slider-min,.slider-max { font-size:11px; color:var(--text-dim); font-family:var(--font-display); white-space:nowrap; }
.df-slider { flex:1; -webkit-appearance:none; height:4px; background:var(--surface-4); border-radius:99px; outline:none; }
.df-slider::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:var(--grad); cursor:pointer; box-shadow:var(--glow-sm); }
.slider-val { font-family:var(--font-display); font-size:12px; color:var(--green); width:40px; text-align:right; }
.tone-options { display:flex; gap:6px; flex-wrap:wrap; }
.tone-btn { padding:5px 12px; border-radius:99px; border:1px solid var(--border); background:var(--surface-4); font-size:12px; color:var(--text-muted); cursor:pointer; transition:all var(--trans); text-transform:capitalize; }
.tone-btn:hover { border-color:var(--border-md); color:var(--text); }
.tone-active  { background:rgba(74,222,128,0.12); border-color:var(--green); color:var(--green); }

/* Step 4: Visual */
.visual-section { display:flex; flex-direction:column; gap:12px; }
.bg-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
.bg-preset { height:64px; border-radius:var(--radius-sm); border:2px solid transparent; cursor:pointer; display:flex; align-items:flex-end; padding:6px 8px; position:relative; transition:all var(--trans); }
.bg-preset:hover { border-color:rgba(255,255,255,0.25); transform:scale(1.03); }
.bg-selected { border-color:var(--green) !important; box-shadow:0 0 12px rgba(74,222,128,0.3); }
.bg-label { font-size:10px; color:rgba(255,255,255,0.7); font-family:var(--font-display); letter-spacing:0.04em; }
.bg-check { position:absolute; top:6px; right:6px; width:18px; height:18px; border-radius:50%; background:var(--green); display:flex; align-items:center; justify-content:center; }
.bg-check svg { width:10px; height:10px; color:#040d04; }
.transitions-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:8px; }
.transition-btn { display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 6px; border-radius:var(--radius-sm); border:1px solid var(--border); background:var(--surface-3); cursor:pointer; transition:all var(--trans); font-size:11px; color:var(--text-muted); }
.transition-btn:hover { border-color:var(--border-md); color:var(--text); }
.trans-active { border-color:var(--green); background:rgba(74,222,128,0.08); color:var(--green); }
.trans-icon { font-size:18px; }
.visual-toggles { display:flex; flex-direction:column; gap:0; border:1px solid var(--border); border-radius:var(--radius-sm); overflow:hidden; }
.toggle-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; background:var(--surface-3); gap:16px; }
.toggle-row + .toggle-row { border-top:1px solid var(--border); }
.toggle-label { font-size:13px; font-weight:600; color:var(--text); }
.toggle-sub   { font-size:11px; color:var(--text-muted); margin-top:2px; }
.toggle-switch { position:relative; flex-shrink:0; }
.toggle-switch input { opacity:0; position:absolute; width:0; height:0; }
.toggle-track { display:block; width:40px; height:22px; border-radius:99px; background:var(--surface-4); border:1px solid var(--border); cursor:pointer; transition:all var(--trans); position:relative; }
.toggle-thumb { position:absolute; top:3px; left:3px; width:14px; height:14px; border-radius:50%; background:var(--text-dim); transition:all var(--trans); }
.toggle-switch input:checked + .toggle-track { background:rgba(74,222,128,0.2); border-color:var(--green); }
.toggle-switch input:checked + .toggle-track .toggle-thumb { left:21px; background:var(--green); box-shadow:0 0 8px rgba(74,222,128,0.5); }

/* Step 5: YouTube */
.yt-form { display:flex; flex-direction:column; gap:18px; }
.field-group { display:flex; flex-direction:column; gap:7px; }
.field-hint  { font-size:11px; color:var(--text-dim); }
.df-input, .df-textarea, .df-select {
  background:var(--surface-3); border:1px solid var(--border); border-radius:var(--radius-sm);
  color:var(--text); font-family:var(--font-body); font-size:13px; outline:none;
  padding:11px 14px; transition:border-color var(--trans); width:100%;
}
.df-input:focus, .df-textarea:focus, .df-select:focus { border-color:var(--border-bright); }
.df-input::placeholder, .df-textarea::placeholder { color:var(--text-dim); }
.df-textarea { resize:vertical; }
.df-select { cursor:pointer; appearance:none; background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' fill='none' stroke='%234ade8066' stroke-width='2' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 12px center; background-size:16px; padding-right:36px; }
.yt-row-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.tags-input-wrap { display:flex; flex-wrap:wrap; gap:6px; align-items:center; background:var(--surface-3); border:1px solid var(--border); border-radius:var(--radius-sm); padding:8px 10px; min-height:44px; transition:border-color var(--trans); }
.tags-input-wrap:focus-within { border-color:var(--border-bright); }
.tag-chip { display:inline-flex; align-items:center; gap:4px; padding:3px 8px; background:rgba(74,222,128,0.12); border:1px solid rgba(74,222,128,0.25); border-radius:99px; font-size:11px; color:var(--green); }
.tag-remove { background:none; border:none; color:var(--green); font-size:14px; line-height:1; cursor:pointer; padding:0; }
.tags-input { background:none; border:none; outline:none; color:var(--text); font-family:var(--font-body); font-size:12px; min-width:120px; padding:2px 4px; }
.tags-input::placeholder { color:var(--text-dim); }
.publish-options { display:flex; gap:10px; }
.publish-opt { display:flex; align-items:center; gap:7px; padding:9px 16px; border:1px solid var(--border); border-radius:var(--radius-sm); background:var(--surface-3); cursor:pointer; font-size:13px; color:var(--text-muted); transition:all var(--trans); }
.publish-opt input { accent-color:var(--green); width:14px; height:14px; }
.publish-opt:hover { border-color:var(--border-md); color:var(--text); }
.opt-active { border-color:var(--green); color:var(--green); background:rgba(74,222,128,0.07); }

/* Step 6: Confirmar */
.confirm-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.confirm-item { display:flex; align-items:flex-start; gap:10px; padding:10px 14px; background:var(--surface-3); border:1px solid var(--border); border-radius:var(--radius-sm); }
.confirm-icon { font-size:18px; flex-shrink:0; line-height:1.4; }
.confirm-body { display:flex; flex-direction:column; gap:2px; min-width:0; }
.confirm-label { font-size:10px; font-family:var(--font-display); letter-spacing:0.08em; color:var(--text-dim); text-transform:uppercase; }
.confirm-value { font-size:13px; color:var(--text); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.confirm-cta { background:var(--grad-card); border:1px solid var(--border-md); border-radius:var(--radius-sm); padding:16px 20px; display:flex; flex-direction:column; gap:8px; }
.confirm-estimate, .confirm-credits { display:flex; align-items:center; gap:8px; font-size:13px; color:var(--text-muted); }
.confirm-estimate svg, .confirm-credits svg { width:15px; height:15px; color:var(--green); flex-shrink:0; }
.confirm-estimate strong, .confirm-credits strong { color:var(--text); }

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

/* Tab4 Voz+Visual */
.tab4-nav { display:flex; gap:2px; background:var(--bg-card); border-radius:8px; padding:3px; margin-bottom:20px; }
.tab4-btn { flex:1; padding:8px; background:transparent; border:none; color:var(--text-muted); border-radius:6px; cursor:pointer; font-size:12px; font-family:var(--font-body); transition:all .2s; }
.tab4-btn.tab4-active { background:rgba(74,222,128,.12); color:var(--green); font-weight:600; }

/* Step 5: SEO & GEO */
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
.thumb-preview { background:var(--bg-card); border:1px dashed var(--border); border-radius:8px; min-height:80px; display:flex; align-items:center; justify-content:center; padding:12px; }

/* Step 6: Editor */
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
</style>`;
  }

  /* ── Registro ────────────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views['create'] = { render, init };
})();
