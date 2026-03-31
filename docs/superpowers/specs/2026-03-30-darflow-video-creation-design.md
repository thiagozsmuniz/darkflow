# DARFLOW — Video Creation Redesign
**Data:** 2026-03-30
**Escopo:** Expansão da view `create-video.js` (Etapa 3) com geração real de vídeo por IA, SEO/GEO multi-plataforma, thumbnail AI e editor básico inline

---

## 1. Visão Geral

Refatorar o wizard "Criar Vídeo" de 6 para 6 passos reestruturados, adicionando:
- Seleção de provedor de IA por tipo (vídeo, thumbnail, LLM SEO)
- Geração real de vídeo via APIs externas chamadas do frontend
- Otimização SEO por plataforma (YouTube, Instagram, TikTok, LinkedIn, Facebook)
- GEO (Generative Engine Optimization) para motores de busca com IA
- Geração de thumbnail via IA (5 modos incluindo Canvas Design local)
- Player com editor básico inline no passo de confirmação

---

## 2. Arquitetura

### Arquivos afetados
| Arquivo | Mudança |
|---|---|
| `views/create-video.js` | Refatoração completa — novo passo 2, passo 4 mesclado, passo 5 expandido, passo 6 com editor |
| `js/data.js` | Novos dados: `AI_PROVIDERS`, `THUMB_PROVIDERS`, `SEO_PLATFORMS`, `GEO_ENGINES` |
| `js/components.js` | Novo helper `window.DFAi` para chamadas de API |

### Helper `window.DFAi`
```js
// Centraliza todas as chamadas de IA. Lê API keys do localStorage.
DFAi.call(provider, endpoint, payload) → Promise<result>
DFAi.getKey(provider)  // lê de localStorage['df_key_<provider>']
DFAi.setKey(provider, key)  // salvo via Settings (Etapa 8)
```

### Novo estado do wizard
```js
let state = {
  // — Passos existentes (sem mudança) —
  step: 1,
  niche: null,
  topic: '',
  script: '',
  voice: 'ana',
  bgPreset: 'grad-dark',
  transition: 'smooth',
  captions: true,

  // — Passo 2: IA & Produção (NOVO) —
  aiVideoProvider: 'fal',        // 'runway' | 'fal' | 'veo' | 'heygen'
  aiVideoModel: 'kling-1.6',     // depende do provider
  aiVideoDuration: 30,           // segundos
  aiVideoRatio: '16:9',          // '16:9' | '9:16' | '1:1'
  aiThumbProvider: 'flux',       // 'flux' | 'dalle' | 'ideogram' | 'imagen' | 'canvas'
  aiSeoLLM: 'claude',            // 'claude' | 'gpt4o' | 'gemini'
  aiVideoUrl: '',                // URL do vídeo gerado
  aiVideoStatus: 'idle',         // 'idle' | 'generating' | 'done' | 'error'

  // — Passo 5: SEO & GEO (EXPANDIDO) —
  seoScore: 0,
  seoKeywords: [],
  geoTarget: '',                 // cidade/região (opcional)
  geoEngines: ['perplexity', 'chatgpt', 'google-ai', 'bing'],
  geoEntities: [],               // extraídas do roteiro pela IA
  geoQA: [],                     // [{q, a}] para snippets
  geoFacts: [],                  // fatos citáveis
  geoSchema: '',                 // JSON-LD VideoObject
  platforms: {
    youtube:   { enabled: true,  title: '', desc: '', tags: [] },
    instagram: { enabled: true,  caption: '', hashtags: [] },
    tiktok:    { enabled: true,  caption: '', hashtags: [] },
    linkedin:  { enabled: false, title: '', desc: '' },
    facebook:  { enabled: false, title: '', desc: '' },
  },
  thumbPrompt: '',
  thumbUrl: '',

  // — Passo 6: Editor (NOVO) —
  editTrimIn: 0,
  editTrimOut: null,
  editSpeed: 1.0,
  editVolume: 80,
  editOverlayText: '',
  editOverlayPosition: 'end',
  editFilter: 'original',
  editBgMusic: '',
};
```

---

## 3. Novo Fluxo — 6 Passos

```
Passo 1  Nicho & Tópico       (existente, sem mudança)
Passo 2  IA & Produção        (NOVO)
Passo 3  Roteiro              (existente + melhorias de IA)
Passo 4  Voz + Visual         (mesclagem dos antigos passos 3 e 4)
Passo 5  SEO & GEO            (substitui passo YouTube, expandido)
Passo 6  Confirmar & Editar   (expandido com player + editor)
```

---

## 4. Passo 2 — IA & Produção (NOVO)

