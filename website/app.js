const translations = {
  es: {
    'nav.features': 'Funciones',
    'nav.themes': 'Temas',
    'nav.gallery': 'Interfaz',
    'nav.mobile': 'Móvil y Atajos',
    'nav.deploy': 'Despliegue',
    'nav.getStarted': 'Instalar',

    'hero.badge': 'v0.20.0 · Código abierto AGPL-3.0 · Autoalojado',
    'hero.title': 'Tu lectura RSS, <span class="gradient-text">rápida, privada</span> y a tu manera.',
    'hero.subtitle': 'Rissly es un lector de feeds RSS y Atom moderno y autoalojado. Disfruta de extracción de texto completo, 5 temas visuales, reglas de automatización, multiusuario con Google OAuth y sincronización con apps móviles en un solo contenedor Docker.',
    'hero.ctaPrimary': 'Desplegar con Docker',
    'hero.ctaSecondary': 'Ver capturas y temas',
    'hero.pill1': 'Texto completo automático',
    'hero.pill2': '5 temas · 8 colores de acento',
    'hero.pill3': 'Sync móvil (/api/greader.php)',
    'hero.pill4': 'SQLite sin configuración',
    'hero.darkPreview': 'Modo Oscuro',
    'hero.lightPreview': 'Modo Claro',

    'stats.themes': 'Temas de interfaz y lectura',
    'stats.views': 'Modos de vista de artículos',
    'stats.langs': 'Idiomas (ES, EN, DE, IT, 中文)',
    'stats.deps': 'Bases de datos externas requeridas',

    'features.eyebrow': 'POTENCIA SIN COMPLICACIONES',
    'features.title': 'Todo lo que necesitas para dominar tus fuentes',
    'features.desc': 'Inspirado en Google Reader e Inoreader, diseñado desde cero para ser veloz, limpio y 100% tuyo.',
    'features.f1.title': 'Autodetección RSS & Atom + OPML 2.0',
    'features.f1.desc': 'Pega la URL de cualquier web o blog y Rissly detecta automáticamente su feed RSS o Atom. Importa y exporta todas tus suscripciones y carpetas en segundos con OPML 2.0.',
    'features.f1.tag': 'Refresco programado',
    'features.f2.title': 'Extracción de texto completo',
    'features.f2.desc': '¿Un feed solo incluye un breve resumen? Con un clic Rissly extrae el artículo completo y limpio mediante @mozilla/readability directamente en el panel de lectura.',
    'features.f3.title': 'Reglas de automatización',
    'features.f3.desc': 'Crea reglas inteligentes por palabras clave, autor o feed para destacar, etiquetar, marcar como leído o guardar para leer más tarde automáticamente.',
    'features.f4.title': 'Vistas inteligentes y filtros',
    'features.f4.desc': 'Todos, Sin leer, Destacados, Leer después y Leídos recientemente. Cambia entre 4 vistas (Lista, Revista, Tarjetas, Expandida) y usa el filtro rápido «Solo sin leer».',
    'features.f5.title': 'Multiusuario, Google OAuth 2.0 y Control de Acceso',
    'features.f5.desc': 'Cada cuenta mantiene sus propios estados de lectura, favoritos y «leer después» totalmente aislados. Incluye autenticación local segura (scrypt + sesiones HTTP-only), inicio de sesión con Google y 3 políticas de registro para administradores: Abierto, Con aprobación o Cerrado.',
    'features.f5.tag1': 'Panel Admin',
    'features.f5.tag2': 'Estados aislados',
    'features.f6.title': 'SQLite integrado sin configuración',
    'features.f6.desc': 'Usa el módulo nativo node:sqlite de Node.js 22.5+. Sin compiladores C++, sin Postgres ni Redis: un único archivo de base de datos fácil de respaldar.',
    'features.f7.title': 'Menú de compartir personalizable',
    'features.f7.desc': 'Activa o desactiva individualmente: Copiar enlace, Título y enlace, Compartir del sistema, Email, WhatsApp, Telegram, X, LinkedIn, Reddit y Bluesky.',

    'themes.eyebrow': 'DISEÑO Y PERSONALIZACIÓN',
    'themes.title': '5 temas de interfaz y tipografía editorial',
    'themes.desc': 'Adapta Rissly a tu estilo con modos claro/oscuro, 8 colores de acento, columnas redimensionables, autoguardado instantáneo y 5 temas de lectura.',
    'themes.bentoDesc': 'Tarjetas flotantes con desenfoque sutil, bordes suaves y una jerarquía visual luminosa y contemporánea.',
    'themes.editorialDesc': 'Estética editorial minimalista centrada en la tipografía, el espacio en blanco y la lectura sin distracciones.',
    'themes.magazineDesc': 'Diseño visual tipo revista moderna con protagonismo para imágenes, titulares y resúmenes.',
    'themes.swissDesc': 'Alta densidad de información, cuadrícula precisa de estilo suizo y máxima eficiencia para usuarios avanzados.',
    'themes.classicDesc': 'El equilibrio clásico de tres columnas en modo oscuro profundo con acentos naranja de alto contraste.',
    'themes.spec1.title': '5 Familias Tipográficas',
    'themes.spec2.title': '5 Temas de Lectura',
    'themes.spec3.title': 'Espacio de trabajo flexible',
    'themes.spec3.desc': 'Columnas redimensionables, barra lateral reordenable, ocultar carpetas vacías y autoguardado instantáneo.',

    'gallery.eyebrow': 'RECORRIDO VISUAL',
    'gallery.title': 'Cada pantalla pensada al detalle',
    'gallery.desc': 'Explora las pantallas reales de Rissly: gestión segura de suscripciones, ajustes con autoguardado y acceso multiusuario.',
    'gallery.g1.title': 'Gestor dedicado de suscripciones',
    'gallery.g1.desc': 'Modal independiente de Ajustes con pestañas para Feeds (buscar, estado, renombrar, mover carpeta, refrescar), Carpetas y Importar/Exportar OPML 2.0, protegiendo la barra lateral de borrados accidentales.',
    'gallery.g2.title': 'Ajustes con autoguardado instantáneo',
    'gallery.g2.desc': 'Configura intervalos de refresco, interfaz, lectura, reglas de automatización, usuarios, contraseñas de app móvil y menú de compartir. Todo se guarda al instante sin botón de «Guardar».',
    'gallery.g3.title': 'Acceso moderno y registro controlado',
    'gallery.g3.desc': 'Inicia sesión con usuario/contraseña o Google OAuth 2.0. El primer usuario obtiene rol de administrador y puede aprobar solicitudes de acceso o gestionar cuentas directamente.',

    'mobile.title': 'Sincronización con apps móviles',
    'mobile.desc': 'Conecta tus clientes RSS favoritos en iOS y Android usando el endpoint estándar integrado en Rissly:',
    'mobile.step1': 'Elige tipo de servidor <strong>FreshRSS</strong> o <strong>Google Reader</strong> en tu app.',
    'mobile.step2': 'Introduce tu usuario (o email) y contraseña, o crea una <strong>Contraseña de App Móvil</strong> en Ajustes → Usuarios si usas Google OAuth.',
    'mobile.step3': 'Compatible con <strong>Reeder</strong>, <strong>NetNewsWire</strong>, <strong>Agr Reader</strong>, <strong>FeedMe</strong> y <strong>ReadYou</strong>.',

    'shortcuts.badge': 'Productividad',
    'shortcuts.title': 'Atajos de teclado',
    'shortcuts.desc': 'Navega, lee, destaca y guarda artículos sin soltar el teclado:',
    'shortcuts.jk': 'Artículo siguiente / anterior',
    'shortcuts.m': 'Alternar Leído / Sin leer',
    'shortcuts.s': 'Alternar Destacado',
    'shortcuts.b': 'Guardar en Leer después',
    'shortcuts.ov': 'Abrir artículo original',
    'shortcuts.r': 'Refrescar todos los feeds',
    'shortcuts.slash': 'Enfocar búsqueda instantánea',
    'shortcuts.q': 'Abrir lista de atajos',

    'deploy.eyebrow': 'AUTOALOJAMIENTO EN MINUTOS',
    'deploy.title': 'Despliega Rissly en tu servidor o VPS',
    'deploy.desc': 'Imágenes multi-arquitectura (linux/amd64 y linux/arm64) listas en GitHub Container Registry, o ejecución nativa con Node.js 22.5+ / 24 LTS.',
    'deploy.envTab': 'Variables de entorno',
    'deploy.thVar': 'Variable',
    'deploy.thDef': 'Por defecto',
    'deploy.thDesc': 'Descripción',
    'deploy.envPort': 'Puerto HTTP del servidor',
    'deploy.envHost': 'Interfaz de red a escuchar',
    'deploy.envDb': 'Ruta al archivo SQLite',
    'deploy.envGid': 'ID de cliente Google OAuth 2.0',
    'deploy.envGsec': 'Secreto de cliente Google OAuth 2.0',
    'deploy.envGuri': 'URL de callback OAuth personalizada',

    'faq.title': 'Preguntas frecuentes',
    'faq.q1': '¿Necesito configurar una base de datos externa como PostgreSQL o Redis?',
    'faq.a1': 'No. Rissly utiliza el módulo nativo node:sqlite incluido en Node.js 22.5+, sin dependencias externas ni compiladores C++. Todo se almacena en un único archivo SQLite persistente.',
    'faq.q2': '¿Puedo compartir mi instancia de Rissly con familia o equipo?',
    'faq.a2': 'Sí. Cada usuario tiene sus propios artículos leídos, destacados y «leer después» totalmente aislados. Como administrador puedes elegir entre registro Abierto, Con aprobación (con solicitudes pendientes) o Cerrado.',
    'faq.q3': '¿Cómo sincronizo Rissly con mi móvil?',
    'faq.a3': 'Rissly expone la API estándar /api/greader.php compatible con apps como Reeder, NetNewsWire, Agr Reader, FeedMe y ReadYou. Si inicias sesión con Google, puedes generar una Contraseña de App Móvil desde Ajustes → Usuarios.',
    'faq.q4': '¿Qué licencia utiliza Rissly?',
    'faq.a4': 'Rissly es software libre bajo licencia GNU Affero General Public License v3.0 (AGPL-3.0). Puedes usarlo, autoalojarlo, modificarlo y redistribuirlo libremente manteniendo los avisos de copyright y la misma licencia.',

    'footer.tagline': 'Lector RSS y Atom moderno, rápido y autoalojado.',
    'footer.product': 'Producto',
    'footer.resources': 'Recursos',

    'common.copy': 'Copiar',
    'common.copied': '¡Copiado!',
    'common.clickZoom': 'Haz clic para ampliar'
  },
  en: {
    'nav.features': 'Features',
    'nav.themes': 'Themes',
    'nav.gallery': 'Interface',
    'nav.mobile': 'Mobile & Shortcuts',
    'nav.deploy': 'Deploy',
    'nav.getStarted': 'Get Started',

    'hero.badge': 'v0.20.0 · Open Source AGPL-3.0 · Self-Hosted',
    'hero.title': 'Your RSS reading, <span class="gradient-text">fast, private</span> and truly yours.',
    'hero.subtitle': 'Rissly is a modern, self-hosted RSS and Atom feed reader featuring full-text article extraction, 5 UI themes, automation rules, multi-user support with Google OAuth, and mobile app sync in a single Docker container.',
    'hero.ctaPrimary': 'Deploy with Docker',
    'hero.ctaSecondary': 'Explore themes & UI',
    'hero.pill1': 'Automatic Full-Text Extraction',
    'hero.pill2': '5 Themes · 8 Accent Colors',
    'hero.pill3': 'Mobile Sync (/api/greader.php)',
    'hero.pill4': 'Zero-Config SQLite',
    'hero.darkPreview': 'Dark Mode',
    'hero.lightPreview': 'Light Mode',

    'stats.themes': 'UI & reading themes',
    'stats.views': 'Article view modes',
    'stats.langs': 'Languages (EN, ES, DE, IT, 中文)',
    'stats.deps': 'External databases required',

    'features.eyebrow': 'POWERFUL YET EFFORTLESS',
    'features.title': 'Everything you need to master your feeds',
    'features.desc': 'Inspired by Google Reader and Inoreader, crafted from the ground up to be fast, clean, and 100% under your control.',
    'features.f1.title': 'RSS & Atom Auto-Discovery + OPML 2.0',
    'features.f1.desc': 'Paste any website URL and Rissly automatically detects its RSS or Atom feed. Import and export all your subscriptions and folders in seconds via OPML 2.0.',
    'features.f1.tag': 'Scheduled Refresh',
    'features.f2.title': 'Full-Text Article Extraction',
    'features.f2.desc': 'Feed only provides a short teaser? With one click, Rissly extracts the clean full article using @mozilla/readability right inside the reading pane.',
    'features.f3.title': 'Automation Rules',
    'features.f3.desc': 'Create smart rules by keywords, author, or feed to automatically star, tag, mark as read, or save articles to Read Later.',
    'features.f4.title': 'Smart Views & 4 Reading Modes',
    'features.f4.desc': 'All Articles, Unread, Starred, Read Later, and Recently Read. Switch between List, Magazine, Cards, and Expanded views with a quick Unread-only filter.',
    'features.f5.title': 'Multi-User, Google OAuth 2.0 & Access Control',
    'features.f5.desc': 'Every account keeps its own isolated read, starred, and read-later states. Includes secure local auth (scrypt + HTTP-only sessions), Google sign-in, and 3 admin registration policies: Open, Approval required, or Closed.',
    'features.f5.tag1': 'Admin Controls',
    'features.f5.tag2': 'Isolated States',
    'features.f6.title': 'Zero-Config Built-in SQLite',
    'features.f6.desc': 'Powered by Node.js 22.5+ built-in node:sqlite. No C++ compiler, no Postgres, no Redis—just a single portable database file.',
    'features.f7.title': 'Customizable Share Menu',
    'features.f7.desc': 'Individually toggle Copy link, Copy title & link, System share, Email, WhatsApp, Telegram, X, LinkedIn, Reddit, and Bluesky.',

    'themes.eyebrow': 'DESIGN & CUSTOMIZATION',
    'themes.title': '5 UI themes & editorial typography',
    'themes.desc': 'Tailor Rissly to your taste with Light/Dark modes, 8 accent colors, resizable columns, instant auto-save, and 5 reading themes.',
    'themes.bentoDesc': 'Floating cards with subtle glass blur, soft borders, and a bright contemporary visual hierarchy.',
    'themes.editorialDesc': 'Minimalist editorial aesthetic focused on typography, generous whitespace, and distraction-free reading.',
    'themes.magazineDesc': 'Modern visual magazine layout spotlighting article imagery, bold headlines, and rich previews.',
    'themes.swissDesc': 'High information density, crisp Swiss-style grid precision, and maximum efficiency for power readers.',
    'themes.classicDesc': 'The classic three-pane balance in deep dark mode with high-contrast warm orange accents.',
    'themes.spec1.title': '5 Font Families',
    'themes.spec2.title': '5 Reading Themes',
    'themes.spec3.title': 'Flexible Workspace',
    'themes.spec3.desc': 'Resizable columns, reorderable sidebar sections, hide empty folders, and instant auto-save on every change.',

    'gallery.eyebrow': 'VISUAL PRODUCT TOUR',
    'gallery.title': 'Every screen crafted with care',
    'gallery.desc': 'Explore real Rissly screens: safe subscription management, instant-save settings, and multi-user onboarding.',
    'gallery.g1.title': 'Dedicated Subscription Manager',
    'gallery.g1.desc': 'Separate modal outside Settings with tabs for Feeds (search, status, rename, move folder, refresh), Folders, and OPML 2.0 Import/Export—keeping your sidebar safe from accidental deletions.',
    'gallery.g2.title': 'Settings with Instant Auto-Save',
    'gallery.g2.desc': 'Configure refresh intervals, interface, reading typography, automation rules, users, mobile app passwords, and share targets. Every change saves automatically.',
    'gallery.g3.title': 'Modern Auth & Controlled Onboarding',
    'gallery.g3.desc': 'Sign in with username/password or Google OAuth 2.0. The first user automatically becomes Administrator with live user and pending request approval controls.',

    'mobile.title': 'Mobile App Sync',
    'mobile.desc': 'Connect your favorite iOS and Android RSS clients using Rissly’s built-in standard sync endpoint:',
    'mobile.step1': 'Select <strong>FreshRSS</strong> or <strong>Google Reader</strong> server type in your mobile app.',
    'mobile.step2': 'Enter your username (or email) and password, or set a dedicated <strong>Mobile Sync App Password</strong> in Settings → Users if using Google OAuth.',
    'mobile.step3': 'Compatible with <strong>Reeder</strong>, <strong>NetNewsWire</strong>, <strong>Agr Reader</strong>, <strong>FeedMe</strong>, and <strong>ReadYou</strong>.',

    'shortcuts.badge': 'Productivity',
    'shortcuts.title': 'Keyboard Shortcuts',
    'shortcuts.desc': 'Navigate, read, star, and save articles without leaving your keyboard:',
    'shortcuts.jk': 'Next / Previous article',
    'shortcuts.m': 'Toggle Read / Unread',
    'shortcuts.s': 'Toggle Starred',
    'shortcuts.b': 'Toggle Read Later',
    'shortcuts.ov': 'Open original article',
    'shortcuts.r': 'Refresh all feeds',
    'shortcuts.slash': 'Focus instant search',
    'shortcuts.q': 'Open Shortcuts in Settings',

    'deploy.eyebrow': 'SELF-HOST IN MINUTES',
    'deploy.title': 'Deploy Rissly on your server or VPS',
    'deploy.desc': 'Multi-architecture images (linux/amd64 and linux/arm64) ready on GitHub Container Registry, or run natively on Node.js 22.5+ / 24 LTS.',
    'deploy.envTab': 'Environment Variables',
    'deploy.thVar': 'Variable',
    'deploy.thDef': 'Default',
    'deploy.thDesc': 'Description',
    'deploy.envPort': 'HTTP server port',
    'deploy.envHost': 'Network interface to bind',
    'deploy.envDb': 'Path to SQLite database file',
    'deploy.envGid': 'Google OAuth 2.0 Client ID',
    'deploy.envGsec': 'Google OAuth 2.0 Client Secret',
    'deploy.envGuri': 'Custom OAuth callback URL override',

    'faq.title': 'Frequently Asked Questions',
    'faq.q1': 'Do I need an external database like PostgreSQL or Redis?',
    'faq.a1': 'No. Rissly uses Node.js 22.5+ built-in node:sqlite with zero external database dependencies or C++ build tools. Everything lives in a single persistent SQLite file.',
    'faq.q2': 'Can I share my Rissly instance with family or a team?',
    'faq.a2': 'Yes. Every user has completely isolated read, starred, and read-later states. As an admin, you can choose Open registration, Approval required, or Closed.',
    'faq.q3': 'How do I sync Rissly with my phone?',
    'faq.a3': 'Rissly exposes the standard /api/greader.php API compatible with Reeder, NetNewsWire, Agr Reader, FeedMe, and ReadYou. If you sign in with Google, you can set a dedicated App Password in Settings → Users.',
    'faq.q4': 'What license does Rissly use?',
    'faq.a4': 'Rissly is free software licensed under the GNU Affero General Public License v3.0 (AGPL-3.0). You are free to use, self-host, modify, and redistribute it under AGPL-3.0.',

    'footer.tagline': 'Modern, fast, self-hosted RSS & Atom feed reader.',
    'footer.product': 'Product',
    'footer.resources': 'Resources',

    'common.copy': 'Copy',
    'common.copied': 'Copied!',
    'common.clickZoom': 'Click to enlarge'
  }
};

