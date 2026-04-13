# Spec: Settings — YouTube OAuth (Etapa 8b)

**File:** `views/settings.js` (modificação) + `redirect.html` (novo)
**CSS prefix:** reutiliza classes existentes do settings (`provider-row`, `btn-sm`, etc.)
**Pattern:** mesmo IIFE + `window.Views.settings` já existente

---

## 1. Visão Geral

Adiciona uma seção **YouTube** na sidebar de Settings para conectar contas do YouTube via OAuth 2.0 PKCE. O usuário pode conectar múltiplas contas independentes. Os tokens ficam armazenados em `localStorage` e são renovados automaticamente. Um global `window.DFYt` expõe o acesso aos tokens para outras views (ex: publicação na fila).

---

## 2. Arquivos Afetados

| Arquivo | Ação |
|---|---|
| `views/settings.js` | Modificar — adicionar sidebar item, `renderYoutube()`, funções OAuth, `window.DFYt` |
| `redirect.html` | Criar — página estática na raiz, extrai `?code` e faz `postMessage` de volta ao app |

---

## 3. localStorage Keys

| Chave | Tipo | Descrição |
|---|---|---|
| `df_yt_client_id` | string | Google OAuth Client ID |
| `df_yt_client_secret` | string | Google OAuth Client Secret |
| `df_yt_connections` | JSON array | Array de `YtConnection[]` (ver schema abaixo) |

**Schema `YtConnection`:**
```js
{
  id:               string,  // YouTube channel ID (ex: "UCxxxx")
  channelTitle:     string,  // Nome do canal
  channelThumbnail: string,  // URL da foto do canal
  accessToken:      string,
  refreshToken:     string,
  expiresAt:        number,  // Date.now() + expires_in * 1000
}
```

---

## 4. Sidebar

Adicionar item ao array `items` em `renderSidebar()`:

```js
{ id: 'youtube', icon: '▶', label: 'YouTube' }
```

Posição: entre `api-keys` e `appearance`.

Adicionar `'youtube'` ao dispatcher `renderPanel()`:
```js
if (activeSection === 'youtube') return renderYoutube();
```

---

## 5. Painel YouTube (`renderYoutube`)

```
┌─ Credenciais OAuth ────────────────────────────────┐
│  Título: "Credenciais Google OAuth"                │
│  Sub: "Necessário para conectar canais YouTube"    │
│                                                    │
│  [label] Client ID                                 │
│  [input type=text, placeholder "Cole o Client ID"] │
│  [label] Client Secret                             │
│  [input type=password, placeholder "Client Secret"]│
│                                                    │
│  [btn-warning: Salvar]  [link: Como obter ↗]      │
└────────────────────────────────────────────────────┘

┌─ Canais Conectados ────────────────────────────────┐
│  [btn-success: ▶ Conectar canal]                   │
│     (desabilitado se Client ID ou Secret ausente)  │
│                                                    │
│  Para cada YtConnection:                           │
│  [img avatar 32px] Nome do Canal  ● Conectado [✕] │
│                                ou ⚠ Expirado  [✕] │
│                                                    │
│  Se nenhuma conexão: "Nenhum canal conectado."     │
└────────────────────────────────────────────────────┘
```

- Status "● Conectado" (`color: var(--accent)`) quando `expiresAt > Date.now()`
- Status "⚠ Expirado" (`color: #facc15`) quando `expiresAt <= Date.now()`
- Thumbnail exibido via `<img>` com `escHtml` na src. Se ausente, usar inicial do nome (mesmo padrão de channels)
- Inputs dos campos de credenciais lidos por ID no momento do clique em "Salvar"

---

## 6. Fluxo PKCE (`_connectYoutube`)

```
1. Ler Client ID e Client Secret de localStorage
2. Gerar code_verifier: 64 bytes aleatórios → base64url (sem padding)
3. Gerar code_challenge: SHA-256(code_verifier) → base64url (sem padding)
4. Salvar code_verifier em sessionStorage('df_yt_pkce_verifier')
5. Construir URL de autorização:
   https://accounts.google.com/o/oauth2/v2/auth
   ?client_id=CLIENT_ID
   &redirect_uri=REDIRECT_URI
   &response_type=code
   &scope=https://www.googleapis.com/auth/youtube.upload
          https://www.googleapis.com/auth/youtube.readonly
   &code_challenge=CODE_CHALLENGE
   &code_challenge_method=S256
   &access_type=offline
   &prompt=consent
6. Abrir popup: window.open(url, 'yt_oauth', 'width=500,height=650')
7. Registrar listener: window.addEventListener('message', _onOAuthMessage)
```

**Variável de módulo:** `let ytPopup = null;` — armazena referência ao popup aberto.

