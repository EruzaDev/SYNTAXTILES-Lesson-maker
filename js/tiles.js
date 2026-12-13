// SYNTAXTILES Tile Textures & Top Icon Overlay Catalog
// Uses authentic 3D glossy ceramic tile artwork and badge icons from SYNTAXTILES.

export const TILE_TEXTURES = [
  {
    id: 'blue',
    name: 'Subject Blue',
    image: 'assets/tiles/tile_blue.png',
    color: '#2563EB',
    bevel: '#1E40AF',
    textColor: '#1E293B'
  },
  {
    id: 'gold',
    name: 'Verb Gold',
    image: 'assets/tiles/tile_gold.png',
    color: '#EAB308',
    bevel: '#A16207',
    textColor: '#1E293B'
  },
  {
    id: 'purple',
    name: 'Object Purple',
    image: 'assets/tiles/tile_purple.png',
    color: '#9333EA',
    bevel: '#6B21A8',
    textColor: '#1E293B'
  },
  {
    id: 'pink',
    name: 'Complement Pink',
    image: 'assets/tiles/tile_pink.png',
    color: '#DB2777',
    bevel: '#9D174D',
    textColor: '#1E293B'
  },
  {
    id: 'teal',
    name: 'Adverbial Teal',
    image: 'assets/tiles/tile_teal.png',
    color: '#0F766E',
    bevel: '#115E59',
    textColor: '#1E293B'
  },
  {
    id: 'emerald',
    name: 'Emerald Classic',
    image: 'assets/tiles/tile_emerald.png',
    color: '#15803D',
    bevel: '#166534',
    textColor: '#1E293B'
  }
];

export const TILE_ICONS = [
  { id: 'none', name: 'No Icon', type: 'none' },
  { id: 'star_gold', name: 'Gold Star', type: 'img', src: 'assets/icons/star_gold.png' },
  { id: 'crown', name: 'Crown', type: 'img', src: 'assets/icons/crown.png' },
  { id: 'book', name: 'Grammar Book', type: 'img', src: 'assets/icons/book.png' },
  { id: 'puzzle', name: 'Puzzle Piece', type: 'img', src: 'assets/icons/puzzle.png' },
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
    name: 'Quest Flag',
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

export function getTileTexture(id) {
  return TILE_TEXTURES.find((t) => t.id === id) || TILE_TEXTURES[0];
}

export function getTileIcon(id) {
  return TILE_ICONS.find((i) => i.id === id) || TILE_ICONS[0];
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
 * Renders a 2.5D glossy ceramic SYNTAXTILES tile with custom texture, text, and optional top icon badge.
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
  const tex = getTileTexture(texture);
  const ico = getTileIcon(icon);
  const hasIcon = ico && ico.type !== 'none';

  let iconHTML = '';
  if (hasIcon) {
    if (ico.type === 'img') {
      iconHTML = `<span class="game-tile-icon" title="${escapeHtml(ico.name)}"><img src="${ico.src}" alt="${escapeHtml(ico.name)}" /></span>`;
    } else if (ico.type === 'svg') {
      iconHTML = `<span class="game-tile-icon game-tile-icon--svg" style="color:${tex.color}" title="${escapeHtml(ico.name)}">${ico.svg}</span>`;
    }
  }

  return `
    <div class="game-tile game-tile--${size} ${hasIcon ? 'game-tile--has-icon' : ''} ${extraClass}"
         style="--tile-accent:${tex.color}; --tile-bevel:${tex.bevel};"
         ${draggable ? 'draggable="true"' : ''}
         ${dataAttrs}>
      <img class="game-tile-bg" src="${tex.image}" alt="" aria-hidden="true" />
      ${iconHTML}
      <span class="game-tile-label">${escapeHtml(text || 'Tile')}</span>
    </div>
  `;
}
