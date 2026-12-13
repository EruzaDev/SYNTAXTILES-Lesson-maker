// SYNTAXTILES Customizable 3D Glossy Ceramic Tiles & Custom Icon Upload System
// Supports any custom hex color + vibrant swatches + built-in & teacher-uploaded top icons.

const CUSTOM_ICONS_KEY = 'syntaxtiles_custom_icons_v1';

export const TILE_COLORS = [
  { id: 'blue', name: 'Ocean Blue', hex: '#2563EB', image: 'assets/tiles/tile_blue.png' },
  { id: 'gold', name: 'Sunburst Gold', hex: '#EAB308', image: 'assets/tiles/tile_gold.png' },
  { id: 'purple', name: 'Royal Violet', hex: '#9333EA', image: 'assets/tiles/tile_purple.png' },
  { id: 'pink', name: 'Berry Rose', hex: '#DB2777', image: 'assets/tiles/tile_pink.png' },
  { id: 'emerald', name: 'Emerald Green', hex: '#15803D', image: 'assets/tiles/tile_emerald.png' },
  { id: 'teal', name: 'Lagoon Teal', hex: '#0D9488', image: 'assets/tiles/tile_teal.png' },
  { id: 'coral', name: 'Sunset Coral', hex: '#EA580C', image: 'assets/tiles/tile_gold.png', filter: 'hue-rotate(-22deg) saturate(1.25)' },
  { id: 'slate', name: 'Slate Steel', hex: '#334155', image: 'assets/tiles/tile_blue.png', filter: 'saturate(0.18) brightness(0.92)' }
];

// Backward-compatible alias
export const TILE_TEXTURES = TILE_COLORS;

export const TILE_ICONS = [
  { id: 'none', name: 'No Icon', type: 'none' },
  { id: 'star_gold', name: 'Gold Star', type: 'img', src: 'assets/icons/star_gold.png' },
  { id: 'crown', name: 'Crown', type: 'img', src: 'assets/icons/crown.png' },
  { id: 'book', name: 'Book', type: 'img', src: 'assets/icons/book.png' },
  { id: 'puzzle', name: 'Puzzle', type: 'img', src: 'assets/icons/puzzle.png' },
  { id: 'lightning', name: 'Lightning', type: 'img', src: 'assets/icons/lightning.png' },
  { id: 'shield', name: 'Shield', type: 'img', src: 'assets/icons/shield.png' },
  { id: 'trophy', name: 'Trophy', type: 'img', src: 'assets/icons/trophy.png' },
  { id: 'gold_medal', name: 'Gold Medal', type: 'img', src: 'assets/icons/gold_medal.png' },
  { id: 'silver_medal', name: 'Silver Medal', type: 'img', src: 'assets/icons/silver_medal.png' },
  { id: 'bronze_medal', name: 'Bronze Medal', type: 'img', src: 'assets/icons/bronze_medal.png' },
  { id: 'star_silver', name: 'Silver Star', type: 'img', src: 'assets/icons/star_silver.png' },
  {
    id: 'svg_sparkles',
    name: 'Sparkle',
    type: 'svg',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/></svg>'
  },
  {
    id: 'svg_bulb',
    name: 'Idea Bulb',
    type: 'svg',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>'
  },
  {
    id: 'svg_flag',
    name: 'Flag',
    type: 'svg',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>'
  },
  {
    id: 'svg_feather',
    name: 'Quill',
    type: 'svg',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>'
  }
];

export function resolveTileHex(colorOrId) {
  if (!colorOrId) return '#2563EB';
  const raw = String(colorOrId).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw;
  const preset = TILE_COLORS.find((c) => c.id === raw.toLowerCase());
  return preset ? preset.hex : '#2563EB';
}