### Provedores de vídeo suportados
| Provider | Modelos | Endpoint base |
|---|---|---|
| RunwayML Gen-3 | gen3a_turbo | `https://api.runwayml.com/v1` |
| fal.ai | kling-1.6, wan-2.1, hailuo-02 | `https://fal.run` |
| Veo 2 (Google) | veo-2.0-generate-001 | `https://generativelanguage.googleapis.com` |
| HeyGen | avatar_video_v2 | `https://api.heygen.com/v2` |

### Provedores de thumbnail suportados
| Provider | Modelo | Endpoint |
|---|---|---|
| fal.ai FLUX Pro 1.1 | fal-ai/flux-pro/v1.1 | `https://fal.run` |
| DALL·E 3 (OpenAI) | dall-e-3 | `https://api.openai.com/v1/images/generations` |
| Ideogram 2.0 | ideogram-ai/ideogram-v2 | `https://api.ideogram.ai/generate` |
| Gemini Imagen 3 | imagen-3.0-generate-002 | `https://generativelanguage.googleapis.com` |
| Canvas Design | skill local | agente gera `.png` via `canvas-design` skill — **não usa API externa**; o usuário clica "Gerar com Canvas" e o agente executa a skill, salvando o PNG localmente; o wizard exibe via URL de objeto local (`URL.createObjectURL`) |

### LLMs para SEO/GEO
- Claude (claude-sonnet-4-6) via `https://api.anthropic.com/v1/messages`
- GPT-4o via `https://api.openai.com/v1/chat/completions`
- Gemini Pro via `https://generativelanguage.googleapis.com`

### UI do Passo 2
- Cards clicáveis por categoria (vídeo / thumbnail / LLM)
- Ao selecionar provider de vídeo: dropdown de modelo, campos de duração e proporção
- Chip de estimativa de custo e tempo calculado localmente
- Botão "✦ Testar conexão" que valida a API key configurada

---

## 5. Passo 3 — Roteiro (melhorias de IA)

Mantém estrutura existente. Adições:
- **Botão "✦ Melhorar trecho"** — seleciona texto no textarea e reescreve via LLM
- **Botão "✦ Gerar hook"** — sugere abertura de alto impacto para o roteiro
- **Score de retenção** — estimativa textual (ex: "gancho forte, conclusão fraca")

---

## 6. Passo 4 — Voz + Visual (mesclado)

Sub-tabs: **Voz** | **Visual**
Conteúdo idêntico aos antigos passos 3 e 4, com adições:
- **Tab Voz**: chip "✦ Voz recomendada para este nicho" com base no state.niche
- **Tab Visual**: botão "✦ Sugerir estilo visual" analisa o roteiro e sugere preset de background

---

## 7. Passo 5 — SEO & GEO (EXPANDIDO)

### Estrutura em 3 abas

**Aba 1 — SEO por Plataforma**
- Score SEO global (0–100) calculado localmente com heurísticas (tamanho do título, presença de keywords, número de tags)
- Botão "✦ Gerar todos os campos com IA" — preenche todas as plataformas em uma chamada
- Tabs: YouTube | Instagram | TikTok | LinkedIn | Facebook
- Campos por plataforma:
  - YouTube: título (max 100), descrição (max 5000), tags (max 500 chars total)
  - Instagram: caption (max 2200), hashtags (max 30)
  - TikTok: caption (max 2200), hashtags (max 30)
  - LinkedIn: título (max 200), descrição (max 3000)
  - Facebook: título (max 255), descrição (max 63206)

**Aba 2 — GEO para IAs**
- Seleção de motores-alvo: Perplexity AI, ChatGPT Search, Google AI Overviews, Bing Copilot, Grok
- **Entidades semânticas** — extraídas do roteiro via LLM (nomes, conceitos, organizações)
- **Pares Q&A** — 3–5 perguntas que o vídeo responde, com respostas curtas (formato snippet)
- **Fatos citáveis** — 3–5 afirmações/dados factuais do roteiro que motores de IA podem referenciar
- **Schema VideoObject** — JSON-LD gerado automaticamente para embed em site/blog
- **GEO local** — campo opcional cidade/estado/país para enriquecer keywords geográficas
- Botão "✦ Gerar GEO completo" — popula todos os campos acima com um prompt ao LLM

**Aba 3 — Thumbnail**
- Seletor de modo: FLUX | DALL·E 3 | Ideogram | Imagen 3 | Canvas Design
- Campo de prompt editável (gerado automaticamente do roteiro, editável)
- Botão "✦ Gerar Thumbnail" — chama API e mostra preview 1280×720
- Botão "Upload manual" — fallback para imagem local
- Preview com dimensões corretas

---

## 8. Passo 6 — Confirmar & Editar

### Layout
Duas colunas:
- **Esquerda**: player de vídeo HTML5 + timeline de corte
- **Direita**: controles de edição básica

