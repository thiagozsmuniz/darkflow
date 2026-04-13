# Settings — YouTube OAuth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar seção YouTube em Settings com OAuth 2.0 PKCE para conectar múltiplas contas do YouTube e expor `window.DFYt` para publicação futura.

**Architecture:** O IIFE existente em `views/settings.js` recebe novas funções de OAuth e um novo item na sidebar. Um arquivo `redirect.html` estático (hospedado no GitHub Pages) recebe o código de autorização e o envia via `postMessage`. Um global `window.DFYt` expõe `getToken(channelId)` para uso futuro na view Queue.

**Tech Stack:** Vanilla JS, Web Crypto API (SHA-256 para PKCE), fetch API, localStorage/sessionStorage, Google OAuth 2.0 authorization code flow com PKCE.

---

## Arquivos

| Arquivo | Ação |
|---|---|
| `redirect.html` | Criar — raiz do projeto |
| `views/settings.js` | Modificar — acrescentar ~190 linhas |

---

### Task 1: Criar `redirect.html`

**Files:**
- Create: `redirect.html`

- [ ] **Step 1: Criar o arquivo**

```html
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Autorizando...</title></head>
<body>
<p style="font-family:sans-serif;color:#aaa;text-align:center;margin-top:40px">
  Autorizando... pode fechar esta janela.
</p>
<script>
  var params = new URLSearchParams(location.search);
  var code = params.get('code');
  if (code && window.opener) {
    window.opener.postMessage({ type: 'yt_oauth_code', code: code }, '*');
  }
  window.close();
</script>
</body>
</html>
```

Salvar em `D:\ClaudeCode\Darflow\redirect.html`.

- [ ] **Step 2: Verificar manualmente**

Abrir `redirect.html?code=test123` no browser. A janela deve fechar imediatamente (ou mostrar "Autorizando..." por um instante). Sem console errors.

- [ ] **Step 3: Commit**

```bash
git add redirect.html
git commit -m "feat(settings): add OAuth redirect page for YouTube PKCE flow"
```

---

### Task 2: CSS + Sidebar item + Panel dispatcher

**Files:**
- Modify: `views/settings.js`

Esta task adiciona o esqueleto: CSS novo, o item "YouTube" na sidebar, o dispatcher no `renderPanel()`, e a variável de módulo `ytPopup`.

- [ ] **Step 1: Adicionar CSS ao final de `getStyles()`**

Localizar a linha `/* Sidebar version */` em `getStyles()` e inserir antes do `</style>`:

```css
/* YouTube connections */
.yt-connection-row {
  display: flex; align-items: center; gap: 10px;
  background: #1a1a1a; border-radius: 8px;
  padding: 10px 14px; margin-bottom: 8px;
}
.yt-conn-avatar {
  width: 32px; height: 32px; border-radius: 50%;
  object-fit: cover; flex-shrink: 0;
}
.yt-conn-avatar-placeholder {
  width: 32px; height: 32px; border-radius: 50%;
  background: #ff000020; color: #ff4444;
  font-size: 13px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.yt-conn-name { flex: 1; font-size: 13px; color: #e2e8f0; }
.yt-conn-status-ok  { font-size: 11px; color: var(--accent, #4ade80); margin-right: 8px; }
.yt-conn-status-exp { font-size: 11px; color: #facc15; margin-right: 8px; }
```

- [ ] **Step 2: Adicionar variável de módulo e constante de redirect URI**

Localizar o bloco de estado no topo do IIFE (logo após `let visibleKeys = {};`) e adicionar:

```js
  let ytPopup = null; // referência ao popup do OAuth do YouTube

  /* ── YouTube OAuth ────────────────────────────────── */
  // ⚠ Edite YT_REDIRECT_URI com seu usuário GitHub e registre
  // a mesma URL em Google Cloud Console > Credenciais > URIs de redirecionamento autorizados
  const YT_REDIRECT_URI = 'https://SEU_USUARIO.github.io/darflow/redirect.html';
```

- [ ] **Step 3: Adicionar item YouTube na sidebar**

Localizar a função `renderSidebar()`. O array `items` atual é:

```js
const items = [
  { id: 'api-keys',    icon: '🔑', label: 'API Keys'  },
  { id: 'appearance',  icon: '🎨', label: 'Aparência' },
  { id: 'about',       icon: 'ℹ️',  label: 'Sobre'    },
];
```

Substituir por:

```js
const items = [
  { id: 'api-keys',    icon: '🔑', label: 'API Keys'  },
  { id: 'youtube',     icon: '▶',  label: 'YouTube'   },
  { id: 'appearance',  icon: '🎨', label: 'Aparência' },
  { id: 'about',       icon: 'ℹ️',  label: 'Sobre'    },
];
```

- [ ] **Step 4: Adicionar dispatch em `renderPanel()`**

Localizar `renderPanel()`:

```js
function renderPanel() {
  if (activeSection === 'api-keys')   return renderApiKeys();
  if (activeSection === 'appearance') return renderAppearance();
  return renderAbout();
}
```

Substituir por:

```js
function renderPanel() {
  if (activeSection === 'api-keys')   return renderApiKeys();
  if (activeSection === 'youtube')    return renderYoutube();
  if (activeSection === 'appearance') return renderAppearance();
  return renderAbout();
}
```

- [ ] **Step 5: Verificar manualmente**

Abrir o app no browser, navegar para Settings. A sidebar deve mostrar quatro itens: API Keys, ▶ YouTube, Aparência, Sobre. Clicar em YouTube deve mostrar um painel em branco (ainda sem conteúdo — `renderYoutube` não existe e vai lançar erro no console). Verificar que os outros itens da sidebar ainda funcionam normalmente.

- [ ] **Step 6: Commit**

```bash
git add views/settings.js
git commit -m "feat(settings): add YouTube sidebar item and panel dispatcher"
```

---

### Task 3: `renderYoutube()` + `getConnections()` + `saveYtCredentials()`

**Files:**
- Modify: `views/settings.js`

- [ ] **Step 1: Adicionar `getConnections()`**

Inserir após a função `maskKey()` (linha ~205):

```js
  /* ── YouTube helpers ──────────────────────────────── */
  function getConnections() {
    try {
      return JSON.parse(localStorage.getItem('df_yt_connections') || '[]');
    } catch (_) {
      return [];
    }
  }
```

- [ ] **Step 2: Adicionar `saveYtCredentials()`**

Inserir logo após `getConnections()`:

```js
  function saveYtCredentials() {
    const idEl  = document.getElementById('yt-client-id');
    const secEl = document.getElementById('yt-client-secret');
    const clientId     = idEl  ? idEl.value.trim()  : '';
    const clientSecret = secEl ? secEl.value.trim() : '';
    if (!clientId || !clientSecret) {
      window.toast('Preencha Client ID e Client Secret', 'warning');
      return;
    }
    localStorage.setItem('df_yt_client_id',     clientId);
    localStorage.setItem('df_yt_client_secret', clientSecret);
    window.toast('Credenciais salvas', 'success');
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderYoutube();
  }
```

- [ ] **Step 3: Adicionar `renderYoutube()`**

Inserir logo após `saveYtCredentials()`:

```js
  function renderYoutube() {
    const clientId     = localStorage.getItem('df_yt_client_id')     || '';
    const clientSecret = localStorage.getItem('df_yt_client_secret') || '';
    const hasCredentials = !!(clientId && clientSecret);
    const connections  = getConnections();
    const now          = Date.now();

    const connRows = connections.length
      ? connections.map(c => {
          const isOk      = c.expiresAt > now;
          const avatarHtml = c.channelThumbnail
            ? `<img class="yt-conn-avatar" src="${escHtml(c.channelThumbnail)}" alt="">`
            : `<div class="yt-conn-avatar-placeholder">${escHtml(c.channelTitle.charAt(0).toUpperCase())}</div>`;
          return `
<div class="yt-connection-row">
  ${avatarHtml}
  <span class="yt-conn-name">${escHtml(c.channelTitle)}</span>
  <span class="${isOk ? 'yt-conn-status-ok' : 'yt-conn-status-exp'}">${isOk ? '● Conectado' : '⚠ Expirado'}</span>
  <button class="btn-sm btn-ghost"
          onclick="window.Views.settings._disconnectYoutube('${escHtml(c.id)}')">✕</button>
</div>`;
        }).join('')
      : '<p style="font-size:12px;color:#475569;margin:8px 0 0;">Nenhum canal conectado.</p>';

    return `
