// SYNTAXTILES Reusable Glossy 3D Ceramic SVG Tile & Custom Icon System
// Pixel-faithful vector recreation of SYNTAXTILES's glossy ceramic tiles — infinitely sharp & recolorable!

const CUSTOM_ICONS_KEY = 'syntaxtiles_custom_icons_v1';

export const TILE_COLORS = [
  { id: 'blue', name: 'Ocean Blue', hex: '#2563EB', ink: '#1E40AF', img: 'assets/tiles/tile_blue.png' },
  { id: 'gold', name: 'Sunburst Gold', hex: '#EAB308', ink: '#A16207', img: 'assets/tiles/tile_gold.png' },
  { id: 'purple', name: 'Royal Violet', hex: '#9333EA', ink: '#6B21A8', img: 'assets/tiles/tile_purple.png' },
  { id: 'pink', name: 'Berry Rose', hex: '#DB2777', ink: '#9D174D', img: 'assets/tiles/tile_pink.png' },
  { id: 'emerald', name: 'Emerald Green', hex: '#15803D', ink: '#166534', img: 'assets/tiles/tile_emerald.png' },
  { id: 'teal', name: 'Lagoon Teal', hex: '#0D9488', ink: '#115E59', img: 'assets/tiles/tile_teal.png' }
];

