// Lesson Studio View — 3-Step Curated Lesson Builder
// Step 1: Lesson Details, Public/Private Code & Password, Google Drive Video/PowerPoint Embed
// Step 2: 6 Adventure Maps + Dynamic Level Count (1..30) following the APK road path
// Step 3: Google Form-style Level Question Builder + Custom 2.5D Tile Texture/Text/Icon Designer

import { ADVENTURE_MAPS, getMapById } from '../maps.js';
import { renderAdventureMap } from '../mapRenderer.js';
import { renderMediaPlayerHTML } from '../media.js';
import {
  OFFICIAL_TILES,
  TILE_COLORS,
  TILE_ICONS,
  escapeHtml,
  getCustomIcons,
  processUploadedAssetFile,
  processUploadedIconFile,
  renderGameTileHTML,
  resolveTileHex
} from '../tiles.js';
import {
  QUESTION_TYPES,
  createEmptyQuestion,
  createEmptyTile,
  generateId,
  generateLessonCode,
  saveLesson,
  syncLessonLevels,
  triggerLessonDownload
} from '../store.js';

export function renderLessonStudio(container, ctx) {
  const lesson = ctx.draftLesson;
  const step = ctx.studioStep || 1;
  const activeLevelIdx = Math.min(ctx.studioLevelIdx || 0, Math.max(0, lesson.levels.length - 1));
  ctx.studioLevelIdx = activeLevelIdx;

  container.innerHTML = `
    <section class="wood-panel">
      <div class="parchment-body">
        <div class="studio-topbar">
          <div>
            <span class="ribbon-header">Lesson Studio</span>
            <span class="pill ${lesson.visibility === 'private' ? 'pill--purple' : 'pill--emerald'}" style="margin-left:10px;">
              ${lesson.visibility === 'private' ? 'Private (' + escapeHtml(lesson.accessCode) + ')' : 'Public Lesson'}
            </span>
          </div>

          <div class="studio-steps" role="tablist" aria-label="Lesson builder steps">
            <button type="button" class="studio-step-btn ${step === 1 ? 'is-active' : ''}" data-step="1">
              <span class="step-num">1</span> Details &amp; Media
            </button>
            <button type="button" class="studio-step-btn ${step === 2 ? 'is-active' : ''}" data-step="2">
              <span class="step-num">2</span> Map &amp; Levels (${lesson.levelCount})
            </button>
            <button type="button" class="studio-step-btn ${step === 3 ? 'is-active' : ''}" data-step="3">
              <span class="step-num">3</span> Level Questions &amp; Tiles
            </button>
          </div>

          <div class="hero-cta-row">
            <button type="button" id="studio-preview-btn" class="btn btn--ivory btn--sm">Preview &amp; Play</button>
            <button type="button" id="studio-export-btn" class="btn btn--ivory btn--sm">Export JSON</button>
            <button type="button" id="studio-save-btn" class="btn btn--emerald">Save Lesson</button>
          </div>
        </div>

        <div id="studio-step-body"></div>
      </div>
    </section>
  `;

  // Topbar bindings
  container.querySelectorAll('.studio-step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.studioStep = Number(btn.dataset.step);
      renderLessonStudio(container, ctx);
    });
  });

  container.querySelector('#studio-save-btn').addEventListener('click', async () => {
    if (!lesson.title.trim()) {
      ctx.toast('Please enter a lesson title first.');
      return;
    }
    if (lesson.visibility === 'private' && !lesson.accessPassword.trim()) {
      ctx.toast('Private lessons need a password for students to unlock.');
      ctx.studioStep = 1;
      renderLessonStudio(container, ctx);
      return;
    }
    try {
      const saved = await saveLesson(lesson);
      ctx.draftLesson = structuredClone(saved);
      ctx.toast(`Saved "${saved.title}" to your account!`);
    } catch (err) {
      ctx.toast(err.message || 'Could not save lesson.');
    }
  });

  container.querySelector('#studio-preview-btn').addEventListener('click', async () => {
    await saveLesson(lesson);
    ctx.openLessonViewer(structuredClone(lesson));
  });

  container.querySelector('#studio-export-btn').addEventListener('click', () => {
    triggerLessonDownload(lesson);
    ctx.toast('Exported .syntaxlesson.json package for APK!');
  });

  const body = container.querySelector('#studio-step-body');
  if (step === 1) renderStep1Details(body, container, ctx);
  else if (step === 2) renderStep2Map(body, container, ctx);
  else renderStep3Questions(body, container, ctx);
}

/* ==========================================================================
   STEP 1: Lesson Details, Public/Private Access, Google Drive Media Embed
   ========================================================================== */
