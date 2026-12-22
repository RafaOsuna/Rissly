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
    const fontSize = label.length >= 3 ? 21 : label.length === 2 ? 24 : 26;
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    const textWidth = ctx.measureText(label).width;

    const badgeHeight = 32;
    const badgeWidth = Math.max(badgeHeight, Math.ceil(textWidth + 14));
    const x = size - badgeWidth;
    const y = size - badgeHeight;
    const radius = badgeHeight / 2;

    // White outer ring for contrast against both icon and tab background
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, badgeWidth + 4, badgeHeight + 4, radius + 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // High-contrast dark slate pill
    ctx.beginPath();
    ctx.roundRect(x, y, badgeWidth, badgeHeight, radius);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    // Unread count label
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + badgeWidth / 2, y + badgeHeight / 2 + 1);

    link.type = 'image/png';
    link.href = canvas.toDataURL('image/png');
  } catch {
    // Fallback to base icon if canvas/image fails
    link.type = 'image/svg+xml';
    link.href = BASE_ICON_URL;
  }
}
