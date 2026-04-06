# Spec: Batch Create View (Etapa 4)

**Date:** 2026-04-03
**File:** `views/batch-create.js`
**Route:** `batch` → `window.Views.batch`

---

## Overview

A view de Criação em Lote permite criar múltiplos jobs de vídeo de uma vez. O usuário define configurações compartilhadas (nicho, canal, AI provider, voz), especifica tópicos (manualmente ou via IA), pré-visualiza a lista de jobs a criar, e envia tudo para a fila de uma vez.

---

## Layout

```
┌─────────────────────────────────────────────────────────┐
│  Criação em Lote                                         │
│  ─────────────────────────────────────────────────────── │
│  ┌── Configurações ──────────────────────────────────┐  │
│  │  [Nicho ▾]  [Canal ▾]  [AI Provider ▾]  [Voz ▾] │  │
│  └───────────────────────────────────────────────────┘  │
│  ─────────────────────────────────────────────────────── │
│  Tópicos                    [5 tópicos] [✨ Gerar com IA]│
│  ┌────────────────────────────────────────────────────┐  │
│  │ Um tópico por linha...                             │  │
│  │                                                    │  │
│  └────────────────────────────────────────────────────┘  │
│                             [Pré-visualizar →]           │
│  ─────────────────────────────────────────────────────── │
│  Preview (quando ativo)                                  │
│  [💰] Como investir R$100          fal.ai · Ana    [✕]  │
│  [💰] Melhores ETFs para 2026      fal.ai · Ana    [✕]  │
│  ─────────────────────────────────────────────────────── │
│  3 vídeos prontos para envio       [Adicionar à Fila]   │
└─────────────────────────────────────────────────────────┘
```

---

## Componentes

### 1. Cabeçalho

- Título "Criação em Lote"
- Subtítulo "Configure uma vez, crie vários vídeos"

### 2. Bloco de Configurações Compartilhadas

Grid 2×2 com 4 selects:

| Campo | Fonte | Default |
|---|---|---|
| Nicho | NICHES array (9 opções + custom) | `'financas'` |
| Canal | `localStorage('df_channels')` | primeiro canal |
| AI Provider de Vídeo | `window.DFData.aiVideoProviders` | `'fal'` |
| Voz | VOICES array (6 opções) | `'ana'` |

Cada select tem label acima. Nicho mostra ícone + label. Canal mostra nome. Provider mostra label. Voz mostra nome + estilo.

### 3. Bloco de Tópicos

**Header da seção:**
- Label "Tópicos"
- Contador dinâmico "X tópicos" (conta linhas não-vazias no textarea)
- Botão "✨ Gerar com IA" com dropdown inline de quantidade: 5 / 10 / 20

**Textarea:**
- `<textarea>` com placeholder "Um tópico por linha..."
- Altura mínima 200px, resize vertical
- Cada linha não-vazia = um tópico

**Geração com IA:**
- Ao clicar "✨ Gerar com IA", abre dropdown com opções: 5, 10, 20 tópicos
- Ao selecionar quantidade: fecha dropdown, mostra loading spinner no botão
- Chama `window.DFAi.callLLM('claude', prompt)` onde prompt é:
  ```
  Gere [N] títulos de vídeos do YouTube sobre [nicheLabel] em português brasileiro.
  Cada título deve ser específico, atraente e otimizado para SEO.
  Retorne apenas os títulos, um por linha, sem numeração ou marcadores.
  ```
- Substitui conteúdo do textarea com o resultado (uma linha por tópico)
- Se LLM não estiver configurado (`window.DFAi` ausente ou chave ausente): `window.toast('Configure uma chave de API nas Configurações', 'warning')`
- Se erro na chamada: `window.toast('Erro ao gerar tópicos. Tente novamente.', 'error')`

**Botão "Pré-visualizar →":**
- Validação antes de mostrar preview:
  - Pelo menos 1 tópico não-vazio
  - Se nenhum tópico: `window.toast('Adicione pelo menos um tópico', 'warning')`
- Ao passar validação: renderiza o bloco de preview

### 4. Bloco de Preview

Visível apenas após clicar "Pré-visualizar →". Oculto por padrão.

**Lista de jobs:**
Cada item da lista mostra:
- Ícone do nicho (emoji)
- Tópico truncado (máx 60 chars + "...")
- Provider selecionado + Voz selecionada
- Botão ✕ para remover este item da lista

**Rodapé do preview:**
- Contador "X vídeos prontos para envio"
- Botão "← Editar" (volta para edição, oculta preview)
- Botão "Adicionar à Fila" (accent color, desabilitado se lista vazia)