function renderStep1Details(body, root, ctx) {
  const lesson = ctx.draftLesson;
  const isPrivate = lesson.visibility === 'private';

  body.innerHTML = `
    <div class="studio-grid-2">
      <div style="display:flex; flex-direction:column; gap:14px;">
        <h2 style="margin:0; font-family:var(--font-display); font-size:26px;">1. Lesson Information &amp; Visibility</h2>

        <div class="field-group">
          <label class="field-label" for="ls-title">Lesson Title</label>
          <input id="ls-title" class="input" value="${escapeHtml(lesson.title)}" placeholder="e.g., Grade 7 Clauses Adventure" />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="field-group">
            <label class="field-label" for="ls-subject">Subject / Topic</label>
            <input id="ls-subject" class="input" value="${escapeHtml(lesson.subject)}" placeholder="English — Sentence Structure" />
          </div>
          <div class="field-group">
            <label class="field-label" for="ls-grade">Grade Level</label>
            <input id="ls-grade" class="input" value="${escapeHtml(lesson.gradeLevel)}" placeholder="Grade 7" />
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="ls-teacher">Teacher Name</label>
          <input id="ls-teacher" class="input" value="${escapeHtml(lesson.teacherName)}" placeholder="Ms. Elena Reyes" />
        </div>

        <div class="field-group">
          <label class="field-label" for="ls-desc">Short Description</label>
          <textarea id="ls-desc" class="textarea" placeholder="What will students learn in this adventure?">${escapeHtml(lesson.description)}</textarea>
        </div>

        <div class="tray-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <div>
              <strong style="font-family:var(--font-display); font-size:20px; color:#FFE88A;">Lesson Access &amp; Privacy</strong>
              <div style="font-size:12.5px; color:#CBD5E1;">Choose whether students browse it publicly or unlock it with a secret code &amp; password.</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn--sm ${!isPrivate ? 'btn--emerald' : 'btn--slate'}" data-vis="public">Public Lesson</button>
              <button type="button" class="btn btn--sm ${isPrivate ? 'btn--gold' : 'btn--slate'}" data-vis="private">Private (Code + Pass)</button>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div class="field-group">
              <label class="field-label" for="ls-code">Lesson Code</label>
              <div style="display:flex; gap:6px;">
                <input id="ls-code" class="input input--dark input--mono" value="${escapeHtml(lesson.accessCode)}" placeholder="STX-7EMR" />
                <button type="button" id="btn-regen-code" class="btn btn--ivory btn--sm" title="Generate random code">New</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="ls-pass">${isPrivate ? 'Student Password (Required)' : 'Password (Only for Private)'}</label>
              <input id="ls-pass" class="input input--dark input--mono" value="${escapeHtml(lesson.accessPassword || '')}" placeholder="${isPrivate ? 'e.g., meadow2026' : 'Not required for public'}" ${!isPrivate ? 'disabled' : ''} />
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:14px;">
        <h2 style="margin:0; font-family:var(--font-display); font-size:26px;">Lesson Video or PowerPoint (Google Drive)</h2>
        <p class="helper-text" style="margin:-6px 0 0;">
          Paste a <strong>Google Drive share link</strong>, Google Slides URL, YouTube video, or PowerPoint link. Students view it directly inside the app so zero server storage is used!
        </p>

        <div style="display:grid; grid-template-columns:160px 1fr; gap:10px;">
          <div class="field-group">
            <label class="field-label" for="ls-media-type">Resource Type</label>
            <select id="ls-media-type" class="select">
              <option value="video" ${lesson.mediaType === 'video' ? 'selected' : ''}>Video (Drive / YT)</option>
              <option value="ppt" ${lesson.mediaType === 'ppt' ? 'selected' : ''}>PowerPoint / Slides</option>
              <option value="none" ${lesson.mediaType === 'none' ? 'selected' : ''}>No Media</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="ls-media-title">Resource Title</label>
            <input id="ls-media-title" class="input" value="${escapeHtml(lesson.mediaTitle || '')}" placeholder="e.g., Clauses Video Lecture" />
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="ls-media-url">Google Drive / Video / PowerPoint Link</label>
          <input id="ls-media-url" class="input" value="${escapeHtml(lesson.mediaUrl || '')}" placeholder="https://drive.google.com/file/d/.../view?usp=sharing" />
          <span class="helper-text">Tip: In Google Drive, set sharing to "Anyone with the link can view" and paste the link here — we auto-convert it for in-app playback.</span>
        </div>

        <div id="ls-media-preview">
          ${renderMediaPlayerHTML(lesson.mediaUrl, lesson.mediaType, lesson.mediaTitle || lesson.title)}
        </div>

        <div class="tray-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <div>
              <strong style="font-family:var(--font-display); font-size:20px; color:#FFE88A;">Images, Assets &amp; Custom Icons</strong>
              <div style="font-size:12.5px; color:#CBD5E1;">Upload a lesson cover image, diagrams/assets for questions, or custom tile icons.</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <label class="btn btn--ivory btn--sm" for="ls-cover-upload">Upload Cover</label>
              <input id="ls-cover-upload" type="file" accept="image/*" hidden />
              <label class="btn btn--gold btn--sm" for="ls-asset-upload">+ Upload Image / Asset</label>
              <input id="ls-asset-upload" type="file" accept="image/*" multiple hidden />
              <label class="btn btn--emerald btn--sm" for="ls-icon-upload">+ Upload Custom Icon</label>
              <input id="ls-icon-upload" type="file" accept="image/*" hidden />
            </div>
          </div>

          ${lesson.coverImage ? `
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px; background:rgba(0,0,0,0.22); padding:8px 10px; border-radius:12px;">
              <img src="${lesson.coverImage}" alt="Lesson cover" style="width:88px; height:52px; object-fit:cover; border-radius:8px; border:2px solid #F2D07B;" />
              <div style="flex:1; font-size:12.5px; color:#FFF6DC;"><strong>Custom Cover Thumbnail</strong><br/>Shown in Lessons Corner &amp; app preview.</div>
              <button type="button" id="ls-cover-remove" class="btn btn--danger btn--sm">Remove</button>
            </div>
          ` : ''}

          ${Array.isArray(lesson.assets) && lesson.assets.length > 0 ? `
            <div style="font-size:12px; color:#FFE88A; font-weight:700; margin-bottom:6px;">Uploaded Lesson Assets (${lesson.assets.length})</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
              ${lesson.assets.map((a, idx) => `
                <div style="position:relative; width:74px; background:rgba(0,0,0,0.28); border:1px solid rgba(255,255,255,0.2); border-radius:10px; padding:4px; text-align:center;">
                  <img src="${a.src}" alt="${escapeHtml(a.name)}" style="width:64px; height:48px; object-fit:cover; border-radius:6px; display:block; margin:0 auto 3px;" />
                  <div style="font-size:10px; color:#E2E8F0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(a.name)}</div>
                  <button type="button" data-del-asset="${idx}" title="Remove asset" style="position:absolute; top:-6px; right:-6px; width:20px; height:20px; border-radius:50%; border:none; background:#DC2626; color:#fff; font-weight:800; cursor:pointer; line-height:1;">&times;</button>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${getCustomIcons().length > 0 ? `
            <div style="font-size:12px; color:#FFE88A; font-weight:700; margin-bottom:6px;">Custom Tile Icons Library (${getCustomIcons().length})</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${getCustomIcons().slice(0, 12).map((ic) => `
                <div title="${escapeHtml(ic.name)}" style="width:38px; height:38px; border-radius:9px; background:rgba(255,255,255,0.14); border:1px solid rgba(255,255,255,0.25); display:flex; align-items:center; justify-content:center; padding:4px;">
                  <img src="${ic.src}" alt="${escapeHtml(ic.name)}" style="width:28px; height:28px; object-fit:contain;" />
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div style="display:flex; justify-content:flex-end; margin-top:8px;">
          <button type="button" id="btn-next-step2" class="btn btn--emerald btn--lg">Next: Choose Adventure Map &rarr;</button>
        </div>
      </div>
    </div>
  `;

  body.querySelector('#ls-title').addEventListener('input', (e) => { lesson.title = e.target.value; });
  body.querySelector('#ls-subject').addEventListener('input', (e) => { lesson.subject = e.target.value; });
  body.querySelector('#ls-grade').addEventListener('input', (e) => { lesson.gradeLevel = e.target.value; });
  body.querySelector('#ls-teacher').addEventListener('input', (e) => { lesson.teacherName = e.target.value; });
  body.querySelector('#ls-desc').addEventListener('input', (e) => { lesson.description = e.target.value; });
  body.querySelector('#ls-code').addEventListener('input', (e) => { lesson.accessCode = e.target.value.toUpperCase(); });
  body.querySelector('#ls-pass').addEventListener('input', (e) => { lesson.accessPassword = e.target.value; });

  body.querySelector('#btn-regen-code').addEventListener('click', () => {
    lesson.accessCode = generateLessonCode();
    body.querySelector('#ls-code').value = lesson.accessCode;
  });

  body.querySelectorAll('[data-vis]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lesson.visibility = btn.dataset.vis;
      if (lesson.visibility === 'private' && !lesson.accessPassword) {
        lesson.accessPassword = 'class' + Math.floor(100 + Math.random() * 900);
      }
      renderLessonStudio(root, ctx);
    });
  });

  const refreshMedia = () => {
    body.querySelector('#ls-media-preview').innerHTML = renderMediaPlayerHTML(
      lesson.mediaUrl,
      lesson.mediaType,
      lesson.mediaTitle || lesson.title
    );
  };

  body.querySelector('#ls-media-type').addEventListener('change', (e) => {
    lesson.mediaType = e.target.value;
    if (lesson.mediaType === 'none') lesson.mediaUrl = '';
    refreshMedia();
  });
  body.querySelector('#ls-media-title').addEventListener('input', (e) => { lesson.mediaTitle = e.target.value; });
  body.querySelector('#ls-media-url').addEventListener('input', (e) => {
    lesson.mediaUrl = e.target.value.trim();
    refreshMedia();
  });

  body.querySelector('#ls-cover-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await processUploadedAssetFile(file, 800);
      lesson.coverImage = asset.src;
      ctx.toast('Uploaded custom lesson cover image!');
      renderLessonStudio(root, ctx);
    } catch (err) {
      ctx.toast(err.message || 'Could not upload cover image.');
    }
  });

  body.querySelector('#ls-cover-remove')?.addEventListener('click', () => {
    lesson.coverImage = '';
    renderLessonStudio(root, ctx);
  });

  body.querySelector('#ls-asset-upload')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    lesson.assets = Array.isArray(lesson.assets) ? lesson.assets : [];
    let added = 0;
    for (const file of files) {
      try {
        const asset = await processUploadedAssetFile(file, 960);
        lesson.assets.unshift(asset);
        added++;
      } catch (err) {
        ctx.toast(err.message || `Skipped ${file.name}`);
      }
    }
    if (added > 0) {
      ctx.toast(`Uploaded ${added} image asset${added > 1 ? 's' : ''} — ready to attach to questions!`);
      renderLessonStudio(root, ctx);
    }
  });

  body.querySelectorAll('[data-del-asset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delAsset);
      if (Array.isArray(lesson.assets)) lesson.assets.splice(idx, 1);
      renderLessonStudio(root, ctx);
    });
  });

  body.querySelector('#ls-icon-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await processUploadedIconFile(file);
      ctx.toast('Custom tile icon saved! Pick it in Step 3 under Color & Icon.');
      renderLessonStudio(root, ctx);
    } catch (err) {
      ctx.toast(err.message || 'Could not upload custom icon.');
    }
  });

  body.querySelector('#btn-next-step2').addEventListener('click', () => {
    ctx.studioStep = 2;
    renderLessonStudio(root, ctx);
  });
}