**`_onOAuthMessage(event)`:**
```
- Ignorar se event.data.type !== 'yt_oauth_code'
- Remover listener (window.removeEventListener('message', _onOAuthMessage))
- Fechar popup: if (ytPopup) { ytPopup.close(); ytPopup = null; }
- Chamar _exchangeCode(event.data.code)
```

**`_exchangeCode(code)` (async):**
```
POST https://oauth2.googleapis.com/token
Body (x-www-form-urlencoded):
  code=CODE
  client_id=CLIENT_ID
  client_secret=CLIENT_SECRET
  redirect_uri=REDIRECT_URI
  grant_type=authorization_code
  code_verifier=VERIFIER (lido de sessionStorage)

→ { access_token, refresh_token, expires_in }

GET https://www.googleapis.com/youtube/v3/channels
  ?part=snippet&mine=true
  Authorization: Bearer ACCESS_TOKEN

→ items[0].id, items[0].snippet.title, items[0].snippet.thumbnails.default.url

Limpar sessionStorage('df_yt_pkce_verifier')
Salvar YtConnection em df_yt_connections[]
Re-renderizar painel
window.toast('Canal conectado com sucesso', 'success')
```

**REDIRECT_URI:**
```
https://[usuario].github.io/darflow/redirect.html
```
Constante `YT_REDIRECT_URI` hardcoded no topo do bloco YouTube em `settings.js`. O usuário edita esta constante uma vez com seu usuário GitHub, e registra a mesma URL no Google Cloud Console.

---

## 7. `redirect.html`

Arquivo estático na raiz do projeto, hospedado no GitHub Pages:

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

---

## 8. Global `window.DFYt`

Definido dentro do IIFE de `settings.js`, exposto antes do `window.Views.settings`:

```js
window.DFYt = {
  getConnections,   // () → YtConnection[]
  getToken,         // async (channelId) → string (access_token válido)
  disconnect,       // (channelId) → void
};
```

**`getConnections()`:** lê `localStorage('df_yt_connections')` com try/catch, fallback `[]`.

**`getToken(channelId)` (async):**
```
1. Buscar connection por id === channelId
2. Se não encontrar → throw new Error('Canal não conectado')
3. Se expiresAt - Date.now() > 5 * 60 * 1000 → retornar accessToken atual
4. Senão → refresh:
   POST https://oauth2.googleapis.com/token
   grant_type=refresh_token
   refresh_token=REFRESH_TOKEN
   client_id=CLIENT_ID
   client_secret=CLIENT_SECRET
   → { access_token, expires_in }
   Atualizar connection em localStorage
   Retornar novo access_token
5. Se refresh falhar → throw new Error('Token expirado. Reconecte o canal.')
```

**`disconnect(channelId)`:** remove connection do array, salva, re-renderiza painel se settings estiver ativo.

---

## 9. `_saveYtCredentials`

```
Ler inputs #yt-client-id e #yt-client-secret
Validar não-vazios
Salvar em localStorage('df_yt_client_id') e ('df_yt_client_secret')
window.toast('Credenciais salvas', 'success')
Re-renderizar painel (para atualizar estado do botão Conectar)
```

---

## 10. CSS Adicional

Reutilizar ao máximo as classes existentes. Adicionar apenas:

```css
.yt-connection-row {
  display: flex; align-items: center; gap: 10px;
  background: #111; border-radius: 8px;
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
.yt-conn-status-ok  { font-size: 11px; color: var(--accent, #4ade80); }
.yt-conn-status-exp { font-size: 11px; color: #facc15; }
```

---

## 11. Segurança

- `escHtml()` em `channelTitle` e `channelThumbnail` quando usados em `innerHTML`
- `localStorage` lido com try/catch em todas as funções
- `sessionStorage` limpo após uso do `code_verifier`
- Client Secret armazenado em `localStorage` — aceitável para app local, documentar que não é adequado para produção
- `postMessage` em `redirect.html` usa `'*'` como targetOrigin (aceitável pois o código OAuth não é um segredo após troca)

---

## 12. Constante de Redirect URI

No topo do bloco YouTube de `settings.js`:

```js
const YT_REDIRECT_URI = 'https://SEU_USUARIO.github.io/darflow/redirect.html';
```

Comentário acima:
```js
// ⚠ Edite YT_REDIRECT_URI com seu usuário GitHub e registre
// a mesma URL em Google Cloud Console > Credenciais > URIs de redirecionamento autorizados
```

---

## 13. Exposição em `window.Views.settings`

Adicionar ao objeto exportado:

```js
_connectYoutube: connectYoutube,
_disconnectYoutube: disconnect,
_saveYtCredentials: saveYtCredentials,
```