const themeMetaMap = {
  bento: { title: 'Floating Bento & Glass', descKey: 'themes.bentoDesc' },
  editorial: { title: 'Editorial Minimal', descKey: 'themes.editorialDesc' },
  magazine: { title: 'Modern Magazine', descKey: 'themes.magazineDesc' },
  swiss: { title: 'Compact Pro / Swiss', descKey: 'themes.swissDesc' },
  classic: { title: 'Classic Dark', descKey: 'themes.classicDesc' }
};

let currentLang = 'es';
let currentThemeKey = 'bento';

function applyLanguage(lang) {
  currentLang = translations[lang] ? lang : 'es';
  document.documentElement.lang = currentLang;
  localStorage.setItem('rissly_web_lang', currentLang);

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });

  const dict = translations[currentLang];

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      if (el.tagName === 'LI') {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  updateThemeMeta(currentThemeKey);
}

function updateThemeMeta(key) {
  currentThemeKey = key;
  const meta = themeMetaMap[key];
  if (!meta) return;
  const titleEl = document.getElementById('themeTitle');
  const descEl = document.getElementById('themeDesc');
  if (titleEl) titleEl.textContent = meta.title;
  if (descEl) descEl.textContent = translations[currentLang][meta.descKey] || '';
}

// Color Mode (Dark / Light)
function initColorMode() {
  const saved = localStorage.getItem('rissly_web_theme') || 'dark';
  document.documentElement.classList.toggle('light', saved === 'light');
  document.documentElement.classList.toggle('dark', saved !== 'light');

  const toggle = document.getElementById('themeToggle');
  toggle?.addEventListener('click', () => {
    const isLight = document.documentElement.classList.toggle('light');
    document.documentElement.classList.toggle('dark', !isLight);
    localStorage.setItem('rissly_web_theme', isLight ? 'light' : 'dark');
  });
}