/* ==========================================================================
   STEP 2: 6 Adventure Maps + Dynamic Level Count Following APK Road Path
   ========================================================================== */
function renderStep2Map(body, root, ctx) {
  const lesson = ctx.draftLesson;
  const activeLvl = lesson.levels[ctx.studioLevelIdx] || lesson.levels[0];

  body.innerHTML = `
    <div class="studio-grid-2">
      <div style="display:flex; flex-direction:column; gap:16px;">
        <div>
          <h2 style="margin:0 0 4px; font-family:var(--font-display); font-size:26px;">2. Select Adventure Map (6 Worlds)</h2>
          <p class="helper-text" style="margin:0;">Every map automatically traces level nodes along its winding road path just like the SYNTAXTILES APK.</p>
        </div>

        <div class="map-picker-grid">
          ${ADVENTURE_MAPS.map((m) => `
            <button type="button" class="map-option-card ${lesson.mapId === m.id ? 'is-selected' : ''}" data-map-id="${m.id}">
              <img class="map-option-thumb" src="${m.image}" alt="${escapeHtml(m.name)}" />
              <div class="map-option-info">
                <strong>${escapeHtml(m.name)}</strong>
                <span>${escapeHtml(m.subtitle)}</span>
              </div>
            </button>
          `).join('')}
        </div>

        <div class="tray-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px;">
            <div>
              <strong style="font-family:var(--font-display); font-size:21px; color:#FFE88A;">Number of Levels on Path</strong>
              <div style="font-size:12.5px; color:#CBD5E1;">Adjust from 1 to 30 levels — nodes dynamically distribute from Start to Summit!</div>
            </div>
            <span id="lvl-count-badge" class="pill pill--gold" style="font-family:var(--font-mono); font-size:16px; padding:5px 14px;">
              ${lesson.levelCount} Levels
            </span>
          </div>

          <div style="display:flex; align-items:center; gap:12px;">
            <button type="button" id="lvl-minus" class="btn btn--ivory btn--sm">&minus;</button>
            <input id="lvl-slider" type="range" min="1" max="30" value="${lesson.levelCount}" style="flex:1; accent-color:#F59E0B;" aria-label="Number of levels" />
            <button type="button" id="lvl-plus" class="btn btn--ivory btn--sm">+</button>
          </div>
        </div>

        <div class="tile-designer-strip" style="justify-content:space-between;">
          <div>
            <strong style="font-family:var(--font-display); font-size:19px;">Selected: Level ${activeLvl.number} &mdash; ${escapeHtml(activeLvl.title)}</strong>
            <div class="helper-text">${activeLvl.questions.length} question(s) configured. Click any node on the map to select it.</div>
          </div>
          <button type="button" id="btn-edit-selected-lvl" class="btn btn--emerald">
            Edit Level ${activeLvl.number} Questions &rarr;
          </button>
        </div>
      </div>

      <div>
        <div id="studio-live-map"></div>
      </div>
    </div>
  `;

  const mapHost = body.querySelector('#studio-live-map');
  const drawMap = () => {
    renderAdventureMap(mapHost, {
      mapId: lesson.mapId,
      levelCount: lesson.levelCount,
      levels: lesson.levels,
      activeLevelIndex: ctx.studioLevelIdx,
      mode: 'builder',
      onSelectLevel: (idx) => {
        ctx.studioLevelIdx = idx;
        renderStep2Map(body, root, ctx);
      }
    });
  };
  drawMap();

  body.querySelectorAll('.map-option-card').forEach((card) => {
    card.addEventListener('click', () => {
      lesson.mapId = card.dataset.mapId;
      renderStep2Map(body, root, ctx);
    });
  });

  const updateCount = (val) => {
    syncLessonLevels(lesson, val);
    if (ctx.studioLevelIdx >= lesson.levels.length) {
      ctx.studioLevelIdx = lesson.levels.length - 1;
    }
    renderLessonStudio(root, ctx);
  };

  body.querySelector('#lvl-slider').addEventListener('input', (e) => {
    const val = Number(e.target.value);
    syncLessonLevels(lesson, val);
    body.querySelector('#lvl-count-badge').textContent = `${val} Levels`;
    if (ctx.studioLevelIdx >= lesson.levels.length) ctx.studioLevelIdx = lesson.levels.length - 1;
    drawMap();
  });
  body.querySelector('#lvl-slider').addEventListener('change', (e) => updateCount(Number(e.target.value)));
  body.querySelector('#lvl-minus').addEventListener('click', () => updateCount(lesson.levelCount - 1));
  body.querySelector('#lvl-plus').addEventListener('click', () => updateCount(lesson.levelCount + 1));

  body.querySelector('#btn-edit-selected-lvl').addEventListener('click', () => {
    ctx.studioStep = 3;
    renderLessonStudio(root, ctx);
  });
}

