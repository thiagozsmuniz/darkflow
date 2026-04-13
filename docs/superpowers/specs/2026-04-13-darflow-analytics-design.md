# Spec: Analytics View (Etapa 6)

**File:** `views/analytics.js`
**Route:** `analytics` → `window.Views.analytics`
**CSS prefix:** `an-`
**Pattern:** IIFE idêntico às demais views (`render` + `init`, `window.Views.analytics = { render, init }`)

---

## 1. Visão Geral

A view Analytics exibe métricas de desempenho consolidadas ou por canal, filtradas por período. Os dados vêm de duas fontes:

- `window.DFData.analytics` — dados mock de 30 dias (views, receita, rpm, inscritos por dia)
- `window.DFData.channels` — stats por canal (subs, views, rpm, revenue, monetized)
- `localStorage('df_queue')` — jobs reais com `status: 'done'` para a tabela de vídeos

---

## 2. Estado Interno

```js
let state = {
  channel:    'all',        // 'all' | Number (id do canal)
  period:     '30d',        // '7d' | '30d' | '90d' | 'custom'
  customFrom: '',           // ISO date string (usado só quando period === 'custom')
  customTo:   '',           // ISO date string
};
```

---

## 3. Layout e Seções

### 3.1 Header

Linha com título e controles lado a lado (flex, space-between):

```
Analytics                  [dropdown canal ▾]  [7d] [30d★] [90d] [📅]
```

**Dropdown de canal:**
- Opção "Todos os canais" (value `'all'`)
- Uma opção por canal de `window.DFData.channels` (value = `c.id`)
- Ao mudar: atualiza `state.channel`, re-renderiza KPIs + gráficos + canais + vídeos

**Seletor de período:**
- Pills: 7d / 30d / 90d — clique ativa a pill e atualiza `state.period`
- Botão 📅 — exibe dois `<input type="date">` inline (de / até) abaixo do header; ao confirmar atualiza `state.period = 'custom'` e as datas

**Período "custom":** mostra inputs `customFrom` e `customTo` com botão "Aplicar". Filtro por data aplica no slice dos dados diários.

---

### 3.2 KPI Cards

Grid 4 colunas, cada card:

| Métrica | Fonte | Cor de variação |
|---|---|---|
| VIEWS | soma `daily.views` no período | verde se ↑, vermelho se ↓ |
| RECEITA | soma `daily.revenue` no período | idem |
| RPM MÉDIO | média ponderada `revenue/views*1000` no período | idem |
| INSCRITOS | soma `daily.subsGain` no período | idem |

Variação calculada comparando o período selecionado com o período anterior de mesma duração (ex: últimos 30d vs 30d anteriores).

Quando `state.channel !== 'all'`: os dados diários (`DFData.analytics.daily`) são globais (não filtráveis por canal individualmente na mock), portanto manter os mesmos valores mas exibir subtítulo com o nome do canal selecionado. O dropdown de canal serve principalmente para filtrar a tabela de vídeos e destacar a barra de canal.

---

### 3.3 Mini-Gráficos (2×2)

Quatro gráficos SVG desenhados via `<polyline>` — sem bibliotecas externas.

| Posição | Métrica | Cor |
|---|---|---|
| top-left | Views por dia | `#4ade80` |
| top-right | Receita por dia | `#facc15` |
| bottom-left | RPM por dia | `#60a5fa` |
| bottom-right | Inscritos ganhos por dia | `#a78bfa` |

**Cálculo dos pontos SVG:**
- viewBox: `0 0 200 60`
- X: distribuição uniforme pelos dias do período
- Y: normalizado para o range [5, 55] com `yMin = 5 + (1 - norm) * 50`
- `norm = (val - min) / (max - min)` — se max === min, norm = 0.5

Dados slicados pelo período: `daily.slice(-N)` onde N = 7, 30, 90 ou filtro por data.

---

### 3.4 Seção Inferior (grid 2 colunas)

**Coluna esquerda — Canais (barras de progresso):**

Lista de todos os canais de `window.DFData.channels`. Para cada canal:
- Avatar (inicial + cor do canal)
- Nome do canal
- Receita mensal (ou `—` se não monetizado)
- Barra de progresso proporcional à receita máxima entre todos os canais

Quando `state.channel !== 'all'`: o canal selecionado fica destacado (borda accent).

**Coluna direita — Vídeos Publicados:**

Lê `localStorage('df_queue')`, filtra `status === 'done'`. Para cada job:
- Título truncado (tópico, máx 40 chars)
- Views (campo `ytViews` — se ausente, mostrar `—`)
- Receita estimada (campo `ytRevenue` — se ausente, mostrar `—`)

Ordenado por `createdAt` desc. Máximo 8 itens. Se nenhum job done: exibe mensagem "Nenhum vídeo publicado ainda."

Quando `state.channel !== 'all'`: filtra jobs pelo `ytChannel === state.channel`.

---

## 4. Funções Principais

```
render()            — injeta CSS, retorna HTML shell estático
init()              — reset state, carrega dados, renderiza tudo
_renderKPIs()       — atualiza #an-kpis com 4 cards
_renderCharts()     — atualiza #an-charts com 4 SVG polylines
_computePoints(arr) — normaliza array de valores para pontos SVG "x,y ..."
_renderChannels()   — atualiza #an-channels com barras de progresso
_renderVideos()     — atualiza #an-videos com tabela de jobs done
_getFilteredDays()  — retorna slice de DFData.analytics.daily conforme state.period/customFrom/customTo
_getPeriodDelta()   — retorna slice do período anterior (para % de variação)
_bindEvents()       — delega clicks no #an-view + change no select
_applyCustomDate()  — lê inputs de data e aplica state.customFrom/customTo
escHtml(str)        — escape padrão (5 chars incluindo ')
```

---

## 5. Helpers de Formatação

Usar `window.DFComponents.fmt(n)` para números grandes (views, inscritos).
Usar `window.DFComponents.fmtCurrency(n)` para receita e RPM.

Variação percentual:
```js
function _pct(current, previous) {
  if (!previous) return null;
  return +((( current - previous) / previous) * 100).toFixed(1);
}
// retorna null se não houver dados do período anterior
```

---

## 6. Seletor de Período Custom

Quando o usuário clica 📅:
- Exibe dois inputs `<input type="date">` inline na mesma linha do header
- Botão "Aplicar" confirma
- Ao aplicar: `state.period = 'custom'`, `state.customFrom = from`, `state.customTo = to`, re-renderiza
- Botão "✕" fecha sem aplicar

---

## 7. Segurança

- `escHtml()` em todo conteúdo dinâmico em `innerHTML`
- Nomes de canais e tópicos de jobs sempre escapados
- `localStorage` lido com try/catch, fallback `[]`

---

## 8. Integração com index.html

Descomentar linha existente:
```html
<script src="views/analytics.js"></script>    <!-- Etapa 6 -->
```

---

## 9. Dados Mock vs Reais

| Seção | Fonte |
|---|---|
| KPI cards | `window.DFData.analytics.daily` (mock) |
| Mini-gráficos | `window.DFData.analytics.daily` (mock) |
| Canais (barras) | `window.DFData.channels` (mock) |
| Vídeos publicados | `localStorage('df_queue')` (real) |

Quando o localStorage estiver vazio (nenhum job done), a seção de vídeos exibe estado vazio — não usa mock.