<div id="youtube-panel">
  <p class="settings-section-title">YouTube</p>
  <p class="settings-section-sub">Conecte suas contas do YouTube para publicar vídeos diretamente da fila.</p>

  <div class="provider-row" style="margin-bottom:16px;">
    <p class="settings-section-title" style="font-size:13px;margin-bottom:4px;">Credenciais Google OAuth</p>
    <p class="settings-section-sub" style="margin-bottom:12px;">
      Necessário para conectar canais YouTube.
      Crie um projeto no Google Cloud Console, ative a YouTube Data API v3
      e gere credenciais do tipo <strong>Aplicativo da Web</strong>.
      Registre <code style="font-size:11px;color:#94a3b8;">${escHtml(YT_REDIRECT_URI)}</code>
      como URI de redirecionamento autorizada.
    </p>
    <div style="margin-bottom:10px;">
      <div class="pref-label">Client ID</div>
      <input class="provider-input" type="text" id="yt-client-id"
             placeholder="Cole o Client ID…" value="${escHtml(clientId)}"
             style="width:100%;box-sizing:border-box;"/>
    </div>
    <div style="margin-bottom:12px;">
      <div class="pref-label">Client Secret</div>
      <input class="provider-input" type="password" id="yt-client-secret"
             placeholder="Client Secret…" value="${escHtml(clientSecret)}"
             style="width:100%;box-sizing:border-box;"/>
    </div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button class="btn-sm btn-warning"
              onclick="window.Views.settings._saveYtCredentials()">Salvar</button>
      <a href="https://console.cloud.google.com/apis/credentials"
         target="_blank" rel="noopener"
         class="btn-sm btn-ghost" style="text-decoration:none;">Como obter ↗</a>
    </div>
  </div>

  <div class="provider-row">
    <p class="settings-section-title" style="font-size:13px;margin-bottom:12px;">Canais Conectados</p>
    <div style="margin-bottom:12px;">
      <button class="btn-sm btn-success"
              ${hasCredentials ? '' : 'disabled title="Salve as credenciais primeiro"'}
              onclick="window.Views.settings._connectYoutube()">▶ Conectar canal</button>
    </div>
    ${connRows}
  </div>
</div>`;
  }
```

- [ ] **Step 4: Verificar manualmente**

Navegar para Settings → YouTube. O painel deve aparecer com as duas sub-regiões: Credenciais OAuth (inputs + botão Salvar + link "Como obter") e Canais Conectados (botão desabilitado + "Nenhum canal conectado."). Digitar algo nos inputs e clicar Salvar deve mostrar toast "Credenciais salvas" e reabilitar o botão "▶ Conectar canal".

- [ ] **Step 5: Commit**

```bash
git add views/settings.js
git commit -m "feat(settings): add YouTube panel UI with credentials form and connections list"
```

---

### Task 4: PKCE helpers + OAuth popup flow

**Files:**
- Modify: `views/settings.js`

- [ ] **Step 1: Adicionar `_generateVerifier()` e `_generateChallenge()`**

Inserir após `saveYtCredentials()`:

```js
  function _generateVerifier() {
    const arr = new Uint8Array(64);
    crypto.getRandomValues(arr);
    return btoa(String.fromCharCode(...arr))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  async function _generateChallenge(verifier) {
    const enc    = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', enc);
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }
```

- [ ] **Step 2: Adicionar `_onOAuthMessage()`**

Inserir após `_generateChallenge()`:

```js
  function _onOAuthMessage(event) {
    if (!event.data || event.data.type !== 'yt_oauth_code') return;
    window.removeEventListener('message', _onOAuthMessage);
    if (ytPopup) { ytPopup.close(); ytPopup = null; }
    _exchangeCode(event.data.code);
  }
```

- [ ] **Step 3: Adicionar `_exchangeCode()`**

Inserir após `_onOAuthMessage()`:

```js
  async function _exchangeCode(code) {
    const clientId     = localStorage.getItem('df_yt_client_id')     || '';
    const clientSecret = localStorage.getItem('df_yt_client_secret') || '';
    const verifier     = sessionStorage.getItem('df_yt_pkce_verifier') || '';
    sessionStorage.removeItem('df_yt_pkce_verifier');

    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id:     clientId,
          client_secret: clientSecret,
          redirect_uri:  YT_REDIRECT_URI,
          grant_type:    'authorization_code',
          code_verifier: verifier,
        }).toString(),
      });
      if (!tokenRes.ok) {
        const err = await tokenRes.json().catch(() => ({}));
        throw new Error(err.error_description || ('Token exchange: ' + tokenRes.status));
      }
      const { access_token, refresh_token, expires_in } = await tokenRes.json();

      const chanRes = await fetch(
        'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
        { headers: { Authorization: 'Bearer ' + access_token } }
      );
      if (!chanRes.ok) throw new Error('Channel fetch: ' + chanRes.status);
      const chanData = await chanRes.json();
      const ch = chanData.items && chanData.items[0];
      if (!ch) throw new Error('Nenhum canal encontrado nesta conta');

      const conn = {
        id:               ch.id,
        channelTitle:     ch.snippet.title,
        channelThumbnail: (ch.snippet.thumbnails.default || {}).url || '',
        accessToken:      access_token,
        refreshToken:     refresh_token,
        expiresAt:        Date.now() + expires_in * 1000,
      };

      const connections = getConnections();
      const idx = connections.findIndex(c => c.id === conn.id);
      if (idx >= 0) connections[idx] = conn;
      else connections.push(conn);
      localStorage.setItem('df_yt_connections', JSON.stringify(connections));

      const panel = document.getElementById('settings-panel');
      if (panel) panel.innerHTML = renderYoutube();
      window.toast('Canal conectado com sucesso', 'success');
    } catch (e) {
      window.toast('Erro ao conectar: ' + e.message, 'error');
    }
  }
```

- [ ] **Step 4: Adicionar `connectYoutube()`**

Inserir após `_exchangeCode()`:

```js
  async function connectYoutube() {
    const clientId     = localStorage.getItem('df_yt_client_id')     || '';
    const clientSecret = localStorage.getItem('df_yt_client_secret') || '';
    if (!clientId || !clientSecret) {
      window.toast('Salve as credenciais antes de conectar', 'warning');
      return;
    }

    const verifier  = _generateVerifier();
    const challenge = await _generateChallenge(verifier);
    sessionStorage.setItem('df_yt_pkce_verifier', verifier);

    const params = new URLSearchParams({
      client_id:             clientId,
      redirect_uri:          YT_REDIRECT_URI,
      response_type:         'code',
      scope:                 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
      code_challenge:        challenge,
      code_challenge_method: 'S256',
      access_type:           'offline',
      prompt:                'consent',
    });

    ytPopup = window.open(
      'https://accounts.google.com/o/oauth2/v2/auth?' + params.toString(),
      'yt_oauth',
      'width=500,height=650,noopener=no'
    );
    window.addEventListener('message', _onOAuthMessage);
  }
```

- [ ] **Step 5: Verificar manualmente**

Com credenciais reais preenchidas: clicar "▶ Conectar canal" deve abrir popup do Google. Se `YT_REDIRECT_URI` ainda for o placeholder, o popup vai fechar sem fazer nada (Google rejeitará a redirect URI) — isso é esperado nesta fase. Verificar no console que as funções existem sem erro de sintaxe: `window.Views.settings._connectYoutube` deve estar definido (ver Task 5).

- [ ] **Step 6: Commit**

```bash
git add views/settings.js
git commit -m "feat(settings): add PKCE helpers and OAuth popup flow for YouTube"
```

---

### Task 5: `window.DFYt` global + `disconnect` + exports

**Files:**
- Modify: `views/settings.js`

- [ ] **Step 1: Adicionar `disconnect()`**

Inserir após `connectYoutube()`:

```js
  function disconnect(channelId) {
    const remaining = getConnections().filter(c => c.id !== channelId);
    localStorage.setItem('df_yt_connections', JSON.stringify(remaining));
    const panel = document.getElementById('settings-panel');
    if (panel && activeSection === 'youtube') panel.innerHTML = renderYoutube();
  }
```

- [ ] **Step 2: Adicionar `getToken()`**

Inserir após `disconnect()`:

```js
  async function getToken(channelId) {
    const connections = getConnections();
    const conn = connections.find(c => c.id === channelId);
    if (!conn) throw new Error('Canal não conectado');

    // Token ainda válido (margem de 5 min)
    if (conn.expiresAt - Date.now() > 5 * 60 * 1000) return conn.accessToken;

    // Refresh silencioso
    const clientId     = localStorage.getItem('df_yt_client_id')     || '';
    const clientSecret = localStorage.getItem('df_yt_client_secret') || '';
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type:    'refresh_token',
        refresh_token: conn.refreshToken,
        client_id:     clientId,
        client_secret: clientSecret,
      }).toString(),
    });
    if (!res.ok) throw new Error('Token expirado. Reconecte o canal nas Configurações.');

    const { access_token, expires_in } = await res.json();
    conn.accessToken = access_token;
    conn.expiresAt   = Date.now() + expires_in * 1000;

    const updated = getConnections();
    const idx = updated.findIndex(c => c.id === channelId);
    if (idx >= 0) updated[idx] = conn;
    localStorage.setItem('df_yt_connections', JSON.stringify(updated));

    return access_token;
  }
```