**Se todos os itens forem removidos:** oculta preview e mostra mensagem "Todos os itens foram removidos. Adicione novos tópicos."

### 5. Estado de Loading

Durante geração IA:
- Botão "✨ Gerar com IA" fica desabilitado e mostra "⏳ Gerando..."
- Textarea fica readonly
- Ao completar: textarea editável novamente, botão restaurado

---

## Criação dos Jobs

Ao clicar "Adicionar à Fila":

```js
const job = {
  id:               Date.now() + index,  // garante unicidade em lote
  status:           'queued',
  createdAt:        new Date().toISOString(),
  niche:            state.niche,
  nicheCustomLabel: '',
  topic:            topicText,
  script:           '',             // preenchido pelo motor futuro
  aiVideoProvider:  state.provider,
  aiVideoModel:     defaultModelForProvider(state.provider),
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
};
```

**`defaultModelForProvider(provider)`:**
```js
const PROVIDER_DEFAULT_MODELS = {
  fal:    'fal-ai/kling-video/v1.6/pro/text-to-video',
  runway: 'gen3a_turbo',
  veo:    'veo-2.0-generate-001',
  heygen: 'avatar_video_v2',
};
```

**Após enviar:**
1. Lê `localStorage('df_queue')`, faz push de todos os jobs, salva
2. `window.updateQueueBadge?.(queue.length)`
3. `window.toast(`${jobs.length} vídeos adicionados à fila!`, 'success')`
4. `window.Router?.navigate('queue')`

---

## Estado Interno

```js
let state = {
  niche:    'financas',
  channel:  null,     // id do canal (Number)
  provider: 'fal',
  voice:    'ana',
  topics:   '',       // conteúdo do textarea
  preview:  [],       // array de strings (tópicos confirmados para envio)
  showPreview: false,
  generating: false,
};
```

---

## Constantes Locais

```js
const NICHES = [
  { id: 'financas',    label: 'Finanças',      icon: '💰' },
  { id: 'tecnologia',  label: 'Tecnologia',    icon: '💻' },
  { id: 'saude',       label: 'Saúde',          icon: '🏥' },
  { id: 'educacao',    label: 'Educação',       icon: '📚' },
  { id: 'lifestyle',   label: 'Lifestyle',     icon: '✨' },
  { id: 'motivacional',label: 'Motivacional',  icon: '💪' },
  { id: 'culinaria',   label: 'Culinária',     icon: '🍕' },
  { id: 'noticias',    label: 'Notícias',      icon: '🌍' },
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
```

---

## Segurança

- `escHtml()` em todo conteúdo dinâmico renderizado via innerHTML (nomes de nicho, tópicos na preview, labels de provider/voice)
- Tópicos do textarea são strings do usuário — sempre escapados antes de inserir no DOM
- IDs de jobs: `Date.now() + index` para garantir unicidade em lote

---

## Estrutura do IIFE

```js
window.Views.batch = (function () {
  // constants: NICHES, VOICES, PROVIDER_DEFAULT_MODELS
  let state = { ... };

  function escHtml(str) { ... }
  function getStyles() { ... }
  function render() { ... }
  function init() { ... }
  function _renderSelects() { ... }     // popula os 4 selects dinamicamente
  function _getTopics() { ... }          // retorna array de linhas não-vazias do textarea
  function _updateCounter() { ... }      // atualiza contador "X tópicos"
  function _generateAI(count) { ... }    // chama DFAi.callLLM, preenche textarea
  function _renderPreview() { ... }      // constrói lista de preview
  function _removePreviewItem(idx) { ... }
  function _submitQueue() { ... }        // cria jobs e salva em localStorage
  function _bindEvents() { ... }
  function _onClick(e) { ... }

  window.Views = window.Views || {};
  window.Views.batch = { render, init };
})();
```

---

## CSS

Prefixo `bc-`. Usa `var(--accent, #4ade80)` e `var(--accent-bg, #4ade8020)`. Dark theme.

Classes principais:
- `.bc-view`, `.bc-title`, `.bc-subtitle`
- `.bc-section`, `.bc-section-title`
- `.bc-config-grid` (grid 2×2), `.bc-field`, `.bc-label`, `.bc-select`
- `.bc-topics-header`, `.bc-topic-count`, `.bc-btn-generate`, `.bc-gen-dropdown`
- `.bc-textarea`
- `.bc-btn-preview`
- `.bc-preview`, `.bc-preview-item`, `.bc-preview-icon`, `.bc-preview-topic`, `.bc-preview-meta`, `.bc-preview-remove`
- `.bc-preview-footer`, `.bc-preview-count`, `.bc-btn-edit`, `.bc-btn-submit`
- Loading state: `.bc-btn-generate--loading`