/* ==========================================================================
   STEP 3: Google Form-Style Game Level & Custom Tile Designer
   ========================================================================== */
function renderStep3Questions(body, root, ctx) {
  const lesson = ctx.draftLesson;
  const lvlIdx = ctx.studioLevelIdx;
  const level = lesson.levels[lvlIdx];
  const map = getMapById(lesson.mapId);

  body.innerHTML = `
    <div class="level-builder-layout">
      <aside class="level-sidebar" aria-label="Lesson levels">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <strong style="font-family:var(--font-display); font-size:19px;">${escapeHtml(map.name)}</strong>
          <span class="pill pill--gold">${lesson.levels.length} Lvls</span>
        </div>
        ${lesson.levels
          .map(
            (l, i) => `
          <button type="button" class="level-pill-item ${i === lvlIdx ? 'is-active' : ''}" data-lvl-idx="${i}">
            <span style="font-family:var(--font-display); font-size:16px;">${l.number}. ${escapeHtml(l.title)}</span>
            <span class="pill ${i === lvlIdx ? 'pill--gold' : 'pill--slate'}">${l.questions.length}Q</span>
          </button>
        `
          )
          .join('')}
      </aside>

      <div>
        <div class="tile-designer-strip" style="margin-top:0; margin-bottom:18px; display:grid; grid-template-columns:1.2fr 1fr 130px; gap:12px;">
          <div class="field-group">
            <label class="field-label">Level ${level.number} Title</label>
            <input id="lvl-title-in" class="input" value="${escapeHtml(level.title)}" placeholder="e.g., Village Gate: Clauses" />
          </div>
          <div class="field-group">
            <label class="field-label">Subtitle / Learning Goal</label>
            <input id="lvl-sub-in" class="input" value="${escapeHtml(level.subtitle || '')}" placeholder="e.g., Spot independent clauses" />
          </div>
          <div class="field-group">
            <label class="field-label">Timer (sec)</label>
            <input id="lvl-time-in" type="number" min="30" max="600" class="input input--mono" value="${level.timeLimitSec || 120}" />
          </div>
        </div>

        <div id="questions-list">
          ${level.questions.map((q, qIdx) => renderQuestionFormCard(q, qIdx, level.questions.length)).join('')}
        </div>

        <div class="tray-box" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
          <strong style="font-family:var(--font-display); font-size:20px; color:#FFE88A;">+ Add Question to Level ${level.number}:</strong>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${QUESTION_TYPES.map(
              (qt) => `<button type="button" class="btn btn--ivory btn--sm" data-add-q="${qt.id}">+ ${qt.label}</button>`
            ).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  // Sidebar level switch
  body.querySelectorAll('[data-lvl-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.studioLevelIdx = Number(btn.dataset.lvlIdx);
      renderStep3Questions(body, root, ctx);
    });
  });

  // Level metadata
  body.querySelector('#lvl-title-in').addEventListener('input', (e) => {
    level.title = e.target.value;
    const pill = body.querySelector(`[data-lvl-idx="${lvlIdx}"] span`);
    if (pill) pill.textContent = `${level.number}. ${level.title}`;
  });
  body.querySelector('#lvl-sub-in').addEventListener('input', (e) => { level.subtitle = e.target.value; });
  body.querySelector('#lvl-time-in').addEventListener('input', (e) => { level.timeLimitSec = Number(e.target.value) || 120; });

  // Add new question
  body.querySelectorAll('[data-add-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      level.questions.push(createEmptyQuestion(btn.dataset.addQ, level.questions.length + 1));
      renderStep3Questions(body, root, ctx);
    });
  });

  // Bind question card events
  level.questions.forEach((q, qIdx) => {
    const card = body.querySelector(`[data-q-card="${qIdx}"]`);
    if (!card) return;

    card.querySelector('[data-q-type]').addEventListener('change', (e) => {
      const replacement = createEmptyQuestion(e.target.value, qIdx + 1);
      replacement.prompt = q.prompt || replacement.prompt;
      replacement.sentence = q.sentence || replacement.sentence;
      replacement.explanation = q.explanation || '';
      level.questions[qIdx] = replacement;
      renderStep3Questions(body, root, ctx);
    });

    card.querySelector('[data-q-prompt]').addEventListener('input', (e) => { q.prompt = e.target.value; });
    card.querySelector('[data-q-sentence]').addEventListener('input', (e) => { q.sentence = e.target.value; });
    card.querySelector('[data-q-explain]').addEventListener('input', (e) => { q.explanation = e.target.value; });
    card.querySelector('[data-q-points]').addEventListener('input', (e) => { q.points = Number(e.target.value) || 10; });

    card.querySelector('[data-q-img-upload]')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const asset = await processUploadedAssetFile(file, 960);
        q.imageUrl = asset.src;
        lesson.assets = Array.isArray(lesson.assets) ? lesson.assets : [];
        if (!lesson.assets.some((a) => a.src === asset.src)) lesson.assets.unshift(asset);
        ctx.toast('Attached image to question!');
        renderStep3Questions(body, root, ctx);
      } catch (err) {
        ctx.toast(err.message || 'Could not upload question image.');
      }
    });

    card.querySelector('[data-q-img-pick]')?.addEventListener('change', (e) => {
      q.imageUrl = e.target.value || '';
      renderStep3Questions(body, root, ctx);
    });

    card.querySelector('[data-q-img-clear]')?.addEventListener('click', () => {
      q.imageUrl = '';
      renderStep3Questions(body, root, ctx);
    });

    card.querySelector('[data-q-action="dup"]')?.addEventListener('click', () => {
      const clone = structuredClone(q);
      clone.id = generateId('q');
      level.questions.splice(qIdx + 1, 0, clone);
      renderStep3Questions(body, root, ctx);
    });

    card.querySelector('[data-q-action="del"]')?.addEventListener('click', () => {
      if (level.questions.length <= 1) {
        ctx.toast('Each level needs at least 1 question.');
        return;
      }
      level.questions.splice(qIdx, 1);
      renderStep3Questions(body, root, ctx);
    });

    card.querySelector('[data-q-action="up"]')?.addEventListener('click', () => {
      if (qIdx === 0) return;
      [level.questions[qIdx - 1], level.questions[qIdx]] = [level.questions[qIdx], level.questions[qIdx - 1]];
      renderStep3Questions(body, root, ctx);
    });

    card.querySelector('[data-q-action="down"]')?.addEventListener('click', () => {
      if (qIdx >= level.questions.length - 1) return;
      [level.questions[qIdx + 1], level.questions[qIdx]] = [level.questions[qIdx], level.questions[qIdx + 1]];
      renderStep3Questions(body, root, ctx);
    });

    // Bind type-specific controls
    bindQuestionTypeControls(card, q, () => renderStep3Questions(body, root, ctx), ctx);
  });
}

function renderQuestionFormCard(q, qIdx, total) {
  return `
    <article class="question-form-card" data-q-card="${qIdx}">
      <div class="question-card-header">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="pill pill--emerald" style="font-family:var(--font-mono); font-size:13px;">Question ${qIdx + 1}</span>
          <select class="select" style="width:auto; padding:7px 12px; font-weight:700;" data-q-type aria-label="Question type">
            ${QUESTION_TYPES.map((qt) => `<option value="${qt.id}" ${q.type === qt.id ? 'selected' : ''}>${qt.label}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <label class="helper-text" style="display:inline-flex; align-items:center; gap:5px; margin-right:4px;">
            Points:
            <input type="number" min="1" max="100" class="input input--mono" style="width:66px; padding:6px 8px;" data-q-points value="${q.points || 10}" />
          </label>
          <button type="button" class="btn btn--ivory btn--sm" data-q-action="up" ${qIdx === 0 ? 'disabled' : ''} title="Move up">&uarr;</button>
          <button type="button" class="btn btn--ivory btn--sm" data-q-action="down" ${qIdx === total - 1 ? 'disabled' : ''} title="Move down">&darr;</button>
          <button type="button" class="btn btn--ivory btn--sm" data-q-action="dup">Duplicate</button>
          <button type="button" class="btn btn--danger btn--sm" data-q-action="del">Remove</button>
        </div>
      </div>

      <!-- SECTION 1: QUESTION PROMPT -->
      <div class="q-section q-section--prompt">
        <div class="q-section-title">
          <h3><span class="q-step-dot q-step-dot--prompt">1</span> Question Prompt</h3>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
          <div class="field-group">
            <label class="field-label">Question / Instruction</label>
            <input class="input" data-q-prompt value="${escapeHtml(q.prompt)}" placeholder="Ask students a clear question..." />
          </div>
          <div class="field-group">
            <label class="field-label">Reference Sentence (Optional)</label>
            <input class="input" data-q-sentence value="${escapeHtml(q.sentence || '')}" placeholder="e.g., Although it rained, we played." />
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:10px; padding-top:10px; border-top:1px dashed rgba(94,48,17,0.2);">
          <label class="btn btn--ivory btn--sm" style="cursor:pointer;">
            + Upload Question Image / Asset
            <input type="file" accept="image/*" data-q-img-upload hidden />
          </label>
          ${q.imageUrl ? `
            <img src="${q.imageUrl}" alt="Question visual" style="height:44px; max-width:96px; object-fit:cover; border-radius:8px; border:2px solid #8A5226;" />
            <button type="button" class="btn btn--danger btn--sm" data-q-img-clear>Remove Image</button>
          ` : '<span class="helper-text">Optional: attach a diagram, comic panel, or picture prompt.</span>'}
        </div>
      </div>

      <!-- SECTION 2: ANSWERS & CUSTOM TILES -->
      <div class="q-section q-section--answers">
        ${renderQuestionTypeEditor(q, qIdx)}
      </div>

      <!-- SECTION 3: JUSTIFICATION (Matches SYNTAXTILES Justification Stage) -->
      <div class="q-section q-section--justification">
        <div class="q-section-title">
          <h3><span class="q-step-dot q-step-dot--justify">3</span> Justification &amp; Explanation</h3>
          <span class="pill pill--gold">Shown after student answers</span>
        </div>
        <div class="field-group">
          <label class="field-label">Why is the answer correct?</label>
          <textarea class="textarea" style="min-height:62px;" data-q-explain placeholder="Write a clear explanation so students understand the grammar rule...">${escapeHtml(q.explanation || '')}</textarea>
        </div>
      </div>
    </article>
  `;
}

function renderVisualTileRow(tile, prefix, { answerColHTML = '', deleteBtnHTML = '', isCorrectRow = false } = {}) {
  const currentHex = resolveTileHex(tile.texture);
  const customIcons = getCustomIcons();
  const allIcons = [...TILE_ICONS, ...customIcons];

  return `
    <div class="answer-row-card ${isCorrectRow ? 'is-correct-row' : ''}" data-tile-row="${prefix}">
      <div class="answer-row-main">
        <div style="display:flex; justify-content:center; cursor:pointer;" data-tile-toggle-style="${prefix}" title="Click to customize tile color & icon">
          <div data-tile-preview="${prefix}">
            ${renderGameTileHTML({ text: tile.text, texture: tile.texture, icon: tile.icon, size: 'sm' })}
          </div>
        </div>

        <div class="field-group">
          <input class="input" data-tile-text="${prefix}" value="${escapeHtml(tile.text)}" placeholder="Type text shown on tile..." aria-label="Tile text" />
        </div>

        <div>
          <button type="button" class="btn btn--ivory btn--sm" style="width:100%;" data-tile-toggle-style="${prefix}">
            Color &amp; Icon
          </button>
        </div>

        <div>${answerColHTML}</div>

        <div style="display:flex; justify-content:flex-end;">${deleteBtnHTML}</div>
      </div>

      <div class="tile-style-drawer" data-tile-drawer="${prefix}">
        <div>
          <div class="field-label" style="margin-bottom:7px;">Tile Color (Pick a swatch or any custom color)</div>
          <div class="color-swatch-row">
            ${TILE_COLORS.map(
              (c) => `
              <button type="button"
                      class="color-swatch-btn ${currentHex.toLowerCase() === c.hex.toLowerCase() && !String(tile.texture).startsWith('official_') ? 'is-selected' : ''}"
                      style="background:${c.hex};"
                      data-color-pick="${prefix}"
                      data-color-val="${c.id}"
                      title="${escapeHtml(c.name)}"
                      aria-label="${escapeHtml(c.name)}"></button>
            `
            ).join('')}
          </div>
          <div class="field-label" style="margin:10px 0 6px;">Or Pick an Official SYNTAXTILES Tile (Clauses, Components &amp; Structures)</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${OFFICIAL_TILES.map(
              (ot) => `
              <button type="button"
                      class="icon-pick-btn ${tile.texture === ot.id ? 'is-selected' : ''}"
                      style="width:46px; height:46px; padding:3px;"
                      data-color-pick="${prefix}"
                      data-color-val="${ot.id}"
                      title="${escapeHtml(ot.group + ': ' + ot.name)}">
                <img src="${ot.img}" alt="${escapeHtml(ot.name)}" style="width:100%; height:100%; object-fit:contain;" />
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; flex-wrap:wrap;">
            <span class="field-label">Top Icon (Select or upload your own)</span>
            <label class="btn btn--gold btn--sm" style="cursor:pointer;">
              + Upload Custom Icon
              <input type="file" accept="image/*" hidden data-icon-upload="${prefix}" />
            </label>
          </div>
          <div class="icon-picker-grid">
            ${allIcons
              .map((ic) => {
                const isSelected = (tile.icon || 'none') === ic.id;
                let inner = '<span style="font-size:11px; font-weight:700; color:#64748B;">None</span>';
                if (ic.type === 'img') inner = `<img src="${ic.src}" alt="${escapeHtml(ic.name)}" />`;
                else if (ic.type === 'svg') inner = ic.svg;
                return `
                  <button type="button"
                          class="icon-pick-btn ${isSelected ? 'is-selected' : ''}"
                          data-icon-pick="${prefix}"
                          data-icon-val="${escapeHtml(ic.id)}"
                          title="${escapeHtml(ic.name)}">
                    ${inner}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderQuestionTypeEditor(q, qIdx) {
  if (q.type === 'multiple_choice') {
    const opts = q.options || [];
    return `
      <div class="q-section-title">
        <h3><span class="q-step-dot q-step-dot--answers">2</span> Answer Choices &amp; Correct Key</h3>
        <button type="button" class="btn btn--emerald btn--sm" data-mc-add>+ Add Choice Tile</button>
      </div>
      <div class="answer-table-head">
        <span>Tile Preview</span>
        <span>Choice Text</span>
        <span>Customize</span>
        <span>Answer</span>
        <span></span>
      </div>
      ${opts
        .map((opt, oIdx) =>
          renderVisualTileRow(opt, `mc_${oIdx}`, {
            isCorrectRow: Boolean(opt.isCorrect),
            answerColHTML: `
              <button type="button" class="answer-toggle-pill ${opt.isCorrect ? 'is-correct' : ''}" data-mc-correct="${oIdx}">
                ${opt.isCorrect ? '✓ Correct Answer' : 'Mark Answer'}
              </button>
            `,
            deleteBtnHTML: `<button type="button" class="btn btn--danger btn--sm" data-mc-del="${oIdx}" title="Remove choice">&times;</button>`
          })
        )
        .join('')}
    `;
  }

  if (q.type === 'identification') {
    const showcase = q.showcaseTile || createEmptyTile({ text: 'Answer', texture: '#EAB308', icon: 'book' });
    q.showcaseTile = showcase;
    return `
      <div class="q-section-title">
        <h3><span class="q-step-dot q-step-dot--answers">2</span> Correct Answer &amp; Prompt Tile</h3>
      </div>
      <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:14px; margin-bottom:14px;">
        <div class="field-group">
          <label class="field-label">Accepted Answer(s) — Comma-separated</label>
          <input class="input input--mono" style="border-color:#22C55E; background:#F0FDF4;" data-id-answers value="${escapeHtml((q.correctAnswers || []).join(', '))}" placeholder="e.g., prepares, cooks" />
        </div>
        <div class="field-group">
          <label class="field-label">Student Hint (Optional)</label>
          <input class="input" data-id-hint value="${escapeHtml(q.hint || '')}" placeholder="Give a gentle clue..." />
        </div>
      </div>
      <div class="field-label" style="margin-bottom:6px;">Prompt Badge Tile (Shown above the answer box)</div>
      ${renderVisualTileRow(showcase, 'id_showcase', {
        answerColHTML: '<span class="pill pill--emerald">Prompt Badge</span>'
      })}
    `;
  }

  if (q.type === 'drag_drop') {
    const slots = q.slots || [];
    const tiles = q.tiles || [];
    return `
      <div class="q-section-title">
        <h3><span class="q-step-dot q-step-dot--answers">2</span> Drop Slots (Answer Key) &amp; Draggable Tiles</h3>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn--ivory btn--sm" data-dd-add-slot>+ Add Slot</button>
          <button type="button" class="btn btn--emerald btn--sm" data-dd-add-tile>+ Add Tile</button>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div style="display:grid; grid-template-columns:1fr 1fr 44px; gap:10px; padding:0 4px 6px; font-size:11.5px; font-weight:700; text-transform:uppercase; color:var(--muted-ink);">
          <span>Slot / Phrase Label</span>
          <span>Correct Answer Tile Text</span>
          <span></span>
        </div>
        ${slots
          .map(
            (sl, sIdx) => `
          <div style="display:grid; grid-template-columns:1fr 1fr 44px; gap:10px; margin-bottom:8px;">
            <input class="input" data-dd-slot-label="${sIdx}" value="${escapeHtml(sl.label)}" placeholder="e.g., The archer" />
            <input class="input" style="border-color:#22C55E; background:#F0FDF4;" data-dd-slot-expect="${sIdx}" value="${escapeHtml(sl.expectedTileText)}" placeholder="e.g., Subject" />
            <button type="button" class="btn btn--danger btn--sm" data-dd-del-slot="${sIdx}">&times;</button>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="answer-table-head">
        <span>Tile Preview</span>
        <span>Draggable Tile Text</span>
        <span>Customize</span>
        <span>Role</span>
        <span></span>
      </div>
      ${tiles
        .map((t, tIdx) =>
          renderVisualTileRow(t, `dd_${tIdx}`, {
            answerColHTML: `<span class="pill pill--slate">Tile #${tIdx + 1}</span>`,
            deleteBtnHTML: `<button type="button" class="btn btn--danger btn--sm" data-dd-del-tile="${tIdx}">&times;</button>`
          })
        )
        .join('')}
    `;
  }

  if (q.type === 'true_false') {
    q.trueTile = q.trueTile || createEmptyTile({ text: 'TRUE', texture: '#15803D', icon: 'star_gold' });
    q.falseTile = q.falseTile || createEmptyTile({ text: 'FALSE', texture: '#DB2777', icon: 'none' });
    return `
      <div class="q-section-title">
        <h3><span class="q-step-dot q-step-dot--answers">2</span> True / False Tiles &amp; Answer Key</h3>
      </div>
      <div class="answer-table-head">
        <span>Tile Preview</span>
        <span>Button Text</span>
        <span>Customize</span>
        <span>Answer</span>
        <span></span>
      </div>
      ${renderVisualTileRow(q.trueTile, 'tf_true', {
        isCorrectRow: Boolean(q.correctBool),
        answerColHTML: `<button type="button" class="answer-toggle-pill ${q.correctBool ? 'is-correct' : ''}" data-tf-val="true">${q.correctBool ? '✓ Correct Answer' : 'Mark Answer'}</button>`
      })}
      ${renderVisualTileRow(q.falseTile, 'tf_false', {
        isCorrectRow: !q.correctBool,
        answerColHTML: `<button type="button" class="answer-toggle-pill ${!q.correctBool ? 'is-correct' : ''}" data-tf-val="false">${!q.correctBool ? '✓ Correct Answer' : 'Mark Answer'}</button>`
      })}
    `;
  }

  // tile_order
  const tiles = q.tiles || [];
  return `
    <div class="q-section-title">
      <h3><span class="q-step-dot q-step-dot--answers">2</span> Correct Tile Order (Students see them shuffled)</h3>
      <button type="button" class="btn btn--emerald btn--sm" data-to-add>+ Add Tile</button>
    </div>
    <div class="answer-table-head">
      <span>Tile Preview</span>
      <span>Tile Text</span>
      <span>Customize</span>
      <span>Answer Order</span>
      <span></span>
    </div>
    ${tiles
      .map((t, tIdx) =>
        renderVisualTileRow(t, `to_${tIdx}`, {
          isCorrectRow: true,
          answerColHTML: `<span class="pill pill--emerald" style="font-family:var(--font-mono);">Position #${tIdx + 1}</span>`,
          deleteBtnHTML: `<button type="button" class="btn btn--danger btn--sm" data-to-del="${tIdx}">&times;</button>`
        })
      )
      .join('')}
  `;
}

function bindTileEditorRow(card, prefix, tileObj, rerender, ctx) {
  const updatePreview = () => {
    const slot = card.querySelector(`[data-tile-preview="${prefix}"]`);
    if (slot) {
      slot.innerHTML = renderGameTileHTML({
        text: tileObj.text,
        texture: tileObj.texture,
        icon: tileObj.icon,
        size: 'sm'
      });
    }
  };

  card.querySelectorAll(`[data-tile-toggle-style="${prefix}"]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const drawer = card.querySelector(`[data-tile-drawer="${prefix}"]`);
      if (drawer) drawer.classList.toggle('is-open');
    });
  });

  card.querySelector(`[data-tile-text="${prefix}"]`)?.addEventListener('input', (e) => {
    tileObj.text = e.target.value;
    updatePreview();
  });

  card.querySelectorAll(`[data-color-pick="${prefix}"]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      tileObj.texture = btn.dataset.colorVal;
      card.querySelectorAll(`[data-color-pick="${prefix}"]`).forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      const customInput = card.querySelector(`[data-color-custom="${prefix}"]`);
      if (customInput) customInput.value = tileObj.texture;
      updatePreview();
    });
  });

  card.querySelector(`[data-color-custom="${prefix}"]`)?.addEventListener('input', (e) => {
    tileObj.texture = e.target.value;
    card.querySelectorAll(`[data-color-pick="${prefix}"]`).forEach((b) => b.classList.remove('is-selected'));
    updatePreview();
  });

  card.querySelectorAll(`[data-icon-pick="${prefix}"]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      tileObj.icon = btn.dataset.iconVal;
      card.querySelectorAll(`[data-icon-pick="${prefix}"]`).forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      updatePreview();
    });
  });

  card.querySelector(`[data-icon-upload="${prefix}"]`)?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const entry = await processUploadedIconFile(file);
      tileObj.icon = entry.id;
      ctx?.toast(`Uploaded custom icon "${entry.name}"!`);
      rerender();
    } catch (err) {
      ctx?.toast(err.message || 'Could not upload icon.');
    }
  });
}