### Player
- `<video>` nativo com controles customizados
- Barra de progresso clicável
- Fullscreen toggle

### Timeline de corte
- Waveform visual simulado (baseado em duração)
- Marcadores IN/OUT arrastáveis (via mouse drag)
- Atualiza `state.editTrimIn` e `state.editTrimOut`
- Nota: corte real aplicado via metadados enviados para a fila; o player preview apenas simula o IN/OUT

### Controles de edição
| Controle | Opções |
|---|---|
| Velocidade | 0.5× / 0.75× / 1× / 1.25× / 1.5× |
| Volume | Slider 0–100% |
| Texto sobreposto | Input livre + posição (início / fim / personalizado com timestamp) |
| Filtro visual | Original / Cinematic / Vibrant / Dark (aplicado via CSS filter no preview) |
| Música de fundo | Seletor de faixa de biblioteca local + volume independente |
| **Legendas com IA** | Geração automática via LLM a partir do roteiro (`state.script`) |

### Legendas com IA — detalhe
- Botão **"✦ Gerar Legendas"** no editor aciona o LLM configurado (`state.aiSeoLLM`)
- O LLM recebe o roteiro e retorna um array de cues no formato WebVTT: `[{ start, end, text }]`
- As legendas são exibidas sobre o player durante a prévia (overlay `<div>` sincronizado com `timeupdate`)
- Opções de estilo: fonte (Syne / Orbitron), tamanho (P / M / G), cor (branco / amarelo / verde)
- Posição: inferior-centro (padrão YouTube) ou superior
- Toggle on/off para visualizar com/sem legenda no preview
- O cue array é serializado em `state.editCaptions` e enviado junto com o job na fila para aplicação final

### Rodapé de confirmação
- Chips de resumo: provider de vídeo, thumbnail, score SEO, motores GEO ativos
- Custo estimado da geração
- Botão **"➤ Enviar para Fila"** — serializa o `state` completo e adiciona à queue

---

## 9. IA em Todos os Passos — Mapa de Assistência

| Passo | Ações de IA disponíveis |
|---|---|
| 1 — Nicho | Sugestões de tópicos trending, volume de busca estimado, análise de concorrência |
| 2 — IA & Produção | Recomendação de provider por nicho, estimativa de custo/tempo |
| 3 — Roteiro | Gerar roteiro (existente), melhorar trecho, gerar hook, score de retenção |
| 4 — Voz + Visual | Voz recomendada por nicho, estilo visual sugerido pelo roteiro |
| 5 — SEO & GEO | Gerar todos os campos SEO, extrair entidades, gerar Q&A, fatos citáveis, schema, prompt de thumbnail |
| 6 — Confirmar | Revisão final com alertas, custo estimado |

---

## 9b. Geração Assíncrona de Vídeo

Provedores como RunwayML e fal.ai retornam um `request_id` e exigem polling para obter o resultado. Fluxo:

1. Frontend chama endpoint de criação → recebe `{ request_id }`
2. `state.aiVideoStatus = 'generating'` — Passo 2 mostra spinner com progresso estimado
3. Poll a cada 5s no endpoint de status: `GET /status/{request_id}`
4. Quando `status === 'completed'` → salva URL em `state.aiVideoUrl`, avança automaticamente
5. Timeout após 180s → toast de erro, `state.aiVideoStatus = 'error'`
6. O usuário pode navegar pelos outros passos enquanto o vídeo gera (o spinner fica na topbar)

Veo 2 (Google) e HeyGen seguem fluxo similar com seus próprios endpoints de polling.

---

## 9c. IA no Passo 1 — Sugestões de Tópico

As sugestões de "trending" e "volume de busca" são geradas via chamada ao LLM configurado (`state.aiSeoLLM`) com um prompt que solicita tópicos em alta para o nicho selecionado + estimativas de volume relativo. Não consulta APIs externas de SEO (ex: Ahrefs, SEMrush) nesta versão — é inferência do LLM com base em seu conhecimento de treino.

---

## 10. Tratamento de Erros

- API key ausente → alerta inline no Passo 2 com link para Settings
- Timeout de geração de vídeo (>120s) → toast de erro + opção de usar vídeo mock
- Chamada de LLM falha → campos ficam editáveis manualmente, toast de aviso
- Geração de thumbnail falha → fallback para upload manual
- Canvas Design → sempre disponível offline como fallback

---

## 11. O que NÃO está neste escopo

- Upload real para YouTube/redes sociais (Etapa posterior)
- Edição de vídeo destrutiva (re-encoding) — edições são metadados enviados à fila
- Autenticação com provedores OAuth
- Backend/servidor — tudo frontend, keys no localStorage
