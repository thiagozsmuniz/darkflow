/* ============================================================
   DARFLOW — Router
   Sistema de roteamento hash-based
   Views registradas em window.Views
   ============================================================ */

const ROUTES = {
  'dashboard': {
    title: 'Dashboard',
    subtitle: 'Visão geral da sua operação',
    navId: 'nav-dashboard',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  },
  'create': {
    title: 'Criar Vídeo',
    subtitle: 'Crie um novo vídeo com IA',
    navId: 'nav-create',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
  },
  'batch': {
    title: 'Criação em Lote',
    subtitle: 'Crie múltiplos vídeos de uma vez',
    navId: 'nav-batch',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  },
  'channels': {
    title: 'Canais',
    subtitle: 'Gerencie seus canais do YouTube',
    navId: 'nav-channels',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42C1 8.14 1 12 1 12s0 3.86.46 5.58a2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96C23 15.86 23 12 23 12s0-3.86-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>`,
  },
  'analytics': {
    title: 'Analytics',
    subtitle: 'Receita, views e desempenho',
    navId: 'nav-analytics',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  },
  'queue': {
    title: 'Fila de Processamento',
    subtitle: 'Vídeos em andamento e histórico',
    navId: 'nav-queue',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  },
  'settings': {
    title: 'Configurações',
    subtitle: 'API keys, plano e preferências',
    navId: 'nav-settings',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>`,
  },
};

const DEFAULT_ROUTE = 'dashboard';

/* ── Helpers ───────────────────────────────────────────── */
function getHash() {
  return window.location.hash.replace('#', '') || DEFAULT_ROUTE;
}

function setActiveNav(navId) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const el = document.getElementById(navId);
  if (el) el.classList.add('active');
}

function setTopbar(route) {
  const titleEl   = document.getElementById('page-title');
  const subtitleEl = document.getElementById('page-subtitle');
  if (titleEl)   titleEl.textContent   = route.title;
  if (subtitleEl) subtitleEl.textContent = route.subtitle;
}

/* ── Placeholder para views ainda não implementadas ─────── */
function renderPlaceholder(routeKey) {
  const route = ROUTES[routeKey];
  return `
    <div class="view-placeholder view-enter">
      <div class="placeholder-icon">${route.icon}</div>
      <div class="placeholder-title">${route.title.toUpperCase()}</div>
      <p class="placeholder-sub">
        Esta seção está sendo construída.<br>
        Execute a etapa correspondente para ativá-la.
      </p>
      <span class="placeholder-tag">PRÓXIMA ETAPA</span>
    </div>
  `;
}

/* ── Render de view ─────────────────────────────────────── */
async function renderView(routeKey) {
  const content = document.getElementById('content');
  if (!content) return;

  const route = ROUTES[routeKey] || ROUTES[DEFAULT_ROUTE];

  // Atualiza topbar e nav ativo
  setTopbar(route);
  setActiveNav(route.navId);

  // Verifica se a view está registrada
  if (window.Views && window.Views[routeKey]) {
    try {
      const html = window.Views[routeKey].render();
      content.innerHTML = html;
      content.firstElementChild?.classList.add('view-enter');
      if (typeof window.Views[routeKey].init === 'function') {
        window.Views[routeKey].init();
      }
    } catch (err) {
      console.error(`[Router] Erro ao renderizar view "${routeKey}":`, err);
      content.innerHTML = renderPlaceholder(routeKey);
    }
  } else {
    content.innerHTML = renderPlaceholder(routeKey);
  }
}

/* ── Navegação programática ─────────────────────────────── */
function navigate(routeKey) {
  window.location.hash = routeKey;
}

/* ── Listener de hash ───────────────────────────────────── */
window.addEventListener('hashchange', () => {
  renderView(getHash());
});

/* ── Delegação de cliques nos nav-items ─────────────────── */
document.addEventListener('click', (e) => {
  const navItem = e.target.closest('.nav-item[data-route]');
  if (navItem) {
    e.preventDefault();
    navigate(navItem.dataset.route);
  }

  // Botão "Criar Vídeo" na topbar
  if (e.target.closest('#btn-quick-create')) {
    navigate('create');
  }
});

/* ── Inicialização ──────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Esconde loading após breve delay
  const loading = document.getElementById('loading');
  if (loading) {
    setTimeout(() => loading.classList.add('hidden'), 1000);
  }

  // Renderiza view inicial
  setTimeout(() => renderView(getHash()), 100);
});

/* ── Expõe globalmente ───────────────────────────────────── */
window.Router = { navigate, renderView, ROUTES };
window.Views  = window.Views || {};
