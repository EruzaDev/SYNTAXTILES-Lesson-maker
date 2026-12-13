// Lessons Corner View — Public lessons browser, private code+password unlock, APK & EXE downloads

import { ADVENTURE_MAPS, getMapById } from '../maps.js';
import { escapeHtml } from '../tiles.js';
import { getCurrentUser, listPublicLessons, triggerLessonDownload, unlockPrivateLesson } from '../store.js';

const APK_RELEASE_URL = 'https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.apk';
const EXE_RELEASE_URL = 'https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.exe';
const APPIMAGE_RELEASE_URL = 'https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES-x86_64.AppImage';

export async function renderLessonsCorner(container, ctx) {
  let publicLessons = [];
  let loadError = '';
  try {
    const res = await listPublicLessons();
    publicLessons = Array.isArray(res) ? res : [];
  } catch (err) {
    loadError = String(err?.message || 'Could not load public lessons right now.');
  }

  const user = getCurrentUser();
  let search = ctx.cornerSearch || '';
  let mapFilter = ctx.cornerMapFilter || 'all';
  const apkHref = ctx.apkUrl || 'https://github.com/EruzaDev/SYNTAXTILES/releases/latest';

  container.innerHTML = `
    <section class="wood-panel hero-banner">
      <div class="parchment-body">
        <div class="hero-grid">
          <div>
            <span class="ribbon-header">Lessons Corner</span>
            <h1 class="hero-title">Curated Tile Adventures for SYNTAXTILES</h1>
            <p class="hero-sub">
              Explore publicly shared lessons crafted by teachers, watch embedded YouTube / Google Drive videos or PowerPoints right inside the app, play interactive tile levels, or download lesson packs for SYNTAXTILES.
            </p>
            <div class="hero-cta-row">
              <a class="btn btn--gold" href="${APK_RELEASE_URL}" target="_blank" rel="noopener noreferrer">
                Download APK v1.1.1
              </a>
              <a class="btn btn--ivory" href="${EXE_RELEASE_URL}" target="_blank" rel="noopener noreferrer">
                Windows EXE
              </a>
              <a class="btn btn--ivory" href="${APPIMAGE_RELEASE_URL}" target="_blank" rel="noopener noreferrer">
                Linux AppImage
              </a>
              <button type="button" id="hero-teacher-btn" class="btn btn--emerald">
                ${user ? 'My Teacher Dashboard →' : 'Teacher Sign In →'}
              </button>
            </div>
          </div>

          <div class="code-unlock-card">
            <h3>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Have a Secret Lesson Code?
            </h3>
            <p>Enter the private code and password given by your teacher to unlock your class adventure.</p>
            <form id="unlock-form" class="code-unlock-form">
              <div class="field-group">
                <label class="field-label" for="unlock-code">Lesson Code</label>
                <input id="unlock-code" class="input input--dark input--mono" placeholder="STX-XXXX" autocomplete="off" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="unlock-pass">Password</label>
                <input id="unlock-pass" type="password" class="input input--dark input--mono" placeholder="••••••••" autocomplete="off" />
              </div>
              <div class="full-span" style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                <span id="unlock-error" style="font-size:12.5px; color:#FCA5A5;"></span>
                <button type="submit" class="btn btn--gold">Unlock Private Lesson</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>

    <section class="wood-panel">
      <div class="parchment-body">
        <div class="section-toolbar">
          <div>
            <h2 style="margin:0; font-family:var(--font-display); font-size:28px;">Publicly Available Lessons</h2>
            <span class="helper-text">Browse, play in-browser, or download <code>.syntaxlesson.json</code> packs for the SYNTAXTILES app.</span>
          </div>
          <div class="search-filter-row">
            <input id="corner-search" class="input" style="max-width:260px;" placeholder="Search public lessons or teachers..." value="${escapeHtml(search)}" />
            <select id="corner-map-filter" class="select" style="max-width:210px;" aria-label="Filter by adventure map">
              <option value="all" ${mapFilter === 'all' ? 'selected' : ''}>All 6 Adventure Maps</option>
              ${ADVENTURE_MAPS.map((m) => `<option value="${m.id}" ${mapFilter === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="corner-lessons-host"></div>
      </div>
    </section>
  `;

  const host = container.querySelector('#corner-lessons-host');

  const drawGrid = () => {
    if (loadError) {
      host.innerHTML = `<div class="media-empty-state"><p class="media-empty-title">Could not load lessons</p><p class="media-empty-sub">${escapeHtml(loadError)}</p></div>`;
      return;
    }
    const filtered = publicLessons.filter((l) => {
      if (!l || typeof l !== 'object') return false;
      if (mapFilter !== 'all' && l.mapId !== mapFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${l.title || ''} ${l.subject || ''} ${l.teacherName || ''} ${l.description || ''} ${l.accessCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      host.innerHTML = `
        <div class="media-empty-state">
          <p class="media-empty-title">No public lessons found</p>
          <p class="media-empty-sub">Try clearing the search filter, or sign in as a teacher to publish a new lesson!</p>
        </div>
      `;
      return;
    }

    host.innerHTML = `<div class="lessons-grid">${filtered.map((lesson) => renderPublicLessonCard(lesson)).join('')}</div>`;

    host.querySelectorAll('[data-corner-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.cornerAction;
        const lesson = publicLessons.find((l) => l.id === btn.dataset.id);
        if (!lesson) return;
        if (action === 'open') {
          ctx.openLessonViewer(lesson);
        } else if (action === 'download') {
          triggerLessonDownload(lesson);
          ctx.toast(`Downloaded "${lesson.title}" for SYNTAXTILES!`);
          lesson.downloads = (Number(lesson.downloads) || 0) + 1;
          drawGrid();
        }
      });
    });
  };

  drawGrid();

  container.querySelector('#hero-teacher-btn').addEventListener('click', () => {
    ctx.navigate(user ? 'dashboard' : 'account');
  });

  container.querySelector('#unlock-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = container.querySelector('#unlock-code').value;
    const pass = container.querySelector('#unlock-pass').value;
    const errEl = container.querySelector('#unlock-error');
    errEl.textContent = '';

    const result = await unlockPrivateLesson(code, pass);
    if (!result.ok) {
      errEl.textContent = result.error;
      return;
    }
    ctx.toast(`Unlocked "${result.lesson.title}"!`);
    ctx.openLessonViewer(result.lesson);
  });

  container.querySelector('#corner-search').addEventListener('input', (e) => {
    search = e.target.value;
    ctx.cornerSearch = search;
    drawGrid();
  });

  container.querySelector('#corner-map-filter').addEventListener('change', (e) => {
    mapFilter = e.target.value;
    ctx.cornerMapFilter = mapFilter;
    drawGrid();
  });
}

function renderPublicLessonCard(lesson) {
  const map = getMapById(lesson.mapId);
  const levels = Array.isArray(lesson.levels) ? lesson.levels : [];
  const totalQs = levels.reduce((sum, lvl) => sum + (Array.isArray(lvl?.questions) ? lvl.questions.length : 0), 0);

  return `
    <article class="lesson-card">
      <div class="lesson-card-banner">
        <img src="${map.image}" alt="${escapeHtml(map.name)}" loading="lazy" />
        <div class="lesson-card-badges">
          <span class="pill pill--emerald">${escapeHtml(lesson.gradeLevel || 'Grade 7')}</span>
          ${
            lesson.mediaUrl
              ? `<span class="pill pill--gold">${lesson.mediaType === 'ppt' ? 'PowerPoint' : 'Video'} Included</span>`
              : `<span class="pill pill--slate">Interactive</span>`
          }
        </div>
        <div class="lesson-card-maplabel">${escapeHtml(map.name)} &bull; ${lesson.levelCount || levels.length || 1} Levels</div>
      </div>

      <div class="lesson-card-body">
        <h3 class="lesson-card-title">${escapeHtml(lesson.title || 'Untitled Lesson')}</h3>
        <p class="lesson-card-desc">${escapeHtml(lesson.description || lesson.subject || '')}</p>

        <div class="lesson-meta-strip">
          <span>By <strong>${escapeHtml(lesson.teacherName || 'Teacher')}</strong></span>
          <span>&bull;</span>
          <span>${totalQs} Questions</span>
          <span>&bull;</span>
          <span>${lesson.downloads || 0} Downloads</span>
        </div>

        <div class="lesson-card-actions">
          <button type="button" class="btn btn--emerald btn--sm" style="flex:1;" data-corner-action="open" data-id="${escapeHtml(lesson.id)}">
            Open &amp; Play Lesson
          </button>
          <button type="button" class="btn btn--gold btn--sm" data-corner-action="download" data-id="${escapeHtml(lesson.id)}" title="Download lesson pack for APK">
            Download Pack
          </button>
        </div>
      </div>
    </article>
  `;
}
