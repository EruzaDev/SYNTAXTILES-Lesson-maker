// Teacher Dashboard View — Manage curated public & private lessons, stats, import/export

import { getMapById } from '../maps.js';
import { escapeHtml } from '../tiles.js';
import {
  createEmptyLesson,
  deleteLesson,
  generateId,
  generateLessonCode,
  getCurrentUser,
  listMyLessons,
  saveLesson,
  syncLessonLevels,
  triggerLessonDownload
} from '../store.js';

export async function renderTeacherDashboard(container, ctx) {
  const user = getCurrentUser();
  if (!user) {
    ctx.navigate('account');
    return;
  }
  const lessons = await listMyLessons();
  let filterVis = ctx.dashboardFilter || 'all';
  let searchQuery = ctx.dashboardSearch || '';

  const totalLessons = lessons.length;
  const publicCount = lessons.filter((l) => l.visibility === 'public').length;
  const privateCount = lessons.filter((l) => l.visibility === 'private').length;
  const totalDownloads = lessons.reduce((acc, l) => acc + (Number(l.downloads) || 0), 0);

  const filtered = lessons.filter((l) => {
    if (filterVis !== 'all' && l.visibility !== filterVis) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${l.title} ${l.subject} ${l.teacherName} ${l.accessCode}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  container.innerHTML = `
    <section class="wood-panel">
      <div class="parchment-body">
        <div class="section-toolbar">
          <div>
            <span class="ribbon-header">Teacher Dashboard</span>
            <p class="hero-sub" style="margin:10px 0 0;">
              Create curated SYNTAXTILES adventures, manage public and private class codes, and export lesson packs for the Android APK.
            </p>
          </div>
          <div class="hero-cta-row">
            <label class="btn btn--ivory" for="import-lesson-input">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Import JSON
            </label>
            <input id="import-lesson-input" type="file" accept=".json,.syntaxlesson.json" hidden />
            <button type="button" id="btn-new-lesson" class="btn btn--emerald btn--lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create New Lesson
            </button>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-tile">
            <div class="stat-tile-icon" style="background:#DCFCE7;"><img src="assets/icons/book.png" alt="" /></div>
            <div>
              <div class="stat-value">${totalLessons}</div>
              <div class="stat-label">Curated Lessons</div>
            </div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-icon" style="background:#FEF3C7;"><img src="assets/icons/star_gold.png" alt="" /></div>
            <div>
              <div class="stat-value">${publicCount}</div>
              <div class="stat-label">Public in Lessons Corner</div>
            </div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-icon" style="background:#F3E8FF;"><img src="assets/icons/shield.png" alt="" /></div>
            <div>
              <div class="stat-value">${privateCount}</div>
              <div class="stat-label">Private Code-Locked</div>
            </div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-icon" style="background:#DBEAFE;"><img src="assets/icons/trophy.png" alt="" /></div>
            <div>
              <div class="stat-value">${totalDownloads}</div>
              <div class="stat-label">APK Lesson Downloads</div>
            </div>
          </div>
        </div>

        <div class="tile-designer-strip" style="margin-bottom:20px; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <strong style="font-family:var(--font-display); font-size:19px;">Signed in as ${escapeHtml(user.name)}</strong>
            <span class="pill pill--slate" style="font-family:var(--font-mono);">${escapeHtml(user.email)}</span>
            ${user.school ? `<span class="helper-text">${escapeHtml(user.school)}</span>` : ''}
          </div>
          <button type="button" id="btn-open-account" class="btn btn--ivory btn--sm">Account Settings &rarr;</button>
        </div>

        <div class="section-toolbar">
          <div class="search-filter-row">
            <input id="dash-search" class="input" style="max-width:280px;" placeholder="Search lessons or codes..." value="${escapeHtml(searchQuery)}" />
            <select id="dash-filter" class="select" style="max-width:190px;" aria-label="Filter visibility">
              <option value="all" ${filterVis === 'all' ? 'selected' : ''}>All Lessons (${totalLessons})</option>
              <option value="public" ${filterVis === 'public' ? 'selected' : ''}>Public Only (${publicCount})</option>
              <option value="private" ${filterVis === 'private' ? 'selected' : ''}>Private Only (${privateCount})</option>
            </select>
          </div>
          <span class="helper-text">Showing ${filtered.length} of ${totalLessons} curated lessons</span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="media-empty-state">
                <p class="media-empty-title">${totalLessons === 0 ? 'Ready to build your 30-Level Adventure?' : 'No lessons match this filter'}</p>
                <p class="media-empty-sub">Every new lesson starts from the classic 30-level Emerald Meadows SYNTAXTILES trail — customize levels, upload images/assets &amp; custom tile icons, and publish!</p>
                ${totalLessons === 0 ? '<button type="button" id="btn-empty-new-lesson" class="btn btn--emerald" style="margin-top:12px;">Start from 30-Level Classic Default</button>' : ''}
              </div>`
            : `<div class="lessons-grid">
                ${filtered.map((lesson) => renderTeacherCard(lesson)).join('')}
              </div>`
        }
      </div>
    </section>
  `;

  // Bindings
  container.querySelector('#btn-new-lesson').addEventListener('click', () => {
    const fresh = createEmptyLesson(user.name);
    ctx.openStudio(fresh, 1);
  });

  container.querySelector('#btn-empty-new-lesson')?.addEventListener('click', () => {
    const fresh = createEmptyLesson(user.name);
    ctx.openStudio(fresh, 1);
  });

  container.querySelector('#btn-open-account').addEventListener('click', () => {
    ctx.navigate('account');
  });

  container.querySelector('#dash-search').addEventListener('input', (e) => {
    ctx.dashboardSearch = e.target.value;
    renderTeacherDashboard(container, ctx);
  });

  container.querySelector('#dash-filter').addEventListener('change', (e) => {
    ctx.dashboardFilter = e.target.value;
    renderTeacherDashboard(container, ctx);
  });

  container.querySelector('#import-lesson-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = {
        id: generateId('lesson'),
        title: parsed.title || 'Imported Lesson',
        subject: parsed.subject || 'Grade 7 English',
        gradeLevel: parsed.grade_level || parsed.gradeLevel || 'Grade 7',
        teacherName: parsed.teacher_name || parsed.teacherName || user.name,
        description: parsed.description || '',
        visibility: parsed.visibility === 'private' ? 'private' : 'public',
        accessCode: parsed.access_code || parsed.accessCode || generateLessonCode(),
        accessPassword: parsed.accessPassword || '',
        mapId: parsed.settings?.map_id || parsed.mapId || 'emerald-meadows',
        levelCount: parsed.settings?.level_count || parsed.levelCount || parsed.levels?.length || 5,
        mediaType: parsed.media?.type || parsed.mediaType || 'none',
        mediaUrl: parsed.media?.url || parsed.mediaUrl || '',
        mediaTitle: parsed.media?.title || parsed.mediaTitle || '',
        downloads: 0,
        levels: Array.isArray(parsed.levels) ? parsed.levels : []
      };
      syncLessonLevels(imported, imported.levelCount);
      await saveLesson(imported);
      ctx.toast(`Imported "${imported.title}"!`);
      renderTeacherDashboard(container, ctx);
    } catch {
      ctx.toast('Could not read lesson JSON file.');
    }
  });

  // Card action handlers
  container.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const lesson = lessons.find((l) => l.id === id);
      if (!lesson) return;

      if (action === 'edit') {
        ctx.openStudio(structuredClone(lesson), 1);
      } else if (action === 'preview') {
        ctx.openLessonViewer(lesson);
      } else if (action === 'download') {
        triggerLessonDownload(lesson);
        ctx.toast(`Downloaded "${lesson.title}" (.syntaxlesson.json)`);
        renderTeacherDashboard(container, ctx);
      } else if (action === 'copy-code') {
        const shareText =
          lesson.visibility === 'private'
            ? `SYNTAXTILES Private Lesson: "${lesson.title}"\nCode: ${lesson.accessCode}\nPassword: ${lesson.accessPassword || '(none)'}`
            : `SYNTAXTILES Public Lesson: "${lesson.title}"\nCode: ${lesson.accessCode}`;
        try {
          await navigator.clipboard.writeText(shareText);
          ctx.toast('Copied lesson code & share info!');
        } catch {
          ctx.toast(`Code: ${lesson.accessCode}${lesson.accessPassword ? ' | Pass: ' + lesson.accessPassword : ''}`);
        }
      } else if (action === 'toggle-vis') {
        const updated = structuredClone(lesson);
        updated.visibility = updated.visibility === 'public' ? 'private' : 'public';
        if (updated.visibility === 'private' && !updated.accessPassword) {
          updated.accessPassword = 'class' + Math.floor(100 + Math.random() * 900);
        }
        await saveLesson(updated);
        ctx.toast(`Lesson is now ${updated.visibility.toUpperCase()}.`);
        renderTeacherDashboard(container, ctx);
      } else if (action === 'duplicate') {
        const copy = structuredClone(lesson);
        copy.id = generateId('lesson');
        copy.title = `${lesson.title} (Copy)`;
        copy.accessCode = generateLessonCode();
        copy.downloads = 0;
        await saveLesson(copy);
        ctx.toast(`Duplicated "${lesson.title}"`);
        renderTeacherDashboard(container, ctx);
      } else if (action === 'delete') {
        if (!confirm(`Delete "${lesson.title}"? This cannot be undone.`)) return;
        await deleteLesson(lesson.id);
        ctx.toast('Lesson deleted.');
        renderTeacherDashboard(container, ctx);
      }
    });
  });
}

function renderTeacherCard(lesson) {
  const map = getMapById(lesson.mapId);
  const totalQs = (lesson.levels || []).reduce((sum, lvl) => sum + (lvl.questions?.length || 0), 0);
  const isPrivate = lesson.visibility === 'private';

  return `
    <article class="lesson-card">
      <div class="lesson-card-banner">
        <img src="${map.image}" alt="${escapeHtml(map.name)}" loading="lazy" />
        <div class="lesson-card-badges">
          <span class="pill ${isPrivate ? 'pill--purple' : 'pill--emerald'}">
            ${isPrivate ? 'Private Lock' : 'Public'}
          </span>
          <span class="pill pill--gold" style="font-family:var(--font-mono);">
            ${escapeHtml(lesson.accessCode)}
          </span>
        </div>
        <div class="lesson-card-maplabel">${escapeHtml(map.name)} &bull; ${lesson.levelCount} Levels</div>
      </div>

      <div class="lesson-card-body">
        <h3 class="lesson-card-title">${escapeHtml(lesson.title)}</h3>
        <p class="lesson-card-desc">${escapeHtml(lesson.description || lesson.subject)}</p>

        ${
          isPrivate
            ? `<div style="background:#F3E8FF; border:1px solid #D8B4FE; border-radius:10px; padding:6px 10px; font-size:12px; color:#581C87; font-family:var(--font-mono);">
                Code: <strong>${escapeHtml(lesson.accessCode)}</strong> &bull; Pass: <strong>${escapeHtml(lesson.accessPassword || '(none)')}</strong>
              </div>`
            : ''
        }

        <div class="lesson-meta-strip">
          <span>${totalQs} Questions</span>
          <span>&bull;</span>
          <span>${lesson.mediaUrl ? (lesson.mediaType === 'ppt' ? 'PPT Attached' : 'Video Attached') : 'No Media'}</span>
          <span>&bull;</span>
          <span>${lesson.downloads || 0} Downloads</span>
        </div>

        <div class="lesson-card-actions">
          <button type="button" class="btn btn--emerald btn--sm" data-action="edit" data-id="${lesson.id}">Edit</button>
          <button type="button" class="btn btn--ivory btn--sm" data-action="preview" data-id="${lesson.id}">Play</button>
          <button type="button" class="btn btn--ivory btn--sm" data-action="copy-code" data-id="${lesson.id}">Copy Code</button>
          <button type="button" class="btn btn--ivory btn--sm" data-action="toggle-vis" data-id="${lesson.id}">
            Make ${isPrivate ? 'Public' : 'Private'}
          </button>
          <button type="button" class="btn btn--ivory btn--sm" data-action="download" data-id="${lesson.id}">Export</button>
          <button type="button" class="btn btn--ivory btn--sm" data-action="duplicate" data-id="${lesson.id}">Clone</button>
          <button type="button" class="btn btn--danger btn--sm" data-action="delete" data-id="${lesson.id}">Delete</button>
        </div>
      </div>
    </article>
  `;
}