export function darkenHex(hex, amount = 0.32) {
  const clean = resolveTileHex(hex).replace('#', '');
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function lightenHex(hex, amount = 0.25) {
  const clean = resolveTileHex(hex).replace('#', '');
  const r = Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) + (255 - parseInt(clean.slice(0, 2), 16)) * amount));
  const g = Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) + (255 - parseInt(clean.slice(2, 4), 16)) * amount));
  const b = Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) + (255 - parseInt(clean.slice(4, 6), 16)) * amount));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function getCustomIcons() {
  try {
    const raw = localStorage.getItem(CUSTOM_ICONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomIconDataUrl(name, dataUrl) {
  const list = getCustomIcons();
  const entry = {
    id: dataUrl, // storing dataUrl directly means icons travel cleanly inside saved lessons & JSON exports
    name: name.replace(/\.[^.]+$/, '').slice(0, 18) || 'Custom Icon',
    type: 'img',
    src: dataUrl
  };
  if (!list.some((item) => item.src === dataUrl)) {
    list.unshift(entry);
    localStorage.setItem(CUSTOM_ICONS_KEY, JSON.stringify(list.slice(0, 24)));
  }
  return entry;
}

/**
 * Reads an uploaded image file and compresses it onto a 96x96 transparent PNG data URL
 * so custom tile icons stay lightweight inside lessons and exports.
 */
export function processUploadedIconFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, SVG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.onload = () => {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const scale = Math.min(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const dataUrl = canvas.toDataURL('image/png');
        resolve(saveCustomIconDataUrl(file.name, dataUrl));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function getTileIcon(id) {
  if (!id || id === 'none') return TILE_ICONS[0];
  if (String(id).startsWith('data:image/')) {
    return { id, name: 'Custom Icon', type: 'img', src: id };
  }
  const builtIn = TILE_ICONS.find((i) => i.id === id);
  if (builtIn) return builtIn;
  const custom = getCustomIcons().find((i) => i.id === id || i.src === id);
  return custom || TILE_ICONS[0];
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToHueSat(hex) {
  const clean = resolveTileHex(hex).replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s };
}

function resolveTileSprite(texture) {
  const raw = String(texture || 'blue').trim().toLowerCase();
  const byId = TILE_COLORS.find((c) => c.id === raw || c.hex.toLowerCase() === raw);
  if (byId) {
    return { image: byId.image, filter: byId.filter || '' };
  }
  // Custom hex color: hue-rotate the authentic glossy blue 3D PNG tile (base hue ~220deg)
  const { h, s } = hexToHueSat(raw);
  const rot = Math.round(h - 220);
  const sat = s < 0.2 ? 0.2 : Math.min(1.4, Math.max(0.75, s * 1.15));
  return {
    image: 'assets/tiles/tile_blue.png',
    filter: `hue-rotate(${rot}deg) saturate(${sat.toFixed(2)})`
  };
}

/**
 * Renders the authentic glossy 3D PNG ceramic SYNTAXTILES tile tinted to the selected color,
 * with custom text and optional built-in or uploaded top icon badge.
 */
export function renderGameTileHTML({
  text = 'Tile',
  texture = '#2563EB',
  icon = 'none',
  size = 'md',
  draggable = false,
  dataAttrs = '',
  extraClass = ''
}) {
  const hex = resolveTileHex(texture);
  const bevel = darkenHex(hex, 0.34);
  const sprite = resolveTileSprite(texture);
  const ico = getTileIcon(icon);
  const hasIcon = ico && ico.type !== 'none';

  let iconHTML = '';
  if (hasIcon) {
    if (ico.type === 'img') {
      iconHTML = `<span class="game-tile-icon" title="${escapeHtml(ico.name)}"><img src="${ico.src}" alt="${escapeHtml(ico.name)}" /></span>`;
    } else if (ico.type === 'svg') {
      iconHTML = `<span class="game-tile-icon game-tile-icon--svg" style="color:${hex}" title="${escapeHtml(ico.name)}">${ico.svg}</span>`;
    }
  }

  return `
    <div class="game-tile game-tile--${size} ${hasIcon ? 'game-tile--has-icon' : ''} ${extraClass}"
         style="--tile-accent:${hex}; --tile-bevel:${bevel};"
         ${draggable ? 'draggable="true"' : ''}
         ${dataAttrs}>
      <img class="game-tile-bg" src="${sprite.image}" ${sprite.filter ? `style="filter:${sprite.filter} drop-shadow(0 6px 8px rgba(0,0,0,0.28));"` : ''} alt="" aria-hidden="true" />
      ${iconHTML}
      <span class="game-tile-label">${escapeHtml(text || 'Tile')}</span>
    </div>
  `;
}
