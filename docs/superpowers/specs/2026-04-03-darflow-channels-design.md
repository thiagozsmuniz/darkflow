# Spec: Channels View (Etapa 5)

**Date:** 2026-04-03
**File:** `views/channels.js`
**Route:** `channels` → `window.Views.channels`

---

## Overview

A view de Canais exibe todos os canais YouTube cadastrados em formato de tabela. Permite adicionar novos canais, editar nome/handle, e remover. Stats (inscritos, views, RPM, receita) são somente leitura vindos de `window.DFData.channels` — placeholder até integração real com YouTube API.

---

## Layout Geral

```
┌─────────────────────────────────────────────────────────┐
│  Canais                              [+ Conectar Canal]  │
│  ─────────────────────────────────────────────────────── │
│  CANAL          INSCRITOS  VIEWS   RPM    RECEITA  STATUS│
│  ─────────────────────────────────────────────────────── │
│  [T] Tech BR    48.2K      1.2M    R$6,20 R$4.182  Ativo │
│  [F] Finanças   12.1K      340K    —      —       Pend.  │
│  ─────────────────────────────────────────────────────── │
│  [Estado vazio quando não há canais]                     │
└─────────────────────────────────────────────────────────┘
```

---

## Componentes

### 1. Cabeçalho

- Título "Canais"
- Botão `+ Conectar Canal` → abre modal de adição

### 2. Tabela de Canais

Colunas:
| Coluna | Conteúdo | Fonte |
|---|---|---|
| Canal | Avatar circular + Nome + Handle | localStorage |
| Inscritos | `fmt(subs)` | DFData |
| Views | `fmt(views)` | DFData |
| RPM | `fmtCurrency(rpm)` | DFData |
| Receita/mês | `fmtCurrency(revenue)` | DFData |
| Status | Badge colorido | localStorage |
| Ações | ✏ Editar · ✕ Remover | — |

**Avatar:** círculo 32×32px com a inicial do nome em maiúsculo, cor de fundo cíclica de uma paleta fixa de 6 cores (`#4ade80`, `#60a5fa`, `#a78bfa`, `#f472b6`, `#fb923c`, `#facc15`). Cor atribuída por `AVATAR_COLORS[index % AVATAR_COLORS.length]`.

**Stats:** mesclados entre localStorage e DFData. Lookup: `window.DFData.channels.find(c => c.id === ch.id)`. Se não encontrado → exibe `—` para todos os stats numéricos.

**Status badges:**
- `active` → `● Ativo` (verde `#4ade80`)
- `pending` → `⏳ Pendente` (amarelo `#facc15`)

### 3. Modal Adicionar / Editar

Campos:
- **Nome do canal** (obrigatório) — `<input>` text
- **Handle (@)** (obrigatório) — `<input>` text, auto-prepend `@` se não digitado

Validações:
- Nome: não pode ser vazio
- Handle: não pode ser vazio; normalizado para começar com `@`

Avatar: gerado automaticamente (inicial + cor cíclica) — não editável pelo usuário.

Ao **salvar (add):**
- Cria objeto `{ id: Date.now(), name, handle, status: 'pending', createdAt: new Date().toISOString() }`
- Appends em `localStorage('df_channels')`
- `window.toast('Canal conectado!', 'success')`
- Re-render da tabela

Ao **salvar (edit):**
- Atualiza `name` e `handle` no objeto existente
- Persiste em `localStorage('df_channels')`
- `window.toast('Canal atualizado!', 'success')`
- Re-render da tabela

### 4. Modal de Confirmação de Remoção

- Título: "Remover canal?"
- Corpo: `"[nome do canal]" será removido permanentemente.` (via `textContent`)
- Botões: Cancelar | Remover (vermelho)
- Ao confirmar: remove do array, persiste, re-render

### 5. Estado Vazio

Quando `localStorage('df_channels')` está vazio:

```
         📺
  Nenhum canal conectado
  Adicione seu primeiro canal do YouTube
       [+ Conectar Canal]
```

---

## Persistência

```js
// Leitura
JSON.parse(localStorage.getItem('df_channels') || '[]')

// Escrita após mutações
localStorage.setItem('df_channels', JSON.stringify(channels))
```

**Schema de um item:**
```js
{
  id:        Number,   // Date.now()
  name:      String,   // "Tech Insights BR"
  handle:    String,   // "@techinsightsbr"
  status:    String,   // 'active' | 'pending'
  createdAt: String,   // ISO 8601
}
```

**Inicialização:** se `localStorage('df_channels')` estiver vazio, seed com os canais de `window.DFData.channels` mapeados para o schema acima, preservando seus `id` e `status`. Isso garante que o dropdown do wizard continue funcionando.

---

## Integração com Wizard

`window.DFData.channels` continua sendo a fonte do dropdown em `create-video.js`. Canais adicionados pelo usuário (com id de `Date.now()`) não aparecem no dropdown até que a integração com YouTube API seja implementada e `DFData` seja sincronizado. Isso é comportamento aceitável para esta etapa.

---

## Estado Interno

```js
let state = {
  channels: [],      // array do localStorage
  modalMode: null,   // null | 'add' | 'edit'
  editId: null,      // id do canal sendo editado
};
```

---

## Segurança

- Todo conteúdo dinâmico (name, handle) via `escHtml()` no HTML
- Modal de remoção: `textContent` para o nome do canal
- Handle normalizado antes de salvar: `handle.startsWith('@') ? handle : '@' + handle`

---

## Estrutura do IIFE

```js
window.Views.channels = (function () {
  const AVATAR_COLORS = ['#4ade80','#60a5fa','#a78bfa','#f472b6','#fb923c','#facc15'];

  let state = { channels: [], modalMode: null, editId: null };

  function escHtml(str) { ... }
  function loadChannels() { ... }      // seed from DFData if empty
  function saveChannels() { ... }
  function getStats(id) { ... }        // lookup in window.DFData.channels
  function render() { ... }           // injects CSS + returns HTML shell
  function init() { ... }             // loadChannels, _renderTable, _bindEvents
  function _renderTable() { ... }
  function _emptyState() { ... }
  function _openModal(mode, id) { ... }
  function _closeModal() { ... }
  function _saveModal() { ... }        // add or update
  function _confirmRemove(id) { ... }
  function _bindEvents() { ... }
  function _onClick(e) { ... }

  return { render, init };
})();
```

---

## CSS

Prefixo `ch-` em todas as classes. Usa `var(--accent, #4ade80)` e `var(--accent-bg, #4ade8020)`. Dark theme consistente com queue.js e settings.js.

Classes principais:
- `.ch-view`, `.ch-header`, `.ch-title`, `.ch-btn-add`
- `.ch-table`, `.ch-thead`, `.ch-row`, `.ch-row:hover`
- `.ch-avatar`, `.ch-name`, `.ch-handle`, `.ch-stat`, `.ch-status-badge`
- `.ch-actions`, `.ch-btn-edit`, `.ch-btn-remove`
- `.ch-empty`, `.ch-empty-icon`, `.ch-empty-title`, `.ch-empty-sub`
- `.ch-modal-overlay`, `.ch-modal`, `.ch-modal-title`, `.ch-field`, `.ch-input`
- `.ch-modal-actions`, `.ch-modal-cancel`, `.ch-modal-save`
- `.ch-confirm-overlay`, `.ch-confirm`, `.ch-confirm-cancel`, `.ch-confirm-remove`