function bindQuestionTypeControls(card, q, rerender, ctx) {
  if (q.type === 'multiple_choice') {
    (q.options || []).forEach((opt, i) => {
      bindTileEditorRow(card, `mc_${i}`, opt, rerender, ctx);
      card.querySelector(`[data-mc-correct="${i}"]`)?.addEventListener('click', () => {
        q.options.forEach((o, idx) => { o.isCorrect = idx === i; });
        rerender();
      });
      card.querySelector(`[data-mc-del="${i}"]`)?.addEventListener('click', () => {
        if (q.options.length <= 2) return;
        q.options.splice(i, 1);
        if (!q.options.some((o) => o.isCorrect)) q.options[0].isCorrect = true;
        rerender();
      });
    });
    card.querySelector('[data-mc-add]')?.addEventListener('click', () => {
      const palette = TILE_COLORS.map((c) => c.hex);
      q.options.push({
        id: generateId('opt'),
        text: `Option ${q.options.length + 1}`,
        texture: palette[q.options.length % palette.length],
        icon: 'none',
        isCorrect: false
      });
      rerender();
    });
  } else if (q.type === 'identification') {
    card.querySelector('[data-id-answers]')?.addEventListener('input', (e) => {
      q.correctAnswers = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
    });
    card.querySelector('[data-id-hint]')?.addEventListener('input', (e) => {
      q.hint = e.target.value;
    });
    bindTileEditorRow(card, 'id_showcase', q.showcaseTile, rerender, ctx);
  } else if (q.type === 'drag_drop') {
    (q.slots || []).forEach((sl, i) => {
      card.querySelector(`[data-dd-slot-label="${i}"]`)?.addEventListener('input', (e) => { sl.label = e.target.value; });
      card.querySelector(`[data-dd-slot-expect="${i}"]`)?.addEventListener('input', (e) => { sl.expectedTileText = e.target.value; });
      card.querySelector(`[data-dd-del-slot="${i}"]`)?.addEventListener('click', () => {
        if (q.slots.length <= 1) return;
        q.slots.splice(i, 1);
        rerender();
      });
    });
    card.querySelector('[data-dd-add-slot]')?.addEventListener('click', () => {
      q.slots.push({ id: generateId('slot'), label: `Slot ${q.slots.length + 1}`, expectedTileText: 'Tile' });
      rerender();
    });
    (q.tiles || []).forEach((t, i) => {
      bindTileEditorRow(card, `dd_${i}`, t, rerender, ctx);
      card.querySelector(`[data-dd-del-tile="${i}"]`)?.addEventListener('click', () => {
        if (q.tiles.length <= 1) return;
        q.tiles.splice(i, 1);
        rerender();
      });
    });
    card.querySelector('[data-dd-add-tile]')?.addEventListener('click', () => {
      const palette = TILE_COLORS.map((c) => c.hex);
      q.tiles.push(createEmptyTile({ text: `Tile ${q.tiles.length + 1}`, texture: palette[q.tiles.length % palette.length] }));
      rerender();
    });
  } else if (q.type === 'true_false') {
    card.querySelectorAll('[data-tf-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        q.correctBool = btn.dataset.tfVal === 'true';
        rerender();
      });
    });
    bindTileEditorRow(card, 'tf_true', q.trueTile, rerender, ctx);
    bindTileEditorRow(card, 'tf_false', q.falseTile, rerender, ctx);
  } else if (q.type === 'tile_order') {
    (q.tiles || []).forEach((t, i) => {
      bindTileEditorRow(card, `to_${i}`, t, rerender, ctx);
      card.querySelector(`[data-to-del="${i}"]`)?.addEventListener('click', () => {
        if (q.tiles.length <= 2) return;
        q.tiles.splice(i, 1);
        rerender();
      });
    });
    card.querySelector('[data-to-add]')?.addEventListener('click', () => {
      const palette = TILE_COLORS.map((c) => c.hex);
      q.tiles.push(createEmptyTile({ text: `Part ${q.tiles.length + 1}`, texture: palette[q.tiles.length % palette.length] }));
      rerender();
    });
  }
}
