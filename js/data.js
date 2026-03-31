/* ============================================================
   DARFLOW — Mock Data
   Dados simulados para toda a aplicação
   ============================================================ */

window.DFData = (function () {

  /* ── Analytics: 30 dias ─────────────────────────────── */
  const rawDaily = [
    { v: 11240, r: 58.40,  s: 34 }, { v: 13580, r: 72.10,  s: 41 },
    { v: 9870,  r: 44.60,  s: 28 }, { v: 14200, r: 80.30,  s: 52 },
    { v: 16700, r: 96.20,  s: 61 }, { v: 12300, r: 64.80,  s: 38 },
    { v: 18900, r: 114.40, s: 73 }, { v: 21400, r: 132.50, s: 89 },
    { v: 17600, r: 102.30, s: 64 }, { v: 15200, r: 88.70,  s: 57 },
    { v: 22800, r: 148.60, s: 94 }, { v: 19300, r: 118.90, s: 78 },
    { v: 24100, r: 162.40, s: 102 },{ v: 20700, r: 134.20, s: 85 },
    { v: 17900, r: 108.50, s: 66 }, { v: 26400, r: 182.10, s: 118 },
    { v: 23700, r: 158.60, s: 97 }, { v: 21100, r: 138.40, s: 83 },
    { v: 28900, r: 204.70, s: 127 },{ v: 25600, r: 174.30, s: 109 },
    { v: 22400, r: 152.80, s: 91 }, { v: 31200, r: 228.50, s: 144 },
    { v: 27800, r: 196.40, s: 122 },{ v: 24300, r: 168.20, s: 101 },
    { v: 33600, r: 248.90, s: 158 },{ v: 29400, r: 212.60, s: 134 },
    { v: 26100, r: 184.30, s: 113 },{ v: 35200, r: 268.40, s: 171 },
    { v: 31800, r: 238.10, s: 148 },{ v: 28700, r: 208.90, s: 137 },
  ];

  const now = new Date('2026-03-25');
  const daily = rawDaily.map((d, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (29 - i));
    return {
      date: date.toISOString().split('T')[0],
      dateLabel: date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
      views:    d.v,
      revenue:  d.r,
      rpm:      +(d.r / (d.v / 1000)).toFixed(2),
      subsGain: d.s,
      videosCreated: Math.max(3, Math.round(d.v / 2800)),
    };
  });

  const totalViews   = daily.reduce((s, d) => s + d.views, 0);
  const totalRevenue = +daily.reduce((s, d) => s + d.revenue, 0).toFixed(2);
  const avgRpm       = +(totalRevenue / (totalViews / 1000)).toFixed(2);
  const today        = daily[daily.length - 1];
  const yesterday    = daily[daily.length - 2];
  const weekAgo      = daily[daily.length - 8];

  /* ── Canais ─────────────────────────────────────────── */
  const channels = [
    {
      id: 1, name: 'Tech Insights BR', handle: '@techinsightsbr',
      subs: 48200, views: 1_240_000, rpm: 6.2, revenue: 4182.40,
      monetized: true, status: 'active', avatar: 'T',
      color: '#4ade80', videosTotal: 312, videosMonth: 47,
    },
    {
      id: 2, name: 'Finanças & Renda', handle: '@financasrenda',
      subs: 23800, views: 680_000, rpm: 8.7, revenue: 3114.60,
      monetized: true, status: 'active', avatar: 'F',
      color: '#facc15', videosTotal: 218, videosMonth: 31,
    },
    {
      id: 3, name: 'Saúde e Bem-Estar', handle: '@saudebemestar',
      subs: 9400, views: 210_000, rpm: 4.1, revenue: 0,
      monetized: false, status: 'pending', avatar: 'S',
      color: '#a3e635', videosTotal: 94, videosMonth: 18,
    },
  ];

  /* ── Vídeos Recentes ─────────────────────────────────── */
  const recentVideos = [
    { id: 1, title: '7 Hábitos de Milionários que Mudarão sua Vida',        channel: 'Finanças & Renda',   status: 'published',  views: 24700, revenue: 187.40, duration: '12:34', date: '24/03' },
    { id: 2, title: 'Como a IA Vai Mudar Tudo em 2026',                     channel: 'Tech Insights BR',   status: 'published',  views: 18300, revenue: 113.46, duration: '9:47',  date: '24/03' },
    { id: 3, title: '10 Alimentos que Aumentam sua Energia',                 channel: 'Saúde e Bem-Estar', status: 'processing', views: 0,     revenue: 0,      duration: '—',     date: '25/03' },
    { id: 4, title: 'Segredos do Sistema Financeiro que Não Te Contam',      channel: 'Finanças & Renda',   status: 'scheduled',  views: 0,     revenue: 0,      duration: '11:20', date: '25/03' },
    { id: 5, title: 'O Futuro das Criptomoedas: O Que Esperar em 2026',     channel: 'Tech Insights BR',   status: 'published',  views: 31200, revenue: 193.44, duration: '14:02', date: '23/03' },
    { id: 6, title: 'Meditação de 5 Minutos para Reduzir Ansiedade',        channel: 'Saúde e Bem-Estar', status: 'published',  views: 8900,  revenue: 36.49,  duration: '7:15',  date: '23/03' },
  ];

  /* ── Fila de Processamento ───────────────────────────── */
  const queue = [
    { id: 'q1', title: 'Como Investir R$1000 do Zero',          channel: 'Finanças & Renda',   phase: 1, progress: 65 },
    { id: 'q2', title: 'Techs que Todo Dev Precisa Saber',       channel: 'Tech Insights BR',   phase: 2, progress: 30 },
    { id: 'q3', title: 'Detox Digital: Como Largar o Celular',   channel: 'Saúde e Bem-Estar', phase: 0, progress: 90 },
  ];

  const PHASES = ['Roteiro', 'Voz', 'Renderizando', 'Enviando', 'Publicado'];

  /* ── Summary Stats ───────────────────────────────────── */
  const summary = {
    totalViews, totalRevenue, avgRpm,
    todayViews:    today.views,
    todayRevenue:  today.revenue,
    todayVideos:   today.videosCreated,
    viewsChange:   +(((today.views    - yesterday.views)    / yesterday.views)    * 100).toFixed(1),
    revenueChange: +(((today.revenue  - yesterday.revenue)  / yesterday.revenue)  * 100).toFixed(1),
    videosChange:  +(((today.videosCreated - yesterday.videosCreated) / yesterday.videosCreated) * 100).toFixed(1),
    weekViewsChange: +(((today.views - weekAgo.views) / weekAgo.views) * 100).toFixed(1),
    activeChannels: channels.filter(c => c.status === 'active').length,
    monthRevenue:  +daily.slice(-30).reduce((s, d) => s + d.revenue, 0).toFixed(2),
  };

  return {
    user: { name: 'Thiago', email: 'thiag@darflow.io', plan: 'Pro', credits: 4850, avatar: 'T' },
    channels,
    videos: { recent: recentVideos, queue },
    analytics: { daily, summary },
    PHASES,
  };
})();
