// Lessons Corner View — Public lessons browser, private code+password unlock, APK download

import { ADVENTURE_MAPS, getMapById } from '../maps.js';
import { escapeHtml } from '../tiles.js';
import { listPublicLessons, triggerLessonDownload, unlockPrivateLesson } from '../store.js';

export async function renderLessonsCorner(container, ctx) {
  const publicLessons = await listPublicLessons();
  let search = ctx.cornerSearch || '';
  let mapFilter = ctx.cornerMapFilter || 'all';

  const filtered = publicLessons.filter((l) => {
    if (mapFilter !== 'all' && l.mapId !== mapFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${l.title} ${l.subject} ${l.teacherName} ${l.description} ${l.accessCode}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  container.innerHTML = `
    <section class="wood-panel hero-banner">
      <div class="parchment-body">
        <div class="hero-grid">
          <div>
            <span class="ribbon-header">Lessons Corner</span>
            <h1 class="hero-title">Curated Tile Adventures for SYNTAXTILES</h1>
            <p class="hero-sub">
              Explore publicly shared lessons crafted by teachers, watch embedded lesson videos or PowerPoints right inside the app, play interactive tile levels, or download lesson packs directly for the SYNTAXTILES Android APK.
            </p>
            <div class="hero-cta-row">
              <a class="btn btn--gold btn--lg" href="${ctx.apkUrl}" ${ctx.apkUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : 'download'}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download SYNTAXTILES APK
              </a>
              <a class="btn btn--slate" href="https://github.com/EruzaDev/SYNTAXTILES" target="_blank" rel="noopener noreferrer">
                View GitHub Repo &rarr;
              </a>
              <button type="button" id="hero-teacher-btn" class="btn btn--emerald">
                Teacher Studio &rarr;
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
                <input id="unlock-code" class="input input--dark input--mono" placeholder="STX-7EMR" autocomplete="off" required />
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
            <div style="margin-top:10px; font-size:11.5px; color:#94A3B8;">
              Demo private lesson: Code <strong style="color:#FFE88A; font-family:var(--font-mono);">STX-7EMR</strong> &bull; Password <strong style="color:#FFE88A; font-family:var(--font-mono);">meadow2026</strong>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="wood-panel">
      <div class="parchment-body">
        <div class="section-toolbar">
          <div>
            <h2 style="margin:0; font-family:var(--font-display); font-size:28px;">Publicly Available Lessons</h2>
            <span class="helper-text">Browse, play in-browser, or download `.syntaxlesson.json` packs for the APK.</span>
          </div>
          <div class="search-filter-row">
            <input id="corner-search" class="input" style="max-width:260px;" placeholder="Search public lessons or teachers..." value="${escapeHtml(search)}" />
            <select id="corner-map-filter" class="select" style="max-width:210px;" aria-label="Filter by adventure map">
              <option value="all" ${mapFilter === 'all' ? 'selected' : ''}>All 6 Adventure Maps</option>
              ${ADVENTURE_MAPS.map((m) => `<option value="${m.id}" ${mapFilter === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<div class="media-empty-state">
                <p class="media-empty-title">No public lessons found</p>
                <p class="media-empty-sub">Try clearing the search filter, or switch to Teacher Dashboard to publish a new lesson!</p>
              </div>`
            : `<div class="lessons-grid">
                ${filtered.map((lesson) => renderPublicLessonCard(lesson)).join('')}
              </div>`
        }
      </div>
    </section>
  `;

  container.querySelector('#hero-teacher-btn').addEventListener('click', () => ctx.navigate('dashboard'));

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
    ctx.cornerSearch = e.target.value;
    renderLessonsCorner(container, ctx);
  });

  container.querySelector('#corner-map-filter').addEventListener('change', (e) => {
    ctx.cornerMapFilter = e.target.value;
    renderLessonsCorner(container, ctx);
  });

  container.querySelectorAll('[data-corner-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.cornerAction;
      const lesson = publicLessons.find((l) => l.id === btn.dataset.id);
      if (!lesson) return;
      if (action === 'open') {
        ctx.openLessonViewer(lesson);
      } else if (action === 'download') {
        triggerLessonDownload(lesson);
        ctx.toast(`Downloaded "${lesson.title}" for SYNTAXTILES APK!`);
        renderLessonsCorner(container, ctx);
      }
    });
  });
}

function renderPublicLessonCard(lesson) {
  const map = getMapById(lesson.mapId);
  const totalQs = (lesson.levels || []).reduce((sum, lvl) => sum + (lvl.questions?.length || 0), 0);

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
        <div class="lesson-card-maplabel">${escapeHtml(map.name)} &bull; ${lesson.levelCount} Levels</div>
      </div>

      <div class="lesson-card-body">
        <h3 class="lesson-card-title">${escapeHtml(lesson.title)}</h3>
        <p class="lesson-card-desc">${escapeHtml(lesson.description || lesson.subject)}</p>

        <div class="lesson-meta-strip">
          <span>By <strong>${escapeHtml(lesson.teacherName || 'Teacher')}</strong></span>
          <span>&bull;</span>
          <span>${totalQs} Questions</span>
          <span>&bull;</span>
          <span>${lesson.downloads || 0} Downloads</span>
        </div>

        <div class="lesson-card-actions">
          <button type="button" class="btn btn--emerald btn--sm" style="flex:1;" data-corner-action="open" data-id="${lesson.id}">
            Open &amp; Play Lesson
          </button>
          <button type="button" class="btn btn--gold btn--sm" data-corner-action="download" data-id="${lesson.id}" title="Download lesson pack for APK">
            Download Pack
          </button>
        </div>
      </div>
    </article>
  `;
}
