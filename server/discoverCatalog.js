export const DISCOVER_TOPICS = [
  { id: 'technology', icon: 'cpu', featured: true, gradient: 'from-blue-600 via-indigo-700 to-slate-900' },
  { id: 'dev', icon: 'code', featured: true, gradient: 'from-emerald-600 via-teal-700 to-slate-900' },
  { id: 'science', icon: 'atom', featured: true, gradient: 'from-violet-600 via-purple-700 to-slate-900' },
  { id: 'news', icon: 'newspaper', featured: true, gradient: 'from-rose-600 via-red-700 to-slate-900' },
  { id: 'podcasts', icon: 'mic', featured: true, gradient: 'from-amber-500 via-orange-600 to-slate-900' },
  { id: 'gaming', icon: 'gamepad', featured: false },
  { id: 'cinema', icon: 'film', featured: false },
  { id: 'music', icon: 'music', featured: false },
  { id: 'sports', icon: 'trophy', featured: false },
  { id: 'design', icon: 'palette', featured: false },
  { id: 'food', icon: 'utensils', featured: false },
  { id: 'finance', icon: 'trending', featured: false },
];

export const DISCOVER_FEEDS = [
  // Technology (ES)
  {
    id: 'xataka',
    title: 'Xataka',
    description: 'Tecnología, gadgets, ciencia y cultura digital en español.',
    feedUrl: 'https://www.xataka.com/feedburner.xml',
    siteUrl: 'https://www.xataka.com',
    topic: 'technology',
    language: 'es',
  },
  {
    id: 'genbeta',
    title: 'Genbeta',
    description: 'Software, internet, productividad y herramientas digitales.',
    feedUrl: 'https://www.genbeta.com/feedburner.xml',
    siteUrl: 'https://www.genbeta.com',
    topic: 'technology',
    language: 'es',
  },
  {
    id: 'applesfera',
    title: 'Applesfera',
    description: 'Noticias, análisis y guías sobre Apple, iOS y macOS.',
    feedUrl: 'https://www.applesfera.com/feedburner.xml',
    siteUrl: 'https://www.applesfera.com',
    topic: 'technology',
    language: 'es',
  },
  {
    id: 'hipertextual',
    title: 'Hipertextual',
    description: 'Tecnología, ciencia y cultura digital.',
    feedUrl: 'https://hipertextual.com/feed',
    siteUrl: 'https://hipertextual.com',
    topic: 'technology',
    language: 'es',
  },
  // Technology (EN)
  {
    id: 'arstechnica',
    title: 'Ars Technica',
    description: 'In-depth tech news, hardware reviews, and policy analysis.',
    feedUrl: 'https://feeds.arstechnica.com/arstechnica/index',
    siteUrl: 'https://arstechnica.com',
    topic: 'technology',
    language: 'en',
  },
  {
    id: 'theverge',
    title: 'The Verge',
    description: 'Technology, science, art, and culture.',
    feedUrl: 'https://www.theverge.com/rss/index.xml',
    siteUrl: 'https://www.theverge.com',
    topic: 'technology',
    language: 'en',
  },
  {
    id: 'wired',
    title: 'WIRED',
    description: 'How technology is changing culture, business, and politics.',
    feedUrl: 'https://www.wired.com/feed/rss',
    siteUrl: 'https://www.wired.com',
    topic: 'technology',
    language: 'en',
  },
  {
    id: 'techcrunch',
    title: 'TechCrunch',
    description: 'Startups, venture capital, and Silicon Valley tech news.',
    feedUrl: 'https://techcrunch.com/feed/',
    siteUrl: 'https://techcrunch.com',
    topic: 'technology',
    language: 'en',
  },

  // Software Dev (ES & EN)
  {
    id: 'muylinux',
    title: 'MuyLinux',
    description: 'Actualidad sobre Linux, software libre y código abierto.',
    feedUrl: 'https://www.muylinux.com/feed/',
    siteUrl: 'https://www.muylinux.com',
    topic: 'dev',
    language: 'es',
  },
  {
    id: 'midudev',
    title: 'midudev',
    description: 'Desarrollo web, JavaScript, React y programación moderna.',
    feedUrl: 'https://midu.dev/rss.xml',
    siteUrl: 'https://midu.dev',
    topic: 'dev',
    language: 'es',
  },
  {
    id: 'hackernews',
    title: 'Hacker News',
    description: 'Top links and discussions from the Y Combinator community.',
    feedUrl: 'https://news.ycombinator.com/rss',
    siteUrl: 'https://news.ycombinator.com',
    topic: 'dev',
    language: 'en',
  },
  {
    id: 'csstricks',
    title: 'CSS-Tricks',
    description: 'Frontend development, CSS, JavaScript, and web design.',
    feedUrl: 'https://css-tricks.com/feed/',
    siteUrl: 'https://css-tricks.com',
    topic: 'dev',
    language: 'en',
  },
  {
    id: 'github-blog',
    title: 'The GitHub Blog',
    description: 'Engineering, security, and open source updates from GitHub.',
    feedUrl: 'https://github.blog/feed/',
    siteUrl: 'https://github.blog',
    topic: 'dev',
    language: 'en',
  },
  {
    id: 'martinfowler',
    title: 'Martin Fowler',
    description: 'Software architecture, refactoring, and engineering practices.',
    feedUrl: 'https://martinfowler.com/feed.atom',
    siteUrl: 'https://martinfowler.com',
    topic: 'dev',
    language: 'en',
  },

  // Science (ES & EN)
  {
    id: 'microsiervos',
    title: 'Microsiervos',
    description: 'Divulgación científica, espacio, tecnología y curiosidades.',
    feedUrl: 'https://www.microsiervos.com/index.xml',
    siteUrl: 'https://www.microsiervos.com',
    topic: 'science',
    language: 'es',
  },
  {
    id: 'agencia-sinc',
    title: 'Agencia SINC',
    description: 'Noticias de ciencia, tecnología e innovación en español.',
    feedUrl: 'https://www.agenciasinc.es/var/ezflow_site/storage/xml/rss/noticias.xml',
    siteUrl: 'https://www.agenciasinc.es',
    topic: 'science',
    language: 'es',
  },
  {
    id: 'quantamagazine',
    title: 'Quanta Magazine',
    description: 'Illuminating research in math, physics, biology, and CS.',
    feedUrl: 'https://api.quantamagazine.org/feed/',
    siteUrl: 'https://www.quantamagazine.org',
    topic: 'science',
    language: 'en',
  },
  {
    id: 'nasa-breaking',
    title: 'NASA Breaking News',
    description: 'Latest space missions, discoveries, and astronomy updates.',
    feedUrl: 'https://www.nasa.gov/rss/dyn/breaking_news.rss',
    siteUrl: 'https://www.nasa.gov',
    topic: 'science',
    language: 'en',
  },

  // News (ES, EN, DE, IT)
  {
    id: 'elpais',
    title: 'EL PAÍS — Últimas noticias',
    description: 'Actualidad nacional e internacional, opinión y cultura.',
    feedUrl: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada',
    siteUrl: 'https://elpais.com',
    topic: 'news',
    language: 'es',
  },
  {
    id: 'eldiario',
    title: 'elDiario.es',
    description: 'Periodismo a pesar de todo: actualidad, política y sociedad.',
    feedUrl: 'https://www.eldiario.es/rss/',
    siteUrl: 'https://www.eldiario.es',
    topic: 'news',
    language: 'es',
  },
  {
    id: '20minutos',
    title: '20minutos.es',
    description: 'Noticias de última hora en España y el mundo.',
    feedUrl: 'https://www.20minutos.es/rss/',
    siteUrl: 'https://www.20minutos.es',
    topic: 'news',
    language: 'es',
  },
  {
    id: 'bbc-world',
    title: 'BBC News — World',
    description: 'Global breaking news and international reporting.',
    feedUrl: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    siteUrl: 'https://www.bbc.com/news',
    topic: 'news',
    language: 'en',
  },
  {
    id: 'theguardian',
    title: 'The Guardian — World',
    description: 'Independent international journalism and analysis.',
    feedUrl: 'https://www.theguardian.com/world/rss',
    siteUrl: 'https://www.theguardian.com',
    topic: 'news',
    language: 'en',
  },
  {
    id: 'tagesschau',
    title: 'Tagesschau',
    description: 'Aktuelle Nachrichten aus Deutschland und der Welt.',
    feedUrl: 'https://www.tagesschau.de/infoservices/alle-meldungen-100~rss2.xml',
    siteUrl: 'https://www.tagesschau.de',
    topic: 'news',
    language: 'de',
  },
  {
    id: 'ansa',
    title: 'ANSA.it — Ultima Ora',
    description: 'Notizie dall’Italia e dal mondo in tempo reale.',
    feedUrl: 'https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml',
    siteUrl: 'https://www.ansa.it',
    topic: 'news',
    language: 'it',
  },

  // Podcasts (ES & EN)
  {
    id: 'mixxio',
    title: 'Mixx.io',
    description: 'Podcast diario de tecnología y actualidad digital por Álex Barredo.',
    feedUrl: 'https://mixx.io/feed/',
    siteUrl: 'https://mixx.io',
    topic: 'podcasts',
    language: 'es',
  },
  {
    id: 'kernel',
    title: 'Kernel',
    description: 'Podcast sobre tecnología, software libre y cultura digital.',
    feedUrl: 'https://www.kernel.es/feed/podcast/',
    siteUrl: 'https://www.kernel.es',
    topic: 'podcasts',
    language: 'es',
  },
  {
    id: 'syntaxfm',
    title: 'Syntax — Tasty Web Dev Treats',
    description: 'Full-stack web development podcast with Wes Bos & Scott Tolinski.',
    feedUrl: 'https://feed.syntax.fm/',
    siteUrl: 'https://syntax.fm',
    topic: 'podcasts',
    language: 'en',
  },
  {
    id: 'atp',
    title: 'Accidental Tech Podcast',
    description: 'Three nerds discussing tech, Apple, programming, and cars.',
    feedUrl: 'https://cdn.atp.fm/rss/public?wt=json',
    siteUrl: 'https://atp.fm',
    topic: 'podcasts',
    language: 'en',
  },

  // Gaming (ES & EN)
  {
    id: 'vidaextra',
    title: 'VidaExtra',
    description: 'Videojuegos, consolas, PC, análisis y lanzamientos.',
    feedUrl: 'https://www.vidaextra.com/feedburner.xml',
    siteUrl: 'https://www.vidaextra.com',
    topic: 'gaming',
    language: 'es',
  },
  {
    id: 'eurogamer-es',
    title: 'Eurogamer.es',
    description: 'Noticias, análisis y reportajes de videojuegos.',
    feedUrl: 'https://www.eurogamer.es/feed',
    siteUrl: 'https://www.eurogamer.es',
    topic: 'gaming',
    language: 'es',
  },
  {
    id: 'polygon',
    title: 'Polygon',
    description: 'Gaming news, reviews, and entertainment culture.',
    feedUrl: 'https://www.polygon.com/rss/index.xml',
    siteUrl: 'https://www.polygon.com',
    topic: 'gaming',
    language: 'en',
  },

  // Cinema & TV (ES & EN)
  {
    id: 'espinof',
    title: 'Espinof',
    description: 'Cine, series de televisión, críticas y estrenos de streaming.',
    feedUrl: 'https://www.espinof.com/feedburner.xml',
    siteUrl: 'https://www.espinof.com',
    topic: 'cinema',
    language: 'es',
  },
  {
    id: 'indiewire',
    title: 'IndieWire',
    description: 'Film, television, awards, and entertainment industry news.',
    feedUrl: 'https://www.indiewire.com/feed/',
    siteUrl: 'https://www.indiewire.com',
    topic: 'cinema',
    language: 'en',
  },

  // Music (ES & EN)
  {
    id: 'mondosonoro',
    title: 'MondoSonoro',
    description: 'Actualidad musical, discos, conciertos y festivales.',
    feedUrl: 'https://www.mondosonoro.com/feed/',
    siteUrl: 'https://www.mondosonoro.com',
    topic: 'music',
    language: 'es',
  },
  {
    id: 'pitchfork',
    title: 'Pitchfork',
    description: 'Music news, album reviews, and features.',
    feedUrl: 'https://pitchfork.com/feed/feed-news/rss',
    siteUrl: 'https://pitchfork.com',
    topic: 'music',
    language: 'en',
  },

  // Sports (ES & EN)
  {
    id: 'marca',
    title: 'MARCA',
    description: 'Fútbol, motor, baloncesto y actualidad deportiva.',
    feedUrl: 'https://e00-marca.uecdn.es/rss/portada.xml',
    siteUrl: 'https://www.marca.com',
    topic: 'sports',
    language: 'es',
  },
  {
    id: 'espn',
    title: 'ESPN Top Headlines',
    description: 'Global sports scores, highlights, and breaking news.',
    feedUrl: 'https://www.espn.com/espn/rss/news',
    siteUrl: 'https://www.espn.com',
    topic: 'sports',
    language: 'en',
  },

  // Design (ES & EN)
  {
    id: 'graffica',
    title: 'Gràffica',
    description: 'Diseño gráfico, tipografía, creatividad y cultura visual.',
    feedUrl: 'https://graffica.info/feed/',
    siteUrl: 'https://graffica.info',
    topic: 'design',
    language: 'es',
  },
  {
    id: 'smashing',
    title: 'Smashing Magazine',
    description: 'UX/UI design, web typography, and frontend craft.',
    feedUrl: 'https://www.smashingmagazine.com/feed/',
    siteUrl: 'https://www.smashingmagazine.com',
    topic: 'design',
    language: 'en',
  },

  // Food (ES & EN)
  {
    id: 'directoalpaladar',
    title: 'Directo al Paladar',
    description: 'Recetas de cocina, gastronomía y trucos culinarios.',
    feedUrl: 'https://www.directoalpaladar.com/feedburner.xml',
    siteUrl: 'https://www.directoalpaladar.com',
    topic: 'food',
    language: 'es',
  },
  {
    id: 'seriouseats',
    title: 'Serious Eats',
    description: 'Tested recipes, food science, and cooking techniques.',
    feedUrl: 'https://feeds.feedburner.com/seriouseatsfeaturesvideos',
    siteUrl: 'https://www.seriouseats.com',
    topic: 'food',
    language: 'en',
  },

  // Finance (ES & EN)
  {
    id: 'elblogsalmon',
    title: 'El Blog Salmón',
    description: 'Economía, finanzas personales, mercados y empresa.',
    feedUrl: 'https://www.elblogsalmon.com/feedburner.xml',
    siteUrl: 'https://www.elblogsalmon.com',
    topic: 'finance',
    language: 'es',
  },
  {
    id: 'ft-home',
    title: 'Financial Times — Home',
    description: 'Global business, markets, and economic analysis.',
    feedUrl: 'https://www.ft.com/rss/home',
    siteUrl: 'https://www.ft.com',
    topic: 'finance',
    language: 'en',
  },
];

