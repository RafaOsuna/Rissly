const BASE_ICON_URL = '/icon.svg';
let cachedBaseImagePromise = null;

function loadBaseIcon() {
  if (!cachedBaseImagePromise) {
    cachedBaseImagePromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        cachedBaseImagePromise = null;
        reject(err);
      };
      img.src = BASE_ICON_URL;
    });
  }
  return cachedBaseImagePromise;
}

function getFaviconLink() {
  let link = document.querySelector('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  return link;
}

export async function updateFaviconUnreadCount(unreadCount) {
  if (typeof document === 'undefined') return;
  const count = Math.max(0, Number(unreadCount) || 0);
  const link = getFaviconLink();

  if (count === 0) {
    if (link.getAttribute('href') !== BASE_ICON_URL) {
      link.type = 'image/svg+xml';
      link.href = BASE_ICON_URL;
    }
    return;
  }

  try {
    const img = await loadBaseIcon();
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, size, size);

    const label = count > 99 ? '99+' : String(count);
    const fontSize = label.length >= 3 ? 26 : label.length === 2 ? 33 : 42;
    ctx.font = `600 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    const textWidth = ctx.measureText(label).width;

    const badgeHeight = label.length >= 3 ? 32 : 38;
    const badgeWidth = Math.min(size, Math.max(28, Math.ceil(textWidth + 8)));
    const x = size - badgeWidth;
    const y = size - badgeHeight;
    const radius = 6;

    // Clean white cutout backing (no dark frame, matching Gmail's tab badge)
    ctx.beginPath();
    ctx.roundRect(x, y, badgeWidth, badgeHeight, radius);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Crisp dark digit without heavy bolding so 16px counters stay open
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + badgeWidth / 2, y + badgeHeight / 2 + 2);

    link.type = 'image/png';
    link.href = canvas.toDataURL('image/png');
  } catch {
    // Fallback to base icon if canvas/image fails
    link.type = 'image/svg+xml';
    link.href = BASE_ICON_URL;
  }
}
