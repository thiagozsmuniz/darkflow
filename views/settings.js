/* ============================================================
   DARFLOW — View: Settings
   ============================================================ */

(function () {

  /* ── Estado local ─────────────────────────────────── */
  let activeSection = 'api-keys'; // 'api-keys' | 'youtube' | 'appearance' | 'about'
  let visibleKeys   = {};          // { [provider]: boolean }
  let ytPopup = null; // referência ao popup do OAuth do YouTube

  /* ── YouTube OAuth ────────────────────────────────– */
  // ⚠ Edite YT_REDIRECT_URI com seu usuário GitHub e registre
  // a mesma URL em Google Cloud Console > Credenciais > URIs de redirecionamento autorizados
  const YT_REDIRECT_URI = 'https://thiagozsmuniz.github.io/darkflow/redirect.html';

  /* ── Providers de API Key ─────────────────────────── */
  const PROVIDERS = [
    { id: 'anthropic', label: 'Anthropic (Claude)',  icon: '🤖', desc: 'LLM · SEO · Roteiro' },
    { id: 'openai',    label: 'OpenAI',              icon: '🟢', desc: 'GPT-4o · DALL·E 3' },
    { id: 'gemini',    label: 'Google / Gemini',     icon: '💎', desc: 'Veo 2 · Imagen 3 · LLM' },
    { id: 'fal',       label: 'fal.ai',              icon: '⚡', desc: 'Vídeo IA · FLUX Thumbnail' },
    { id: 'heygen',    label: 'HeyGen',              icon: '🎭', desc: 'Vídeos com avatar' },
    { id: 'ideogram',  label: 'Ideogram',            icon: '🖼', desc: 'Thumbnail Ideogram 2.0' },
  ];

  /* ── Preferências de cor de destaque ──────────────── */
  const ACCENT_COLORS = [
    { name: 'Verde',   hex: '#4ade80' },
    { name: 'Azul',    hex: '#60a5fa' },
    { name: 'Roxo',    hex: '#a78bfa' },
    { name: 'Rosa',    hex: '#f472b6' },
    { name: 'Laranja', hex: '#fb923c' },
  ];

  /* ── HTML escape helper ───────────────────────────── */
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  /* ── CSS ──────────────────────────────────────────── */
  function getStyles() {
    return `
<style id="settings-styles">
.settings-view { display: flex; height: calc(100vh - 64px); overflow: hidden; }
.settings-sidebar {
  width: 200px; min-width: 200px;
  border-right: 1px solid #1e293b;
  padding: 20px 12px;
  display: flex; flex-direction: column; gap: 4px;
  background: #0a0a0a;
}
.settings-nav-item {
  padding: 10px 12px; border-radius: 6px;
  font-size: 13px; color: #666;
  cursor: pointer; display: flex; align-items: center; gap: 8px;
  border: none; background: none; text-align: left; width: 100%;
  transition: color .15s, background .15s;
}
.settings-nav-item:hover { color: #aaa; background: #111; }
.settings-nav-item.active {
  color: var(--accent, #4ade80); background: var(--accent-bg, #4ade8020);
  box-shadow: inset 3px 0 0 var(--accent, #4ade80);
}
.settings-panel {
  flex: 1; overflow-y: auto; padding: 28px 32px;
}
.settings-section-title {
  font-family: 'Orbitron', sans-serif;
  font-size: 16px; font-weight: 700;
  margin: 0 0 4px;
}
.settings-section-sub {
  font-size: 12px; color: #666; margin: 0 0 24px;
}
/* Provider rows */
.provider-row {
  background: #111; border-radius: 8px;
  padding: 14px 16px; margin-bottom: 8px;
}
.provider-row.unconfigured { border: 1px dashed #1e293b; }
.provider-row-header {
  display: flex; align-items: center; gap: 10px; margin-bottom: 10px;
}
.provider-row.unconfigured .provider-row-header { margin-bottom: 0; }
.provider-icon {
  width: 34px; height: 34px; border-radius: 6px;
  background: #1a1a1a; display: flex; align-items: center;
  justify-content: center; font-size: 18px; flex-shrink: 0;
}
.provider-info { flex: 1; }
.provider-name { font-size: 13px; font-weight: 600; }
.provider-status-ok  { font-size: 11px; color: var(--accent, #4ade80); margin-top: 2px; }
.provider-status-no  { font-size: 11px; color: #666;    margin-top: 2px; }
.provider-key-display {
  background: #1a1a1a; border-radius: 4px;
  padding: 7px 12px; font-family: monospace; font-size: 12px;
  color: #666; letter-spacing: 0.5px; word-break: break-all;
}
.provider-input-row { display: flex; align-items: center; gap: 8px; }
.provider-input {
  flex: 1; background: #1a1a1a; border: 1px solid #2a2a2a;
  color: #ccc; padding: 8px 12px; border-radius: 6px;
  font-size: 12px; font-family: monospace; outline: none;
}
.provider-input:focus { border-color: var(--accent, #4ade80); }
/* Appearance */
.pref-block { margin-bottom: 28px; }
.pref-label { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 10px; }
.accent-swatches { display: flex; gap: 10px; }
.accent-swatch {
  width: 28px; height: 28px; border-radius: 50%;
  cursor: pointer; border: 3px solid transparent;
  transition: transform .15s, border-color .15s;
}
.accent-swatch:hover { transform: scale(1.15); }
.accent-swatch.active { border-color: #fff; }
.font-size-group { display: flex; gap: 6px; }
.font-size-btn {
  background: #1a1a1a; border: 1px solid #2a2a2a;
  color: #aaa; padding: 6px 14px; border-radius: 6px;
  font-size: 12px; cursor: pointer;
  transition: background .15s, color .15s, border-color .15s;
}
.font-size-btn.active {
  background: var(--accent-bg, #4ade8020); border-color: var(--accent, #4ade80); color: var(--accent, #4ade80);
}
.toggle-row { display: flex; align-items: center; gap: 12px; }
.toggle-track {
  width: 40px; height: 22px; border-radius: 11px;
  background: #2a2a2a; cursor: pointer; position: relative;
  transition: background .2s;
}
.toggle-track.on { background: var(--accent, #4ade80); }
.toggle-thumb {
  width: 18px; height: 18px; border-radius: 50%;
  background: #fff; position: absolute;
  top: 2px; left: 2px;
  transition: left .2s;
}
.toggle-track.on .toggle-thumb { left: 20px; }
.toggle-label { font-size: 13px; color: #aaa; }
.theme-info { background: #111; border-radius: 8px; padding: 14px 16px; }
.theme-info-row { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; font-size: 12px; }
.theme-info-row .k { color: #666; }
.theme-info-row .v { color: #aaa; }
/* About */
.about-logo { font-family: 'Orbitron', sans-serif; font-size: 22px; font-weight: 900; background: linear-gradient(90deg, #4ade80, #facc15); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.about-version { font-size: 12px; color: #666; margin-top: 4px; margin-bottom: 20px; }
.about-actions { display: flex; gap: 8px; flex-wrap: wrap; }
/* Buttons */
.btn-sm { padding: 6px 14px; border-radius: 6px; font-size: 12px; cursor: pointer; border: 1px solid; transition: opacity .15s; }
.btn-sm:hover { opacity: .8; }
.btn-ghost { background: #1a1a1a; border-color: #2a2a2a; color: #aaa; }
.btn-success { background: var(--accent-bg, #4ade8020); border-color: var(--accent, #4ade80); color: var(--accent, #4ade80); }
.btn-warning { background: #facc1520; border-color: #facc1560; color: #facc15; }
.btn-danger  { background: #ff444420; border-color: #ff444460; color: #ff4444; }
/* Confirm overlay */
.confirm-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,.7);
  display: flex; align-items: center; justify-content: center; z-index: 999;
}
.confirm-box {
  background: #161616; border: 1px solid #2a2a2a; border-radius: 12px;
  padding: 24px 28px; max-width: 360px; width: 90%;
}
.confirm-box h4 { margin: 0 0 8px; font-size: 15px; }
.confirm-box p  { margin: 0 0 20px; font-size: 13px; color: #888; }
.confirm-actions { display: flex; gap: 8px; justify-content: flex-end; }
/* Sidebar version */
.sidebar-version { margin-top: auto; font-size: 10px; color: #333; padding: 8px; }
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
</style>`;
  }

  /* ── Sidebar ──────────────────────────────────────── */
  function renderSidebar() {
    const items = [
      { id: 'api-keys',    icon: '🔑', label: 'API Keys'  },
      { id: 'youtube',     icon: '▶',  label: 'YouTube'   },
      { id: 'appearance',  icon: '🎨', label: 'Aparência' },
      { id: 'about',       icon: 'ℹ️',  label: 'Sobre'    },
    ];
    return `
<nav class="settings-sidebar">
  ${items.map(it => `
  <button class="settings-nav-item ${activeSection === it.id ? 'active' : ''}"
          data-section="${it.id}"
          onclick="window.Views.settings._setSection('${it.id}')">
    <span>${it.icon}</span>
    <span>${it.label}</span>
  </button>`).join('')}
  <div class="sidebar-version">v0.1.0</div>
</nav>`;
  }

  /* ── Panel dispatcher ─────────────────────────────── */
  function renderPanel() {
    if (activeSection === 'api-keys')   return renderApiKeys();
    if (activeSection === 'youtube')    return renderYoutube();
    if (activeSection === 'appearance') return renderAppearance();
    return renderAbout();
  }

  /* ── helpers ─────────────────────────────────────── */
  function maskKey(key) {
    if (!key) return '';
    if (key.length <= 8) return '•'.repeat(key.length);
    return key.slice(0, 8) + '•'.repeat(Math.min(key.length - 8, 32));
  }

  /* ── YouTube helpers ──────────────────────────────── */
  function getConnections() {
    try {
      return JSON.parse(localStorage.getItem('df_yt_connections') || '[]');
    } catch (_) {
      return [];
    }
  }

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

  function _onOAuthMessage(event) {
    if (event.origin !== new URL(YT_REDIRECT_URI).origin) return;
    if (!event.data || event.data.type !== 'yt_oauth_code') return;
    window.removeEventListener('message', _onOAuthMessage);
    if (ytPopup) { ytPopup.close(); ytPopup = null; }
    _exchangeCode(event.data.code);
  }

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

      const connections = getConnections();
      const idx = connections.findIndex(c => c.id === ch.id);
      const existing = idx >= 0 ? connections[idx] : null;

      const conn = {
        id:               ch.id,
        channelTitle:     ch.snippet.title,
        channelThumbnail: (ch.snippet.thumbnails.default || {}).url || '',
        accessToken:      access_token,
        refreshToken:     refresh_token || (existing && existing.refreshToken) || '',
        expiresAt:        Date.now() + (expires_in || 3600) * 1000,
      };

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

  async function connectYoutube() {
    const clientId     = localStorage.getItem('df_yt_client_id')     || '';
    const clientSecret = localStorage.getItem('df_yt_client_secret') || '';
    if (!clientId || !clientSecret) {
      window.toast('Salve as credenciais antes de conectar', 'warning');
      return;
    }
    if (YT_REDIRECT_URI.includes('SEU_USUARIO')) {
      window.toast('Configure YT_REDIRECT_URI em views/settings.js antes de conectar', 'warning');
      return;
    }

    // Cancel any previous flow
    window.removeEventListener('message', _onOAuthMessage);
    if (ytPopup && !ytPopup.closed) { ytPopup.close(); }
    sessionStorage.removeItem('df_yt_pkce_verifier');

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
    if (!ytPopup) {
      sessionStorage.removeItem('df_yt_pkce_verifier');
      window.toast('Popup bloqueado pelo navegador. Permita popups para este site.', 'warning');
      return;
    }
    window.addEventListener('message', _onOAuthMessage);
  }

  function disconnect(channelId) {
    const remaining = getConnections().filter(c => c.id !== channelId);
    localStorage.setItem('df_yt_connections', JSON.stringify(remaining));
    const panel = document.getElementById('settings-panel');
    if (panel && activeSection === 'youtube') panel.innerHTML = renderYoutube();
  }

  async function getToken(channelId) {
    const connections = getConnections();
    const conn = connections.find(c => c.id === channelId);
    if (!conn) throw new Error('Canal não conectado');

    // Token ainda válido (margem de 5 min)
    if (conn.expiresAt - Date.now() > 5 * 60 * 1000) return conn.accessToken;

    // Refresh silencioso
    if (!conn.refreshToken) {
      throw new Error('Canal sem refresh token. Reconecte o canal nas Configurações.');
    }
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
    if (!access_token) throw new Error('Token expirado. Reconecte o canal nas Configurações.');
    conn.accessToken = access_token;
    conn.expiresAt   = Date.now() + (expires_in || 3600) * 1000;

    const updated = getConnections();
    const idx = updated.findIndex(c => c.id === channelId);
    if (idx >= 0) updated[idx] = conn;
    localStorage.setItem('df_yt_connections', JSON.stringify(updated));

    return access_token;
  }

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
            : `<div class="yt-conn-avatar-placeholder">${escHtml((c.channelTitle || '?').charAt(0).toUpperCase())}</div>`;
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

  function renderApiKeys() {
    const rows = PROVIDERS.map(p => {
      const key = window.DFAi.getKey(p.id);
      if (key) {
        const displayed = escHtml(visibleKeys[p.id] ? key : maskKey(key));
        return `
<div class="provider-row" id="provider-row-${p.id}">
  <div class="provider-row-header">
    <div class="provider-icon">${p.icon}</div>
    <div class="provider-info">
      <div class="provider-name">${p.label}</div>
      <div class="provider-status-ok">✓ Chave configurada</div>
    </div>
    <button class="btn-sm btn-ghost" onclick="window.Views.settings._toggleVisible('${p.id}')"
            title="${visibleKeys[p.id] ? 'Ocultar' : 'Mostrar'}">
      ${visibleKeys[p.id] ? '🙈 Ocultar' : '👁 Mostrar'}
    </button>
    <button class="btn-sm btn-success" onclick="window.Views.settings._testKey('${p.id}')">
      ⚡ Testar
    </button>
    <button class="btn-sm btn-danger" onclick="window.Views.settings._removeKey('${p.id}')">✕</button>
  </div>
  <div class="provider-key-display">${displayed}</div>
</div>`;
      }
      return `
<div class="provider-row unconfigured" id="provider-row-${p.id}">
  <div class="provider-row-header">
    <div class="provider-icon">${p.icon}</div>
    <div class="provider-info">
      <div class="provider-name">${p.label}</div>
      <div class="provider-status-no">${p.desc}</div>
    </div>
    <div class="provider-input-row">
      <input class="provider-input" type="password"
             id="input-${p.id}" placeholder="Cole sua API key…"
             onkeydown="if(event.key==='Enter') window.Views.settings._saveKey('${p.id}')"/>
      <button class="btn-sm btn-warning"
              onclick="window.Views.settings._saveKey('${p.id}')">Salvar</button>
    </div>
  </div>
</div>`;
    }).join('');

    return `
<div id="api-keys-panel">
  <p class="settings-section-title">API Keys</p>
  <p class="settings-section-sub">Chaves armazenadas localmente no seu navegador. Nunca enviadas a servidores externos.</p>
  ${rows}
</div>`;
  }

  /* ── Placeholder panels ───────────────────────────── */
  function renderAppearance() {
    const currentAccent    = localStorage.getItem('df_pref_accent')    || '#4ade80';
    const currentFontSize  = localStorage.getItem('df_pref_font_size') || '14px';
    const animationsOn     = localStorage.getItem('df_pref_animations') !== 'false';

    const swatches = ACCENT_COLORS.map(c => `
<div class="accent-swatch ${c.hex === currentAccent ? 'active' : ''}"
     style="background:${c.hex}"
     title="${c.name}"
     onclick="window.Views.settings._setAccent('${c.hex}')"></div>`).join('');

    const fontBtns = [
      { label: 'P', val: '13px' },
      { label: 'M', val: '14px' },
      { label: 'G', val: '16px' },
    ].map(b => `
<button class="font-size-btn ${currentFontSize === b.val ? 'active' : ''}"
        onclick="window.Views.settings._setFontSize('${b.val}')">${b.label}</button>`).join('');

    return `
<div id="appearance-panel">
  <p class="settings-section-title">Aparência</p>
  <p class="settings-section-sub">Preferências visuais da interface.</p>

  <div class="pref-block">
    <div class="pref-label">Cor de destaque</div>
    <div class="accent-swatches">${swatches}</div>
  </div>

  <div class="pref-block">
    <div class="pref-label">Tamanho de fonte</div>
    <div class="font-size-group">${fontBtns}</div>
  </div>

  <div class="pref-block">
    <div class="pref-label">Animações</div>
    <div class="toggle-row">
      <div class="toggle-track ${animationsOn ? 'on' : ''}" id="anim-toggle"
           onclick="window.Views.settings._toggleAnimations()">
        <div class="toggle-thumb"></div>
      </div>
      <span class="toggle-label" id="anim-label">${animationsOn ? 'Ativas' : 'Desativadas'}</span>
    </div>
  </div>

  <div class="pref-block">
    <div class="pref-label">Tema atual</div>
    <div class="theme-info">
      <div class="theme-info-row"><span class="k">Tema</span><span class="v">Dark (fixo)</span></div>
      <div class="theme-info-row"><span class="k">Fonte display</span><span class="v">Orbitron</span></div>
      <div class="theme-info-row"><span class="k">Fonte corpo</span><span class="v">Syne</span></div>
    </div>
  </div>
</div>`;
  }

  function renderAbout() {
    return `
<div id="about-panel">
  <p class="settings-section-title">Sobre</p>
  <p class="settings-section-sub">Informações sobre o aplicativo.</p>

  <div style="margin-bottom:24px;">
    <div class="about-logo">DARFLOW</div>
    <div class="about-version">v0.1.0 &nbsp;·&nbsp; SPA · Vanilla JS · CSS3 · HTML5</div>
    <div class="about-actions">
      <a href="https://github.com" target="_blank" rel="noopener" class="btn-sm btn-ghost" style="text-decoration:none;">GitHub</a>
      <a href="#" target="_blank" rel="noopener" class="btn-sm btn-ghost" style="text-decoration:none;">Docs</a>
      <button class="btn-sm btn-danger" onclick="window.Views.settings._confirmReset()">
        ⚠ Limpar todos os dados
      </button>
    </div>
  </div>
</div>`;
  }

  /* ── Render principal ─────────────────────────────── */
  function render() {
    return `
${getStyles()}
<div class="settings-view view-enter">
  ${renderSidebar()}
  <div class="settings-panel" id="settings-panel">
    ${renderPanel()}
  </div>
</div>`;
  }

  /* ── Init ─────────────────────────────────────────── */
  function init() {
    // Aplica preferências salvas ao carregar a view
    const accent    = localStorage.getItem('df_pref_accent')    || '#4ade80';
    const fontSize  = localStorage.getItem('df_pref_font_size') || '14px';
    const animations = localStorage.getItem('df_pref_animations') !== 'false';

    document.documentElement.style.setProperty('--accent', accent);
    document.documentElement.style.setProperty('--accent-bg', accent + '20');
    document.body.style.fontSize = fontSize;

    if (!animations) {
      document.body.classList.add('reduce-motion');
      if (!document.getElementById('reduce-motion-style')) {
        const s = document.createElement('style');
        s.id = 'reduce-motion-style';
        s.textContent = '.reduce-motion * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }';
        document.head.appendChild(s);
      }
    } else {
      document.body.classList.remove('reduce-motion');
    }
  }

  /* ── Troca de seção ───────────────────────────────── */
  function setSection(sectionId) {
    activeSection = sectionId;
    document.querySelectorAll('.settings-nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.section === sectionId);
    });
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderPanel();
  }

  /* ── Save Key ─────────────────────────────────────── */
  function saveKey(providerId) {
    const input = document.getElementById('input-' + providerId);
    if (!input) return;
    const val = input.value.trim();
    if (!val) {
      window.toast('Cole a API key antes de salvar', 'warning');
      return;
    }
    window.DFAi.setKey(providerId, val);
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderApiKeys();
    window.toast('API key salva com sucesso', 'success');
  }

  /* ── Toggle visibility ───────────────────────────── */
  function toggleVisible(providerId) {
    visibleKeys[providerId] = !visibleKeys[providerId];
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderApiKeys();
  }

  /* ── Remove key ───────────────────────────────────── */
  function removeKey(providerId) {
    const p = PROVIDERS.find(x => x.id === providerId);
    const label = p ? p.label : providerId;
    // Modal de confirmação inline
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
<div class="confirm-box">
  <h4>Remover API Key</h4>
  <p>Tem certeza que deseja remover a chave de <strong id="confirm-provider-name"></strong>? As funcionalidades que dependem dela deixarão de funcionar.</p>
  <div class="confirm-actions">
    <button class="btn-sm btn-ghost" id="confirm-cancel">Cancelar</button>
    <button class="btn-sm btn-danger" id="confirm-ok">Remover</button>
  </div>
</div>`;
    document.body.appendChild(overlay);
    const nameEl = document.getElementById('confirm-provider-name');
    if (nameEl) nameEl.textContent = label;
    document.getElementById('confirm-cancel').onclick = () => overlay.remove();
    document.getElementById('confirm-ok').onclick = () => {
      window.DFAi.deleteKey(providerId);
      delete visibleKeys[providerId];
      overlay.remove();
      const panel = document.getElementById('settings-panel');
      if (panel) panel.innerHTML = renderApiKeys();
      window.toast('API key removida', 'warning');
    };
  }

  /* ── Test key ─────────────────────────────────────── */
  async function testKey(providerId) {
    const key = window.DFAi.getKey(providerId);
    if (!key) { window.toast('Nenhuma key configurada para testar', 'warning'); return; }

    const btn = document.querySelector(`#provider-row-${providerId} .btn-success`);
    if (btn) { btn.textContent = '⏳ Testando…'; btn.disabled = true; }

    try {
      let ok = false;

      if (providerId === 'anthropic') {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 1, messages: [{ role: 'user', content: 'hi' }] }),
        });
        ok = res.status !== 401 && res.status !== 403;
      } else if (providerId === 'openai') {
        const res = await fetch('https://api.openai.com/v1/models', {
          headers: { 'Authorization': 'Bearer ' + key },
        });
        ok = res.status !== 401 && res.status !== 403;
      } else if (providerId === 'gemini') {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${encodeURIComponent(key)}`);
        ok = res.status !== 400 && res.status !== 403;
      } else if (providerId === 'fal') {
        const res = await fetch('https://fal.run/info', {
          headers: { 'Authorization': 'Key ' + key },
        });
        ok = res.status !== 401 && res.status !== 403;
      } else if (providerId === 'heygen') {
        const res = await fetch('https://api.heygen.com/v2/user/remaining_quota', {
          headers: { 'X-Api-Key': key },
        });
        ok = res.status !== 401 && res.status !== 403;
      } else if (providerId === 'ideogram') {
        const res = await fetch('https://api.ideogram.ai/generate', {
          method: 'POST',
          headers: { 'Api-Key': key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ image_request: { prompt: 'test', model: 'V_2' } }),
        });
        ok = res.status !== 401;
      }

      if (ok) {
        window.toast('✓ Conexão OK — key válida', 'success');
      } else {
        window.toast('✗ Key inválida ou sem permissão', 'error');
      }
    } catch (e) {
      window.toast('✗ Erro de conexão: ' + e.message, 'error');
    } finally {
      if (btn) { btn.textContent = '⚡ Testar'; btn.disabled = false; }
    }
  }

  /* ── Preferências de aparência ────────────────────── */
  function setAccent(hex) {
    localStorage.setItem('df_pref_accent', hex);
    document.documentElement.style.setProperty('--accent', hex);
    document.documentElement.style.setProperty('--accent-bg', hex + '20');
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderAppearance();
  }

  function setFontSize(size) {
    localStorage.setItem('df_pref_font_size', size);
    document.body.style.fontSize = size;
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderAppearance();
  }

  function toggleAnimations() {
    const current = localStorage.getItem('df_pref_animations') !== 'false';
    const next = !current;
    localStorage.setItem('df_pref_animations', String(next));
    if (next) {
      document.body.classList.remove('reduce-motion');
    } else {
      document.body.classList.add('reduce-motion');
      if (!document.getElementById('reduce-motion-style')) {
        const s = document.createElement('style');
        s.id = 'reduce-motion-style';
        s.textContent = '.reduce-motion * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }';
        document.head.appendChild(s);
      }
    }
    const panel = document.getElementById('settings-panel');
    if (panel) panel.innerHTML = renderAppearance();
  }

  /* ── Reset dados ──────────────────────────────────── */
  function confirmReset() {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
<div class="confirm-box">
  <h4>⚠ Limpar todos os dados</h4>
  <p>Esta ação remove <strong>todas</strong> as API keys, a fila de vídeos, as preferências e todos os dados do app do seu navegador. Esta ação é irreversível.</p>
  <div class="confirm-actions">
    <button class="btn-sm btn-ghost" id="reset-cancel">Cancelar</button>
    <button class="btn-sm btn-danger" id="reset-ok">Limpar tudo</button>
  </div>
</div>`;
    document.body.appendChild(overlay);
    document.getElementById('reset-cancel').onclick = () => overlay.remove();
    document.getElementById('reset-ok').onclick = () => {
      localStorage.clear();
      window.location.reload();
    };
  }

  /* ── Expõe DFYt (global para outras views) ────────── */
  window.DFYt = {
    getConnections,
    getToken,
    disconnect,
  };

  /* ── Expõe ────────────────────────────────────────── */
  window.Views = window.Views || {};
  window.Views.settings = {
    render, init, _setSection: setSection,
    _saveKey: saveKey, _toggleVisible: toggleVisible,
    _removeKey: removeKey, _testKey: testKey,
    _setAccent: setAccent, _setFontSize: setFontSize,
    _toggleAnimations: toggleAnimations, _confirmReset: confirmReset,
    _saveYtCredentials: saveYtCredentials,
    _connectYoutube:    connectYoutube,
    _disconnectYoutube: disconnect,
  };

})();
