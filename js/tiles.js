// SYNTAXTILES Reusable Glossy 3D Ceramic SVG Tile & Custom Icon System
// Pixel-faithful vector recreation of SYNTAXTILES's glossy ceramic tiles — infinitely sharp & recolorable!

const CUSTOM_ICONS_KEY = 'syntaxtiles_custom_icons_v1';

export const TILE_COLORS = [
  { id: 'blue', name: 'Ocean Blue', hex: '#2563EB' },
  { id: 'gold', name: 'Sunburst Gold', hex: '#EAB308' },
  { id: 'purple', name: 'Royal Violet', hex: '#9333EA' },
  { id: 'pink', name: 'Berry Rose', hex: '#DB2777' },
  { id: 'emerald', name: 'Emerald Green', hex: '#15803D' },
  { id: 'teal', name: 'Lagoon Teal', hex: '#0D9488' },
  { id: 'coral', name: 'Sunset Coral', hex: '#EA580C' },
  { id: 'slate', name: 'Slate Steel', hex: '#334155' }
];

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

let svgUidCounter = 0;

export function resolveTileHex(colorOrId) {
  if (!colorOrId) return '#2563EB';
  const raw = String(colorOrId).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw;
  const preset = TILE_COLORS.find((c) => c.id === raw.toLowerCase());
  return preset ? preset.hex : '#2563EB';
}

export function darkenHex(hex, amount = 0.34) {
  const clean = resolveTileHex(hex).replace('#', '');
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function lightenHex(hex, amount = 0.32) {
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
    id: dataUrl,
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

/**
 * Generates a pixel-faithful reusable SVG of SYNTAXTILES's plump 3D glossy ceramic tile:
 * - Rich colored 3D lower bevel skirt with glossy specular band
 * - Colored outer bezel framing a warm ivory pillow cushion
 * - Top-left curved glossy highlight crescent matching Assets/tiles/Glossy Colorful Game Tile Set.png
 */
export function buildGlossyTileSVG(colorOrHex) {
  const uid = `stx_${++svgUidCounter}`;
  const base = resolveTileHex(colorOrHex);
  const dark = darkenHex(base, 0.36);
  const deep = darkenHex(base, 0.50);
  const light = lightenHex(base, 0.36);
  const bright = lightenHex(base, 0.58);

  return `
    <svg class="game-tile-bg" viewBox="0 0 220 224" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}_skirt" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${dark}" />
          <stop offset="16%" stop-color="${light}" />
          <stop offset="35%" stop-color="${base}" />
          <stop offset="82%" stop-color="${dark}" />
          <stop offset="100%" stop-color="${deep}" />
        </linearGradient>
        <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${bright}" />
          <stop offset="35%" stop-color="${base}" />
          <stop offset="100%" stop-color="${dark}" />
        </linearGradient>
        <linearGradient id="${uid}_ivory" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFDF8" />
          <stop offset="55%" stop-color="#FBF3E4" />
          <stop offset="88%" stop-color="#F2E4CC" />
          <stop offset="100%" stop-color="#DFCEB0" />
        </linearGradient>
        <linearGradient id="${uid}_gloss" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92" />
          <stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
      </defs>
      <!-- 3D Lower Colored Bevel Skirt -->
      <rect x="6" y="34" width="208" height="182" rx="46" fill="url(#${uid}_skirt)" stroke="${deep}" stroke-width="2" />
      <!-- Subtle specular streak on lower left curve -->
      <path d="M 14 156 Q 16 196 52 204" fill="none" stroke="${bright}" stroke-width="4" stroke-linecap="round" opacity="0.55" />
      <!-- Upper Colored Ceramic Shell -->
      <rect x="6" y="6" width="208" height="182" rx="44" fill="url(#${uid}_rim)" />
      <!-- Warm Ivory Ceramic Cushion Face -->
      <rect x="15" y="13" width="190" height="166" rx="36" fill="url(#${uid}_ivory)" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2" />
      <!-- Inner soft cushion bevel along bottom edge -->
      <rect x="20" y="18" width="180" height="154" rx="31" fill="none" stroke="#CBB692" stroke-opacity="0.45" stroke-width="3" />
      <!-- Iconic Top-Left Glossy Specular Crescent -->
      <path d="M 30 62 C 30 34, 46 24, 84 23 C 62 32, 46 46, 36 74 C 31 74, 30 68, 30 62 Z" fill="url(#${uid}_gloss)" />
      <!-- Subtle top rim shine -->
      <rect x="46" y="17" width="128" height="7" rx="3.5" fill="#FFFFFF" opacity="0.55" />
    </svg>
  `;
}

/**
 * Renders the reusable glossy 3D SVG ceramic SYNTAXTILES tile with custom color, text, and top icon.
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
      ${buildGlossyTileSVG(hex)}
      ${iconHTML}
      <span class="game-tile-label">${escapeHtml(text || 'Tile')}</span>
    </div>
  `;
}