export const OFFICIAL_TILES = [
  { id: 'official_ic', name: 'IC (Independent)', group: 'Clauses', img: 'assets/tiles/official/ic.png' },
  { id: 'official_dc', name: 'DC (Dependent)', group: 'Clauses', img: 'assets/tiles/official/dc.png' },
  { id: 'official_ic_dc', name: 'IC + DC (Both)', group: 'Clauses', img: 'assets/tiles/official/ic_dc.png' },
  { id: 'official_subject', name: 'Subject', group: 'Components', img: 'assets/tiles/official/subject.png' },
  { id: 'official_verb', name: 'Verb', group: 'Components', img: 'assets/tiles/official/verb.png' },
  { id: 'official_object', name: 'Object', group: 'Components', img: 'assets/tiles/official/object.png' },
  { id: 'official_complement', name: 'Complement', group: 'Components', img: 'assets/tiles/official/complement.png' },
  { id: 'official_adverbial', name: 'Adverbial', group: 'Components', img: 'assets/tiles/official/adverbial.png' },
  { id: 'official_simple', name: 'Simple', group: 'Structures', img: 'assets/tiles/official/simple.png' },
  { id: 'official_compound', name: 'Compound', group: 'Structures', img: 'assets/tiles/official/compound.png' },
  { id: 'official_complex', name: 'Complex', group: 'Structures', img: 'assets/tiles/official/complex.png' },
  { id: 'official_compound_complex', name: 'Compound-Complex', group: 'Structures', img: 'assets/tiles/official/compound_complex.png' }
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

export function processUploadedAssetFile(file, maxDim = 960) {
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
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const isPng = file.type === 'image/png' || file.type === 'image/svg+xml';
        const dataUrl = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.86);
        resolve({
          id: `asset_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name.replace(/\.[^.]+$/, '').slice(0, 36) || 'Uploaded Image',
          src: dataUrl,
          width: w,
          height: h
        });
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
  const dark = darkenHex(base, 0.32);
  const deep = darkenHex(base, 0.54);
  const mid = lightenHex(base, 0.18);
  const glow = lightenHex(base, 0.46);
  const neon = lightenHex(base, 0.72);

  return `
    <svg class="game-tile-bg" viewBox="0 0 220 232" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}_skirt" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${deep}" />
          <stop offset="18%" stop-color="${dark}" />
          <stop offset="50%" stop-color="${base}" />
          <stop offset="82%" stop-color="${dark}" />
          <stop offset="100%" stop-color="${deep}" />
        </linearGradient>
        <linearGradient id="${uid}_face" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${glow}" />
          <stop offset="32%" stop-color="${mid}" />
          <stop offset="76%" stop-color="${base}" />
          <stop offset="100%" stop-color="${dark}" />
        </linearGradient>
        <radialGradient id="${uid}_core" cx="50%" cy="38%" r="58%">
          <stop offset="0%" stop-color="${neon}" stop-opacity="0.48" />
          <stop offset="65%" stop-color="${base}" stop-opacity="0.0" />
          <stop offset="100%" stop-color="${deep}" stop-opacity="0.34" />
        </radialGradient>
        <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
          <stop offset="48%" stop-color="${neon}" stop-opacity="0.78" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.88" />
        </linearGradient>
        <linearGradient id="${uid}_topglass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <rect x="6" y="34" width="208" height="190" rx="50" fill="url(#${uid}_skirt)" stroke="${deep}" stroke-width="5" />
      <rect x="6" y="6" width="208" height="192" rx="48" fill="url(#${uid}_face)" stroke="${deep}" stroke-width="5" />
      <rect x="11" y="11" width="198" height="182" rx="44" fill="url(#${uid}_core)" />
      <rect x="16" y="16" width="188" height="172" rx="39" fill="none" stroke="url(#${uid}_rim)" stroke-width="5" />
      <path d="M 24 88 C 24 34, 46 20, 110 20 C 174 20, 196 34, 196 88 C 166 72, 138 66, 110 66 C 82 66, 54 72, 24 88 Z" fill="url(#${uid}_topglass)" />
      <path d="M 33 66 C 35 38, 52 28, 76 28 C 82 28, 84 35, 76 41 C 59 50, 48 61, 43 74 C 39 81, 32 76, 33 66 Z" fill="#FFFFFF" opacity="0.94" />
      <ellipse cx="33" cy="91" rx="6" ry="9" transform="rotate(14 33 91)" fill="#FFFFFF" opacity="0.88" />
      <path d="M 34 156 C 42 174, 60 182, 88 184" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" opacity="0.72" />
      <path d="M 186 156 C 178 174, 160 182, 132 184" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.58" />
    </svg>
  `;
}

function findNearestBlankTile(colorOrId) {
  const raw = String(colorOrId || '').trim().toLowerCase();
  const direct = TILE_COLORS.find((c) => c.id === raw || c.hex.toLowerCase() === raw);
  if (direct) return direct;
  const hex = resolveTileHex(colorOrId).replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  let best = TILE_COLORS[0];
  let bestDist = Infinity;
  for (const c of TILE_COLORS) {
    const ch = c.hex.replace('#', '');
    const dr = r - parseInt(ch.slice(0, 2), 16);
    const dg = g - parseInt(ch.slice(2, 4), 16);
    const db = b - parseInt(ch.slice(4, 6), 16);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

/**
 * Renders the authentic SYNTAXTILES 3D glossy PNG tile (real blank ceramic PNGs matching the Welcome S-V-O tiles,
 * or official Clause/Component/Structure PNG tiles) with custom text and optional top icon.
 */
export function renderGameTileHTML({
  text = 'Tile',
  texture = 'blue',
  icon = 'none',
  size = 'md',
  draggable = false,
  dataAttrs = '',
  extraClass = ''
}) {
  const rawTex = String(texture || 'blue').trim().toLowerCase();
  const official = OFFICIAL_TILES.find((t) => t.id === rawTex);
  const ico = getTileIcon(icon);
  const hasIcon = ico && ico.type !== 'none';

  let iconHTML = '';
  if (hasIcon) {
    if (ico.type === 'img') {
      iconHTML = `<span class="game-tile-icon" title="${escapeHtml(ico.name)}"><img src="${ico.src}" alt="${escapeHtml(ico.name)}" /></span>`;
    } else if (ico.type === 'svg') {
      iconHTML = `<span class="game-tile-icon game-tile-icon--svg" style="color:${resolveTileHex(texture)}" title="${escapeHtml(ico.name)}">${ico.svg}</span>`;
    }
  }

  if (official) {
    return `
      <div class="game-tile game-tile--${size} game-tile--official ${hasIcon ? 'game-tile--has-icon' : ''} ${extraClass}"
           ${draggable ? 'draggable="true"' : ''}
           ${dataAttrs}>
        <img class="game-tile-bg" src="${official.img}" alt="${escapeHtml(official.name)}" draggable="false" />
        ${iconHTML}
      </div>
    `;
  }

  const preset = findNearestBlankTile(texture);
  const hex = resolveTileHex(texture);
  const bevel = darkenHex(hex, 0.34);
  const ink = preset.ink || darkenHex(hex, 0.42);

  return `
    <div class="game-tile game-tile--${size} ${hasIcon ? 'game-tile--has-icon' : ''} ${extraClass}"
         style="--tile-accent:${hex}; --tile-bevel:${bevel}; --tile-ink:${ink};"
         ${draggable ? 'draggable="true"' : ''}
         ${dataAttrs}>
      <img class="game-tile-bg" src="${preset.img}" alt="" aria-hidden="true" draggable="false" />
      ${iconHTML}
      <span class="game-tile-label">${escapeHtml(text || 'Tile')}</span>
    </div>
  `;
}
