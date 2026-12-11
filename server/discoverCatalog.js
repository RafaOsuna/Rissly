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
  // ======================== ESPAÑOL (ES) ========================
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
  {
    id: 'elchapuzas',
    title: 'El Chapuzas Informático',
    description: 'Hardware, tarjetas gráficas, procesadores y actualidad PC.',
    feedUrl: 'https://elchapuzasinformatico.com/feed/',
    siteUrl: 'https://elchapuzasinformatico.com',
    topic: 'technology',
    language: 'es',
  },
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
    id: 'genbeta-dev',
    title: 'Genbeta Dev',
    description: 'Desarrollo de software, programación, frameworks y arquitectura.',
    feedUrl: 'https://www.genbeta.com/categoria/desarrollo/rss2.xml',
    siteUrl: 'https://www.genbeta.com/categoria/desarrollo',
    topic: 'dev',
    language: 'es',
  },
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
    id: 'naukas',
    title: 'Naukas',
    description: 'Ciencia, escepticismo y humor por divulgadores científicos en español.',
    feedUrl: 'https://naukas.com/feed/',
    siteUrl: 'https://naukas.com',
    topic: 'science',
    language: 'es',
  },
  {
    id: 'materia-elpais',
    title: 'Materia — EL PAÍS Ciencia',
    description: 'Noticias de ciencia, salud, espacio y medio ambiente.',
    feedUrl: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada',
    siteUrl: 'https://elpais.com/ciencia/',
    topic: 'science',
    language: 'es',
  },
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
    id: 'mixxio',
    title: 'Mixx.io',
    description: 'Podcast diario de tecnología y actualidad digital por Álex Barredo.',
    feedUrl: 'https://mixx.io/feed/',
    siteUrl: 'https://mixx.io',
    topic: 'podcasts',
    language: 'es',
  },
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
    id: 'espinof',
    title: 'Espinof',
    description: 'Cine, series de televisión, críticas y estrenos de streaming.',
    feedUrl: 'https://www.espinof.com/feedburner.xml',
    siteUrl: 'https://www.espinof.com',
    topic: 'cinema',
    language: 'es',
  },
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
    id: 'marca',
    title: 'MARCA',
    description: 'Fútbol, motor, baloncesto y actualidad deportiva.',
    feedUrl: 'https://e00-marca.uecdn.es/rss/portada.xml',
    siteUrl: 'https://www.marca.com',
    topic: 'sports',
    language: 'es',
  },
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
    id: 'directoalpaladar',
    title: 'Directo al Paladar',
    description: 'Recetas de cocina, gastronomía y trucos culinarios.',
    feedUrl: 'https://www.directoalpaladar.com/feedburner.xml',
    siteUrl: 'https://www.directoalpaladar.com',
    topic: 'food',
    language: 'es',
  },
  {
    id: 'elblogsalmon',
    title: 'El Blog Salmón',
    description: 'Economía, finanzas personales, mercados y empresa.',
    feedUrl: 'https://www.elblogsalmon.com/feedburner.xml',
    siteUrl: 'https://www.elblogsalmon.com',
    topic: 'finance',
    language: 'es',
  },

  // ======================== ENGLISH (EN) ========================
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
    id: 'syntaxfm',
    title: 'Syntax — Tasty Web Dev Treats',
    description: 'Full-stack web development podcast with Wes Bos & Scott Tolinski.',
    feedUrl: 'https://feed.syntax.fm/',
    siteUrl: 'https://syntax.fm',
    topic: 'podcasts',
    language: 'en',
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
  {
    id: 'indiewire',
    title: 'IndieWire',
    description: 'Film, television, awards, and entertainment industry news.',
    feedUrl: 'https://www.indiewire.com/feed/',
    siteUrl: 'https://www.indiewire.com',
    topic: 'cinema',
    language: 'en',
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
  {
    id: 'espn',
    title: 'ESPN Top Headlines',
    description: 'Global sports scores, highlights, and breaking news.',
    feedUrl: 'https://www.espn.com/espn/rss/news',
    siteUrl: 'https://www.espn.com',
    topic: 'sports',
    language: 'en',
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
  {
    id: 'seriouseats',
    title: 'Serious Eats',
    description: 'Tested recipes, food science, and cooking techniques.',
    feedUrl: 'https://feeds.feedburner.com/seriouseatsfeaturesvideos',
    siteUrl: 'https://www.seriouseats.com',
    topic: 'food',
    language: 'en',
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

  // ======================== DEUTSCH (DE) ========================
  {
    id: 'heise',
    title: 'heise online',
    description: 'IT-Nachrichten, Tests, Hintergründe und Technik-News.',
    feedUrl: 'https://www.heise.de/rss/heise-atom.xml',
    siteUrl: 'https://www.heise.de',
    topic: 'technology',
    language: 'de',
  },
  {
    id: 'golem',
    title: 'Golem.de',
    description: 'IT-News für Profis: Software, Hardware, Netzpolitik und Wissenschaft.',
    feedUrl: 'https://rss.golem.de/rss.php?feed=ATOM1.0',
    siteUrl: 'https://www.golem.de',
    topic: 'dev',
    language: 'de',
  },
  {
    id: 'netzpolitik',
    title: 'netzpolitik.org',
    description: 'Plattform für digitale Freiheitsrechte, Datenschutz und Netzpolitik.',
    feedUrl: 'https://netzpolitik.org/feed/',
    siteUrl: 'https://netzpolitik.org',
    topic: 'technology',
    language: 'de',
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
    id: 'spiegel',
    title: 'DER SPIEGEL',
    description: 'Nachrichten, Analysen, Kommentare und Hintergründe.',
    feedUrl: 'https://www.spiegel.de/schlagzeilen/index.rss',
    siteUrl: 'https://www.spiegel.de',
    topic: 'news',
    language: 'de',
  },
  {
    id: 'spektrum',
    title: 'Spektrum der Wissenschaft',
    description: 'Aktuelle Berichte aus Forschung, Physik, Medizin und Astronomie.',
    feedUrl: 'https://www.spektrum.de/alias/rss/spektrum-de-rss-feed/996406',
    siteUrl: 'https://www.spektrum.de',
    topic: 'science',
    language: 'de',
  },
  {
    id: 'pcgames-de',
    title: 'PC Games',
    description: 'PC-Spiele, Tests, Previews, Videos und Hardware-News.',
    feedUrl: 'https://www.pcgames.de/feed.cfm?menu_alias=home',
    siteUrl: 'https://www.pcgames.de',
    topic: 'gaming',
    language: 'de',
  },

  // ======================== ITALIANO (IT) ========================
  {
    id: 'repubblica-it',
    title: 'la Repubblica',
    description: 'Notizie, politica, cronaca, esteri e cultura dall’Italia.',
    feedUrl: 'https://www.repubblica.it/rss/homepage/rss2.0.xml',
    siteUrl: 'https://www.repubblica.it',
    topic: 'news',
    language: 'it',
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
  {
    id: 'puntoinformatico',
    title: 'Punto Informatico',
    description: 'Quotidiano di tecnologia, sicurezza, software e digitale.',
    feedUrl: 'https://www.punto-informatico.it/feed/',
    siteUrl: 'https://www.punto-informatico.it',
    topic: 'technology',
    language: 'it',
  },
  {
    id: 'hwupgrade',
    title: 'Hardware Upgrade',
    description: 'Notizie, recensioni hardware, smartphone e informatica.',
    feedUrl: 'https://www.hwupgrade.it/rss_news.xml',
    siteUrl: 'https://www.hwupgrade.it',
    topic: 'technology',
    language: 'it',
  },
  {
    id: 'wired-it',
    title: 'WIRED Italia',
    description: 'Tecnologia, scienza, cultura digitale e innovazione.',
    feedUrl: 'https://www.wired.it/feed/rss',
    siteUrl: 'https://www.wired.it',
    topic: 'science',
    language: 'it',
  },
  {
    id: 'tomshw-it',
    title: 'Tom’s Hardware Italia',
    description: 'Hardware, gaming, guide all’acquisto e tecnologia.',
    feedUrl: 'https://www.tomshw.it/feed/',
    siteUrl: 'https://www.tomshw.it',
    topic: 'gaming',
    language: 'it',
  },

  // ======================== 中文 (ZH) ========================
  {
    id: 'sspai',
    title: '少数派 sspai',
    description: '高效工作、品质生活与数字工具评测社区。',
    feedUrl: 'https://sspai.com/feed',
    siteUrl: 'https://sspai.com',
    topic: 'technology',
    language: 'zh',
  },
  {
    id: 'ifanr',
    title: '爱范儿 ifanr',
    description: '聚焦新消费与前沿科技产品的深度报道。',
    feedUrl: 'https://www.ifanr.com/feed',
    siteUrl: 'https://www.ifanr.com',
    topic: 'technology',
    language: 'zh',
  },
  {
    id: 'ruanyifeng',
    title: '阮一峰的网络日志',
    description: '科技爱好者周刊、软件开发与互联网技术随笔。',
    feedUrl: 'https://www.ruanyifeng.com/blog/atom.xml',
    siteUrl: 'https://www.ruanyifeng.com/blog/',
    topic: 'dev',
    language: 'zh',
  },
  {
    id: 'solidot',
    title: 'Solidot',
    description: '奇客的资讯，重要的东西：开源、科学与技术新闻。',
    feedUrl: 'https://www.solidot.org/index.rss',
    siteUrl: 'https://www.solidot.org',
    topic: 'dev',
    language: 'zh',
  },
  {
    id: '36kr',
    title: '36氪',
    description: '商业新闻、创投动态与科技创新资讯。',
    feedUrl: 'https://36kr.com/feed',
    siteUrl: 'https://36kr.com',
    topic: 'finance',
    language: 'zh',
  },
  {
    id: 'gcores',
    title: '机核 GCORES',
    description: '电子游戏、播客与二次元文化深度内容。',
    feedUrl: 'https://www.gcores.com/rss',
    siteUrl: 'https://www.gcores.com',
    topic: 'gaming',
    language: 'zh',
  },
];

const TOPIC_KEYWORDS = {
  all: { es: 'tecnología actualidad', en: 'technology news', de: 'nachrichten technik', it: 'tecnologia notizie', zh: '科技 新闻' },
  technology: { es: 'tecnología', en: 'technology', de: 'technologie', it: 'tecnologia', zh: '科技' },
  dev: { es: 'programación desarrollo', en: 'software engineering', de: 'programmierung', it: 'sviluppo software', zh: '编程 开发' },
  science: { es: 'ciencia divulgación', en: 'science', de: 'wissenschaft', it: 'scienza', zh: '科学' },
  news: { es: 'noticias actualidad', en: 'world news', de: 'nachrichten', it: 'notizie italia', zh: '新闻' },
  podcasts: { es: 'podcast español', en: 'podcast', de: 'podcast deutsch', it: 'podcast italiano', zh: '播客' },
  gaming: { es: 'videojuegos', en: 'gaming', de: 'gaming spiele', it: 'videogiochi', zh: '游戏' },
  cinema: { es: 'cine series', en: 'movies film', de: 'kino film', it: 'cinema serie', zh: '电影' },
  music: { es: 'música', en: 'music', de: 'musik', it: 'musica', zh: '音乐' },
  sports: { es: 'deportes', en: 'sports', de: 'sport', it: 'sport', zh: '体育' },
  design: { es: 'diseño ux', en: 'design ui', de: 'design', it: 'design', zh: '设计' },
  food: { es: 'recetas cocina', en: 'cooking food', de: 'kochen rezepte', it: 'cucina ricette', zh: '美食' },
  finance: { es: 'economía finanzas', en: 'finance markets', de: 'wirtschaft finanzen', it: 'economia finanza', zh: '财经' },
};

const LIVE_CACHE = new Map();
const REACHABILITY_CACHE = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000;
const REACHABILITY_TTL_MS = 60 * 60 * 1000;
const STALE_FEED_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export function markFeedUnreachable(url) {
  if (!url) return;
  REACHABILITY_CACHE.set(url, { ok: false, ts: Date.now() });
}

async function checkFeedReachable(url) {
  const cached = REACHABILITY_CACHE.get(url);
  if (cached && Date.now() - cached.ts < REACHABILITY_TTL_MS) {
    return cached.ok;
  }
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { 'User-Agent': 'Rissly/1.3 (+https://github.com/RafaOsuna/Rissly)' },
      signal: AbortSignal.timeout(2200),
    });
    try {
      res.body?.cancel();
    } catch {
      // ignore
    }
    const ok = res.ok;
    REACHABILITY_CACHE.set(url, { ok, ts: Date.now() });
    return ok;
  } catch {
    REACHABILITY_CACHE.set(url, { ok: false, ts: Date.now() });
    return false;
  }
}