- [ ] **Step 3: Expor `window.DFYt`**

Localizar o bloco final do IIFE que começa com `window.Views = window.Views || {};`. Inserir **antes** dele:

```js
  /* ── Expõe DFYt (global para outras views) ────────── */
  window.DFYt = {
    getConnections,
    getToken,
    disconnect,
  };
```

- [ ] **Step 4: Adicionar exports de YouTube ao `window.Views.settings`**

Localizar o objeto `window.Views.settings`. Adicionar ao final do objeto:

```js
    _connectYoutube:    connectYoutube,
    _disconnectYoutube: disconnect,
    _saveYtCredentials: saveYtCredentials,
```

O objeto final deve ficar:

```js
  window.Views.settings = {
    render, init, _setSection: setSection,
    _saveKey: saveKey, _toggleVisible: toggleVisible,
    _removeKey: removeKey, _testKey: testKey,
    _setAccent: setAccent, _setFontSize: setFontSize,
    _toggleAnimations: toggleAnimations, _confirmReset: confirmReset,
    _connectYoutube:    connectYoutube,
    _disconnectYoutube: disconnect,
    _saveYtCredentials: saveYtCredentials,
  };
```

- [ ] **Step 5: Verificar manualmente**

Abrir o app. No console do browser:
```js
typeof window.DFYt.getConnections  // → "function"
typeof window.DFYt.getToken        // → "function"
typeof window.DFYt.disconnect      // → "function"
typeof window.Views.settings._connectYoutube    // → "function"
typeof window.Views.settings._disconnectYoutube // → "function"
typeof window.Views.settings._saveYtCredentials // → "function"
```

Navegar para Settings → YouTube:
- Painel exibe sem erros
- Clicar ✕ numa conexão (sem conexões cadastradas: não aparece botão) não causa erro
- `window.DFYt.getConnections()` retorna `[]`

- [ ] **Step 6: Commit**

```bash
git add views/settings.js
git commit -m "feat(settings): add window.DFYt global and wire YouTube OAuth exports"
```

---

## Self-Review

**Spec coverage:**
- ✅ Sec 2: redirect.html criado (Task 1) + settings.js modificado (Tasks 2-5)
- ✅ Sec 3: localStorage keys — `df_yt_client_id`, `df_yt_client_secret`, `df_yt_connections` — usados em `saveYtCredentials`, `getConnections`, `_exchangeCode`
- ✅ Sec 4: sidebar item `youtube` (Task 2), dispatch `renderYoutube()` (Task 2)
- ✅ Sec 5: painel com credenciais + lista de canais + estado vazio (Task 3)
- ✅ Sec 6: fluxo PKCE completo — `_generateVerifier`, `_generateChallenge`, `connectYoutube`, `_onOAuthMessage`, `_exchangeCode` (Task 4)
- ✅ Sec 7: redirect.html com postMessage (Task 1)
- ✅ Sec 8: `window.DFYt` com `getConnections`, `getToken`, `disconnect` (Task 5)
- ✅ Sec 9: `saveYtCredentials` (Task 3)
- ✅ Sec 10: CSS `.yt-connection-row`, `.yt-conn-avatar`, `.yt-conn-avatar-placeholder`, `.yt-conn-name`, `.yt-conn-status-ok`, `.yt-conn-status-exp` (Task 2)
- ✅ Sec 11: `escHtml` em `channelTitle`, `channelThumbnail`, `c.id`; try/catch em `getConnections`; `sessionStorage.removeItem` em `_exchangeCode`
- ✅ Sec 12: constante `YT_REDIRECT_URI` com comentário (Task 2)
- ✅ Sec 13: exports `_connectYoutube`, `_disconnectYoutube`, `_saveYtCredentials` (Task 5)

**Nenhum placeholder detectado.**

**Consistência de tipos:** `disconnect(channelId)` usada tanto como `window.DFYt.disconnect` quanto como `_disconnectYoutube` — correto, é a mesma função. `getToken` e `connectYoutube` são `async` — consistente com chamadas `await` em `_exchangeCode`. `getConnections()` retorna `YtConnection[]` e é chamada por `renderYoutube`, `_exchangeCode`, `disconnect`, `getToken` — consistente.