export function faviconFromSite(siteUrl) {
  try {
    const u = new URL(siteUrl);
    return `${u.origin}/favicon.ico`;
  } catch {
    return null;
  }
}

export function queryDiscoverCatalog({ q = '', topic = 'all', lang = 'all' } = {}) {
  const query = String(q || '').trim().toLowerCase();
  const topicFilter = String(topic || 'all').trim().toLowerCase();
  const langFilter = String(lang || 'all').trim().toLowerCase();

  const matches = DISCOVER_FEEDS.filter((item) => {
    if (topicFilter && topicFilter !== 'all' && item.topic !== topicFilter) return false;
    if (langFilter && langFilter !== 'all' && item.language !== langFilter) return false;
    if (!query) return true;
    const haystack = `${item.title} ${item.description} ${item.siteUrl} ${item.topic}`.toLowerCase();
    return haystack.includes(query);
  }).map((item) => ({
    ...item,
    faviconUrl: item.faviconUrl || faviconFromSite(item.siteUrl),
    source: 'catalog',
  }));

  const topicCounts = {};
  for (const t of DISCOVER_TOPICS) topicCounts[t.id] = 0;
  for (const f of DISCOVER_FEEDS) {
    if (langFilter === 'all' || f.language === langFilter) {
      topicCounts[f.topic] = (topicCounts[f.topic] || 0) + 1;
    }
  }

  return {
    topics: DISCOVER_TOPICS.map((t) => ({
      ...t,
      count: topicCounts[t.id] || 0,
    })),
    results: matches,
  };
}
