// Interactive 2.5D Adventure Map Renderer
// Faithfully reproduces SYNTAXTILES AdventureMap.gd: vertical scrolling terrain,
// road-hugging cobblestone dotted trail, directional chevrons, and dimensional level nodes.

import { computeMapPath } from './maps.js';
import { escapeHtml } from './tiles.js';

/**
 * Renders the interactive vertical scrolling adventure map into `container`.
 *
 * @param {HTMLElement} container
 * @param {Object} opts
 * @param {string} opts.mapId
 * @param {number} opts.levelCount
 * @param {Array} opts.levels - lesson.levels array
 * @param {number} opts.activeLevelIndex - 0-based active/selected level
 * @param {Object} [opts.completedMap] - { [levelIndex]: stars (1..3) }
 * @param {'builder'|'student'} opts.mode
 * @param {Function} opts.onSelectLevel - (levelIndex) => void
 */
export function renderAdventureMap(container, opts) {
  const {
    mapId,
    levelCount,
    levels = [],
    activeLevelIndex = 0,
    completedMap = {},
    mode = 'builder',
    onSelectLevel
  } = opts;

  const { map, nodes, trailDots, chevrons } = computeMapPath(mapId, levelCount);
  const viewWidth = Math.max(300, Math.min(400, container.clientWidth || 360));
  const canvasHeight = Math.round(viewWidth * map.aspect);

  // Build SVG trail dots & directional chevrons matching AdventureMap.gd
  const svgDots = trailDots
    .map((dot) => {
      const cx = (dot.x * viewWidth).toFixed(1);
      const cy = (dot.y * canvasHeight).toFixed(1);
      const isNext = dot.segIndex === activeLevelIndex;
      const isDone = Boolean(completedMap[dot.segIndex]);
      const r = isNext ? 4.4 : isDone ? 3.8 : 3.2;
      const fill = isNext ? map.trailColor : isDone ? map.accentLight : '#FFF8E2';
      const opacity = isNext ? '0.98' : isDone ? '0.92' : '0.82';
      return `
        <circle cx="${cx}" cy="${(Number(cy) + 1.5).toFixed(1)}" r="${(r + 1.4).toFixed(1)}" fill="rgba(46,20,5,0.78)" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="${opacity}" />
      `;
    })
    .join('');

  const svgChevrons = chevrons
    .map((ch) => {
      const cx = (ch.x * viewWidth).toFixed(1);
      const cy = (ch.y * canvasHeight).toFixed(1);
      const deg = ((ch.angle * 180) / Math.PI).toFixed(1);
      const isNext = ch.segIndex === activeLevelIndex;
      const fill = isNext ? '#FFE45E' : '#FFF5CC';
      const scale = isNext ? 1.15 : 0.9;
      return `
        <g transform="translate(${cx},${cy}) rotate(${deg}) scale(${scale})">
          <polygon points="8,0 -5,-6.5 -2,0 -5,6.5" fill="${fill}" stroke="rgba(46,20,5,0.85)" stroke-width="1.6" stroke-linejoin="round" />
        </g>
      `;
    })
    .join('');

  const nodeButtonsHTML = nodes
    .map((pt, idx) => {
      const lvl = levels[idx] || { number: idx + 1, title: `Level ${idx + 1}`, questions: [] };
      const qCount = Array.isArray(lvl.questions) ? lvl.questions.length : 0;
      const stars = completedMap[idx] || 0;
      const isActive = idx === activeLevelIndex;
      const leftPct = (pt.x * 100).toFixed(2);
      const topPct = (pt.y * 100).toFixed(2);
      const placeLeft = pt.x > 0.56;

      let stateClass = 'map-node--unlocked';
      if (stars >= 3) stateClass = 'map-node--gold';
      else if (stars === 2) stateClass = 'map-node--silver';
      else if (stars === 1) stateClass = 'map-node--bronze';
      else if (isActive) stateClass = 'map-node--current';

      const starsText =
        mode === 'student'
          ? '★'.repeat(stars) + '☆'.repeat(3 - stars)
          : `${qCount} ${qCount === 1 ? 'Q' : 'Qs'}`;

      const tagLabel = isActive
        ? mode === 'builder'
          ? 'EDITING'
          : 'CURRENT'
        : idx === 0
        ? 'START'
        : idx === nodes.length - 1
        ? 'SUMMIT'
        : '';

      return `
        <button type="button"
                class="map-node ${stateClass} ${isActive ? 'is-active' : ''}"
                style="left:${leftPct}%; top:${topPct}%;"
                data-level-index="${idx}"
                aria-label="Level ${idx + 1}: ${escapeHtml(lvl.title || `Level ${idx + 1}`)}">
          ${isActive ? '<span class="map-node-aura" aria-hidden="true"></span>' : ''}
          <img class="map-node-disc" src="assets/ui/level_button1.png" alt="" aria-hidden="true" />
          <span class="map-node-num">${idx + 1}</span>
          <span class="map-node-sub">${starsText}</span>
          ${
            tagLabel
              ? `<span class="map-node-flag ${placeLeft ? 'map-node-flag--left' : 'map-node-flag--right'}">${tagLabel}</span>`
              : ''
          }
        </button>
      `;
    })
    .join('');

  // Position player avatar right above the active level
  const activePt = nodes[Math.min(activeLevelIndex, nodes.length - 1)] || nodes[0];
  const avatarHTML = activePt
    ? `<img class="map-avatar" src="assets/ui/male_avatar.png" alt="Player Avatar" style="left:${(activePt.x * 100).toFixed(2)}%; top:${(activePt.y * 100).toFixed(2)}%;" />`
    : '';

  container.innerHTML = `
    <div class="adventure-map-shell" data-map-id="${map.id}">
      <div class="adventure-map-hud">
        <div class="adventure-map-hud-title">
          <span class="pill pill--gold">${escapeHtml(map.badge)}</span>
          <strong>${escapeHtml(map.name)}</strong>
        </div>
        <div class="adventure-map-hud-actions">
          <button type="button" class="map-jump-btn" data-jump="bottom" title="Jump to Start (Level 1)">Start ↓</button>
          <button type="button" class="map-jump-btn" data-jump="top" title="Jump to Summit (Final Level)">Summit ↑</button>
        </div>
      </div>
      <div class="adventure-map-scroll">
        <div class="adventure-map-canvas" style="width:${viewWidth}px; height:${canvasHeight}px;">
          <img class="adventure-map-bg" src="${map.image}" alt="${escapeHtml(map.name)} Adventure Map" draggable="false" />
          <svg class="adventure-map-svg" viewBox="0 0 ${viewWidth} ${canvasHeight}" width="${viewWidth}" height="${canvasHeight}" aria-hidden="true">
            ${svgDots}
            ${svgChevrons}
          </svg>
          ${nodeButtonsHTML}
          ${avatarHTML}
        </div>
      </div>
    </div>
  `;

  const scrollEl = container.querySelector('.adventure-map-scroll');
  // Auto-scroll to center the active level node smoothly
  if (scrollEl && activePt) {
    const targetY = activePt.y * canvasHeight - scrollEl.clientHeight * 0.55;
    scrollEl.scrollTop = Math.max(0, targetY);
  }

  container.querySelectorAll('.map-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.levelIndex);
      if (typeof onSelectLevel === 'function') onSelectLevel(idx);
    });
  });

  container.querySelectorAll('.map-jump-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!scrollEl) return;
      if (btn.dataset.jump === 'top') {
        scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: 'smooth' });
      }
    });
  });
}