export async function filterReachableFeeds(items) {
  const checked = await Promise.all(
    items.map(async (item) => {
      if (item.source === 'discovered') return item;
      const ok = await checkFeedReachable(item.feedUrl);
      return ok ? item : null;
    })
  );
  return checked.filter(Boolean);
}

export function faviconFromSite(siteUrl) {
  try {
    const u = new URL(siteUrl);
    return `${u.origin}/favicon.ico`;
  } catch {
    return null;
  }
}

export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function fetchLiveDiscoverFeeds({ q = '', topic = 'all', lang = 'all' } = {}) {
  const cleanQ = String(q || '').trim();
  const cleanTopic = String(topic || 'all').trim().toLowerCase();
  const cleanLang = String(lang || 'all').trim().toLowerCase();

  let searchTerm = cleanQ;
  if (!searchTerm) {
    const map = TOPIC_KEYWORDS[cleanTopic] || TOPIC_KEYWORDS.all;
    searchTerm = map[cleanLang] || map.en;
  }

  const cacheKey = `${searchTerm}|${cleanTopic}|${cleanLang}`;
  const cached = LIVE_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.items;
  }

  const params = new URLSearchParams({
    query: searchTerm,
    count: '16',
  });
  if (cleanLang && cleanLang !== 'all') {
    params.set('locale', cleanLang);
  }

  try {
    const resp = await fetch(`https://cloud.feedly.com/v3/search/feeds?${params.toString()}`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!resp.ok) return [];
    const data = await resp.json();
    const now = Date.now();
    const mapped = [];

    for (const entry of data.results || []) {
      if (entry.valid === false) continue;
      if (entry.lastUpdated && now - Number(entry.lastUpdated) > STALE_FEED_MAX_AGE_MS) continue;
      const rawFeedId = String(entry.feedId || entry.id || '');
      const feedUrl = rawFeedId.startsWith('feed/') ? rawFeedId.slice(5) : rawFeedId;
      if (!feedUrl.startsWith('http')) continue;

      const entryLang = String(entry.language || '').toLowerCase().slice(0, 2);
      if (cleanLang !== 'all' && entryLang && entryLang !== cleanLang) continue;

      mapped.push({
        id: `live-${feedUrl}`,
        title: entry.title || feedUrl,
        description: entry.description || entry.website || '',
        feedUrl,
        siteUrl: entry.website || feedUrl,
        faviconUrl: entry.iconUrl || entry.visualUrl || faviconFromSite(entry.website || feedUrl),
        topic: cleanTopic !== 'all' ? cleanTopic : (entry.topics?.[0] || 'technology'),
        language: entryLang || (cleanLang !== 'all' ? cleanLang : 'en'),
        velocity: typeof entry.velocity === 'number' ? Math.round(entry.velocity * 10) / 10 : null,
        subscribers: typeof entry.subscribers === 'number' ? entry.subscribers : null,
        source: 'live',
      });
    }

    LIVE_CACHE.set(cacheKey, { ts: now, items: mapped });
    return mapped;
  } catch {
    return [];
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