// Language Switcher
function initLanguage() {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = urlLang || localStorage.getItem('rissly_web_lang');
  const browserLang = navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'es';
  applyLanguage(saved || browserLang);

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });
}

// Hero Preview Switch
function initHeroPreview() {
  const img = document.getElementById('heroPreviewImg');
  document.querySelectorAll('.mode-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (img && btn.dataset.heroImg) {
        img.src = btn.dataset.heroImg;
      }
    });
  });
}

// Theme Tabs
function initThemeTabs() {
  const img = document.getElementById('themePreviewImg');
  document.querySelectorAll('.theme-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.theme-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      if (img && tab.dataset.themeImg) {
        img.src = tab.dataset.themeImg;
      }
      updateThemeMeta(tab.dataset.themeKey);
    });
  });
}

// Deploy Tabs
function initDeployTabs() {
  document.querySelectorAll('.deploy-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.deploy-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.deploy-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`deploy-${tab.dataset.deploy}`)?.classList.add('active');
    });
  });
}

// Copy Buttons
function initCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      let text = btn.dataset.copy || '';
      if (!text && btn.dataset.copyTarget) {
        text = document.getElementById(btn.dataset.copyTarget)?.textContent || '';
      }
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = translations[currentLang]['common.copied'];
        setTimeout(() => {
          btn.textContent = translations[currentLang]['common.copy'];
        }, 1800);
      } catch {
        // Fallback ignored if clipboard denied
      }
    });
  });
}

// Lightbox
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');

  document.querySelectorAll('.lightbox-trigger').forEach((img) => {
    img.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  const close = () => {
    lightbox?.classList.remove('open');
    lightbox?.setAttribute('aria-hidden', 'true');
  };

  closeBtn?.addEventListener('click', close);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
}

// Mobile Menu
function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  btn?.addEventListener('click', () => drawer?.classList.toggle('open'));
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => drawer.classList.remove('open'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initColorMode();
  initLanguage();
  initHeroPreview();
  initThemeTabs();
  initDeployTabs();
  initCopyButtons();
  initLightbox();
  initMobileMenu();
});
