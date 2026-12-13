// Interactive Student Lesson Viewer & Playable Tile Runner
// Shows embedded Google Drive Video/PowerPoint + Live Adventure Map + Playable Levels

import { getMapById } from '../maps.js';
import { renderAdventureMap } from '../mapRenderer.js';
import { renderMediaPlayerHTML } from '../media.js';
import { escapeHtml, renderGameTileHTML } from '../tiles.js';
import { triggerLessonDownload } from '../store.js';

export function renderLessonViewer(container, ctx) {
  const lesson = ctx.activeLesson;
  if (!lesson) {
    ctx.navigate('lessons');
    return;
  }

  const state = (ctx.viewerState ||= {
    lessonId: lesson.id,
    levelIdx: 0,
    questionIdx: 0,
    completedStars: {},
    levelCorrect: 0,
    showMedia: Boolean(lesson.mediaUrl)
  });

  if (state.lessonId !== lesson.id) {
    state.lessonId = lesson.id;
    state.levelIdx = 0;
    state.questionIdx = 0;
    state.completedStars = {};
    state.levelCorrect = 0;
    state.showMedia = Boolean(lesson.mediaUrl);
  }

  const map = getMapById(lesson.mapId);
  const level = lesson.levels[state.levelIdx] || lesson.levels[0];

  container.innerHTML = `
    <section class="wood-panel" style="margin-bottom:22px;">
      <div class="parchment-body">
        <div class="section-toolbar" style="margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <button type="button" id="viewer-back-btn" class="btn btn--ivory btn--sm">&larr; Back</button>
            <div>
              <h1 style="margin:0; font-family:var(--font-display); font-size:30px; line-height:1.1;">${escapeHtml(lesson.title)}</h1>
              <div class="helper-text">
                By <strong>${escapeHtml(lesson.teacherName || 'Teacher')}</strong> &bull; ${escapeHtml(lesson.subject)} &bull; ${escapeHtml(map.name)} (${lesson.levelCount} Levels)
              </div>
            </div>
          </div>

          <div class="hero-cta-row">
            ${
              lesson.mediaUrl
                ? `<button type="button" id="viewer-toggle-media" class="btn btn--slate btn--sm">
                    ${state.showMedia ? 'Hide' : 'Show'} ${lesson.mediaType === 'ppt' ? 'PowerPoint' : 'Lesson Video'}
                  </button>`
                : ''
            }
            <button type="button" id="viewer-download-btn" class="btn btn--gold">
              Download Pack for APK
            </button>
          </div>
        </div>

        ${
          lesson.mediaUrl && state.showMedia
            ? `<div style="margin-top:14px; max-width:860px;">
                <div style="font-family:var(--font-display); font-size:19px; margin-bottom:6px; color:var(--emerald);">
                  ${escapeHtml(lesson.mediaTitle || (lesson.mediaType === 'ppt' ? 'Lesson Presentation' : 'Lesson Video'))}
                </div>
                ${renderMediaPlayerHTML(lesson.mediaUrl, lesson.mediaType, lesson.mediaTitle || lesson.title)}
              </div>`
            : ''
        }
      </div>
    </section>

    <div class="player-grid">
      <div id="viewer-map-host"></div>

      <section class="wood-panel">
        <div class="parchment-body">
          <div id="viewer-play-stage"></div>
        </div>
      </section>
    </div>
  `;

  container.querySelector('#viewer-back-btn').addEventListener('click', () => ctx.navigate('lessons'));
  container.querySelector('#viewer-download-btn').addEventListener('click', () => {
    triggerLessonDownload(lesson);
    ctx.toast(`Downloaded "${lesson.title}" (.syntaxlesson.json)`);
  });
  container.querySelector('#viewer-toggle-media')?.addEventListener('click', () => {
    state.showMedia = !state.showMedia;
    renderLessonViewer(container, ctx);
  });

  renderAdventureMap(container.querySelector('#viewer-map-host'), {
    mapId: lesson.mapId,
    levelCount: lesson.levelCount,
    levels: lesson.levels,
    activeLevelIndex: state.levelIdx,
    completedMap: state.completedStars,
    mode: 'student',
    onSelectLevel: (idx) => {
      state.levelIdx = idx;
      state.questionIdx = 0;
      state.levelCorrect = 0;
      renderLessonViewer(container, ctx);
    }
  });

  renderPlayableLevel(container.querySelector('#viewer-play-stage'), lesson, level, state, () => {
    renderLessonViewer(container, ctx);
  });
}

function buildClassicPreviewQuestions(level) {
  const exercises = Array.isArray(level?.exercises) ? level.exercises : [];
  if (exercises.length === 0) return [];
  const ex = exercises[0];
  const out = [];
  const clauseMap = {
    independent: 'Independent Clause (IC)',
    dependent: 'Dependent Clause (DC)',
    both: 'IC + DC (Both)'
  };
  out.push({
    id: `${ex.exercise_id}_s1`,
    type: 'multiple_choice',
    prompt: 'Stage 1 • Identify the clause types in this sentence:',
    sentence: ex.sentence || '',
    points: 20,
    explanation: `Clause classification: ${clauseMap[ex.clause_answer] || ex.clause_answer}.`,
    options: [
      { id: 'ic', text: 'Independent Clause (IC)', texture: 'official_ic', icon: 'none', isCorrect: ex.clause_answer === 'independent' },
      { id: 'dc', text: 'Dependent Clause (DC)', texture: 'official_dc', icon: 'none', isCorrect: ex.clause_answer === 'dependent' },
      { id: 'both', text: 'IC + DC (Both)', texture: 'official_ic_dc', icon: 'none', isCorrect: ex.clause_answer === 'both' }
    ]
  });

  const structMap = {
    simple: 'Simple',
    compound: 'Compound',
    complex: 'Complex',
    compound_complex: 'Compound-Complex'
  };
  out.push({
    id: `${ex.exercise_id}_s3`,
    type: 'multiple_choice',
    prompt: 'Stage 3 • Identify the structural sentence type:',
    sentence: ex.sentence || '',
    points: 20,
    explanation: `Sentence structure: ${structMap[ex.structure] || ex.structure}.`,
    options: [
      { id: 'simple', text: 'Simple', texture: 'official_simple', icon: 'none', isCorrect: ex.structure === 'simple' },
      { id: 'compound', text: 'Compound', texture: 'official_compound', icon: 'none', isCorrect: ex.structure === 'compound' },
      { id: 'complex', text: 'Complex', texture: 'official_complex', icon: 'none', isCorrect: ex.structure === 'complex' },
      { id: 'compound_complex', text: 'Compound-Complex', texture: 'official_compound_complex', icon: 'none', isCorrect: ex.structure === 'compound_complex' }
    ]
  });

  const justs = Array.isArray(ex.justifications) ? ex.justifications : [];
  const colors = ['blue', 'gold', 'purple', 'teal'];
  for (const j of justs) {
    const choices = Array.isArray(j.choices) ? j.choices : [];
    if (choices.length < 2) continue;
    out.push({
      id: j.id || `${ex.exercise_id}_j${j.stage}`,
      type: 'multiple_choice',
      prompt: `Stage ${j.stage} Justification • ${j.question || 'Why is this answer correct?'}`,
      sentence: ex.sentence || '',
      points: 10,
      explanation: j.explanation || '',
      options: choices.map((c, idx) => ({
        id: c.id || `c${idx}`,
        text: c.text || '',
        texture: colors[idx % colors.length],
        icon: 'none',
        isCorrect: c.id === j.correct_choice_id
      }))
    });
  }
  return out;
}

function renderPlayableLevel(stage, lesson, level, state, rerenderAll) {
  const questions = (level.questions && level.questions.length > 0)
    ? level.questions
    : buildClassicPreviewQuestions(level);
  if (questions.length === 0) {
    stage.innerHTML = `<div class="media-empty-state"><p class="media-empty-title">No questions in this level yet.</p></div>`;
    return;
  }

  // Level Completed Summary Screen
  if (state.questionIdx >= questions.length) {
    const ratio = state.levelCorrect / questions.length;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
    state.completedStars[state.levelIdx] = Math.max(state.completedStars[state.levelIdx] || 0, stars);
    const hasNext = state.levelIdx < lesson.levels.length - 1;

    stage.innerHTML = `
      <div style="text-align:center; padding:24px 12px;">
        <span class="ribbon-header">Level ${level.number} Complete!</span>
        <div style="font-size:46px; color:#F59E0B; margin:16px 0 8px; text-shadow:0 3px 0 #B45309;">
          ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}
        </div>
        <h2 style="margin:0 0 6px; font-family:var(--font-display); font-size:28px;">${escapeHtml(level.title)}</h2>
        <p class="hero-sub" style="margin:0 auto 20px;">
          You answered <strong>${state.levelCorrect} of ${questions.length}</strong> questions accurately!
        </p>
        <div class="hero-cta-row" style="justify-content:center;">
          <button type="button" id="btn-replay-lvl" class="btn btn--ivory">Replay Level</button>
          ${hasNext ? `<button type="button" id="btn-next-lvl" class="btn btn--emerald btn--lg">Next Level &rarr;</button>` : ''}
        </div>
      </div>
    `;

    stage.querySelector('#btn-replay-lvl').addEventListener('click', () => {
      state.questionIdx = 0;
      state.levelCorrect = 0;
      rerenderAll();
    });
    stage.querySelector('#btn-next-lvl')?.addEventListener('click', () => {
      state.levelIdx += 1;
      state.questionIdx = 0;
      state.levelCorrect = 0;
      rerenderAll();
    });
    return;
  }

  const q = questions[state.questionIdx];
  const stageSlotsHTML = questions
    .map((_item, idx) => {
      const slotState =
        idx < state.questionIdx ? 'is-done' : idx === state.questionIdx ? 'is-active' : 'is-locked';
      return `
        <div class="old-stage-slot ${slotState}">
          <span class="old-stage-num">Q${idx + 1}</span>
          <span class="old-stage-state">${idx < state.questionIdx ? 'DONE' : idx === state.questionIdx ? 'ACTIVE' : 'LOCKED'}</span>
        </div>
      `;
    })
    .join('');

  stage.innerHTML = `
    <!-- Authentic Old SYNTAXTILES Wooden Top HUD -->
    <div class="old-game-hud">
      <span class="old-hud-title">LEVEL ${level.number} &bull; ROUND ${state.questionIdx + 1} / ${questions.length}</span>
      <span class="old-hud-score">★ ${state.levelCorrect * (q.points || 10)}</span>
    </div>

    <!-- Authentic Dark-Slate Recessed Question Progress Tray -->
    <div class="old-stage-tray">
      ${stageSlotsHTML}
    </div>

    <!-- Authentic Wooden-Framed Parchment Sentence & Prompt Board -->
    <div class="sentence-board" style="margin-top:14px;">
      <div class="sentence-board-inner">
        <div style="font-family:var(--font-display); font-size:21px; color:var(--wood-bevel); margin-bottom:${q.sentence ? '8px' : '0'};">
          ${escapeHtml(q.prompt || 'Solve this tile challenge!')}
        </div>
        ${q.sentence ? `<div style="font-size:18px; color:var(--parchment-ink); font-weight:600;">${escapeHtml(q.sentence)}</div>` : ''}
        ${q.imageUrl ? `<div style="margin-top:10px; text-align:center;"><img src="${escapeHtml(q.imageUrl)}" alt="Question visual" style="max-width:100%; max-height:220px; border-radius:12px; border:3px solid #8A5226; box-shadow:0 6px 14px rgba(34,15,5,0.22);" /></div>` : ''}
      </div>
    </div>

    <div id="question-interactive-area"></div>
    <div id="question-feedback-area"></div>

    <div style="display:flex; justify-content:center; gap:12px; margin-top:16px;">
      <button type="button" id="btn-check-answer" class="btn btn--emerald btn--lg">Check Answer</button>
      <button type="button" id="btn-next-question" class="btn btn--gold btn--lg" style="display:none;">
        ${state.questionIdx + 1 < questions.length ? 'Next Question →' : 'Finish Level ★'}
      </button>
    </div>
  `;

  const area = stage.querySelector('#question-interactive-area');
  const feedbackArea = stage.querySelector('#question-feedback-area');
  const checkBtn = stage.querySelector('#btn-check-answer');
  const nextBtn = stage.querySelector('#btn-next-question');

  let evaluateFn = () => ({ ok: false, msg: 'Please select an answer first.' });
  let locked = false;

  // Render interactive mechanics per question type
  if (q.type === 'multiple_choice') {
    let selectedIdx = -1;
    area.innerHTML = `
      <div class="tray-box tile-bank">
        ${(q.options || [])
          .map(
            (opt, idx) => `
          <button type="button" class="choice-tile-btn" data-mc-idx="${idx}">
            ${renderGameTileHTML({ text: opt.text, texture: opt.texture, icon: opt.icon, size: 'md' })}
          </button>
        `
          )
          .join('')}
      </div>
    `;
    area.querySelectorAll('.choice-tile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        selectedIdx = Number(btn.dataset.mcIdx);
        area.querySelectorAll('.choice-tile-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
    });
    evaluateFn = () => {
      if (selectedIdx < 0) return { ok: false, incomplete: true, msg: 'Tap a ceramic tile to choose your answer!' };
      const chosen = q.options[selectedIdx];
      const correct = q.options.find((o) => o.isCorrect);
      return chosen?.isCorrect
        ? { ok: true, msg: `Correct! "${chosen.text}" is the right tile.` }
        : { ok: false, msg: `Not quite — the correct tile is "${correct?.text || ''}".` };
    };
  } else if (q.type === 'identification') {
    const showcase = q.showcaseTile || { text: 'Answer', texture: 'gold', icon: 'book' };
    area.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:14px; padding:12px 0;">
        ${renderGameTileHTML({ text: showcase.text, texture: showcase.texture, icon: showcase.icon, size: 'md' })}
        <input id="play-id-input" class="input" style="max-width:420px; text-align:center; font-size:17px;" placeholder="Type your answer here..." autocomplete="off" />
        ${q.hint ? `<span class="helper-text">Hint: ${escapeHtml(q.hint)}</span>` : ''}
      </div>
    `;
    evaluateFn = () => {
      const raw = (area.querySelector('#play-id-input')?.value || '').trim();
      if (!raw) return { ok: false, incomplete: true, msg: 'Type your answer before checking!' };
      const accepted = (q.correctAnswers || []).map((a) => (q.caseSensitive ? a.trim() : a.trim().toLowerCase()));
      const guess = q.caseSensitive ? raw : raw.toLowerCase();
      return accepted.includes(guess)
        ? { ok: true, msg: `Spot on! "${raw}" is accepted.` }
        : { ok: false, msg: `Expected: ${(q.correctAnswers || []).join(' / ')}` };
    };
  } else if (q.type === 'true_false') {
    let chosenBool = null;
    const tTile = q.trueTile || { text: 'TRUE', texture: 'emerald', icon: 'star_gold' };
    const fTile = q.falseTile || { text: 'FALSE', texture: 'pink', icon: 'none' };
    area.innerHTML = `
      <div class="tray-box tile-bank">
        <button type="button" class="choice-tile-btn" data-tf="true">
          ${renderGameTileHTML({ text: tTile.text, texture: tTile.texture, icon: tTile.icon, size: 'lg' })}
        </button>
        <button type="button" class="choice-tile-btn" data-tf="false">
          ${renderGameTileHTML({ text: fTile.text, texture: fTile.texture, icon: fTile.icon, size: 'lg' })}
        </button>
      </div>
    `;
    area.querySelectorAll('.choice-tile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        chosenBool = btn.dataset.tf === 'true';
        area.querySelectorAll('.choice-tile-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
    });
    evaluateFn = () => {
      if (chosenBool === null) return { ok: false, incomplete: true, msg: 'Choose TRUE or FALSE first!' };
      return chosenBool === Boolean(q.correctBool)
        ? { ok: true, msg: `Correct! The statement is ${q.correctBool ? 'TRUE' : 'FALSE'}.` }
        : { ok: false, msg: `Actually, the statement is ${q.correctBool ? 'TRUE' : 'FALSE'}.` };
    };
  } else if (q.type === 'drag_drop') {
    const slots = q.slots || [];
    const tiles = q.tiles || [];
    const placements = {}; // slotIdx -> tileIdx
    let pickedTileIdx = null;

    const drawDD = () => {
      const usedSet = new Set(Object.values(placements));
      area.innerHTML = `
        <div class="drop-slots-grid">
          ${slots
            .map((sl, sIdx) => {
              const assignedIdx = placements[sIdx];
              const assignedTile = assignedIdx !== undefined ? tiles[assignedIdx] : null;
              return `
                <div class="drop-slot" data-slot-idx="${sIdx}">
                  <span class="drop-slot-label">${escapeHtml(sl.label)}</span>
                  ${
                    assignedTile
                      ? `<button type="button" class="choice-tile-btn" data-remove-slot="${sIdx}" title="Click to return tile">
                          ${renderGameTileHTML({ text: assignedTile.text, texture: assignedTile.texture, icon: assignedTile.icon, size: 'sm' })}
                        </button>`
                      : `<span style="font-size:12px; color:#94A3B8;">Drop or tap tile here</span>`
                  }
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="tray-box">
          <div style="font-size:12px; color:#CBD5E1; text-align:center; margin-bottom:4px;">
            Drag a tile into a slot above (or click a tile, then click a slot)
          </div>
          <div class="tile-bank" style="padding:10px 6px;">
            ${tiles
              .map((t, tIdx) => {
                if (usedSet.has(tIdx)) return '';
                return `
                  <div class="choice-tile-btn ${pickedTileIdx === tIdx ? 'is-selected' : ''}" data-drag-tile="${tIdx}">
                    ${renderGameTileHTML({ text: t.text, texture: t.texture, icon: t.icon, size: 'sm', draggable: true })}
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;

      area.querySelectorAll('[data-drag-tile]').forEach((el) => {
        const tIdx = Number(el.dataset.dragTile);
        el.addEventListener('dragstart', (e) => {
          if (locked) return;
          e.dataTransfer.setData('text/plain', String(tIdx));
          pickedTileIdx = tIdx;
        });
        el.addEventListener('click', () => {
          if (locked) return;
          pickedTileIdx = pickedTileIdx === tIdx ? null : tIdx;
          drawDD();
        });
      });

      area.querySelectorAll('[data-slot-idx]').forEach((slotEl) => {
        const sIdx = Number(slotEl.dataset.slotIdx);
        slotEl.addEventListener('dragover', (e) => {
          if (locked) return;
          e.preventDefault();
          slotEl.classList.add('is-over');
        });
        slotEl.addEventListener('dragleave', () => slotEl.classList.remove('is-over'));
        slotEl.addEventListener('drop', (e) => {
          if (locked) return;
          e.preventDefault();
          slotEl.classList.remove('is-over');
          const tIdx = Number(e.dataTransfer.getData('text/plain'));
          if (!Number.isNaN(tIdx)) {
            placements[sIdx] = tIdx;
            pickedTileIdx = null;
            drawDD();
          }
        });
        slotEl.addEventListener('click', () => {
          if (locked || pickedTileIdx === null) return;
          placements[sIdx] = pickedTileIdx;
          pickedTileIdx = null;
          drawDD();
        });
      });

      area.querySelectorAll('[data-remove-slot]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (locked) return;
          delete placements[Number(btn.dataset.removeSlot)];
          drawDD();
        });
      });
    };
    drawDD();

    evaluateFn = () => {
      if (Object.keys(placements).length < slots.length) {
        return { ok: false, incomplete: true, msg: 'Place a tile into every slot before checking!' };
      }
      const allMatch = slots.every((sl, sIdx) => {
        const t = tiles[placements[sIdx]];
        return t && t.text.trim().toLowerCase() === sl.expectedTileText.trim().toLowerCase();
      });
      return allMatch
        ? { ok: true, msg: 'Awesome! Every tile snapped into the exact right role.' }
        : {
            ok: false,
            msg: `Correct pairing: ${slots.map((s) => `${s.label} → ${s.expectedTileText}`).join(' | ')}`
          };
    };
  } else if (q.type === 'tile_order') {
    const original = q.tiles || [];
    const shuffledIndices = original.map((_, i) => i).sort(() => Math.random() - 0.5);
    const chosenOrder = [];

    const drawOrder = () => {
      const remaining = shuffledIndices.filter((idx) => !chosenOrder.includes(idx));
      area.innerHTML = `
        <div class="tray-box" style="margin-bottom:12px; min-height:110px;">
          <div style="font-size:12px; color:#FFE88A; margin-bottom:6px;">Your Arranged Sentence (click a tile to remove it):</div>
          <div class="tile-bank" style="padding:8px 4px; min-height:74px;">
            ${
              chosenOrder.length === 0
                ? '<span style="color:#94A3B8; align-self:center;">Tap tiles below in order...</span>'
                : chosenOrder
                    .map((idx, pos) => {
                      const t = original[idx];
                      return `<button type="button" class="choice-tile-btn" data-order-remove="${pos}">
                        ${renderGameTileHTML({ text: t.text, texture: t.texture, icon: t.icon, size: 'sm' })}
                      </button>`;
                    })
                    .join('')
            }
          </div>
        </div>
        <div class="tile-bank" style="padding:8px 4px;">
          ${remaining
            .map((idx) => {
              const t = original[idx];
              return `<button type="button" class="choice-tile-btn" data-order-pick="${idx}">
                ${renderGameTileHTML({ text: t.text, texture: t.texture, icon: t.icon, size: 'sm' })}
              </button>`;
            })
            .join('')}
        </div>
      `;

      area.querySelectorAll('[data-order-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          chosenOrder.push(Number(btn.dataset.orderPick));
          drawOrder();
        });
      });
      area.querySelectorAll('[data-order-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          chosenOrder.splice(Number(btn.dataset.orderRemove), 1);
          drawOrder();
        });
      });
    };
    drawOrder();

    evaluateFn = () => {
      if (chosenOrder.length < original.length) {
        return { ok: false, incomplete: true, msg: 'Place all tiles in order before checking!' };
      }
      const userText = chosenOrder.map((i) => original[i].text.trim()).join(' ');
      const expectedText = original.map((t) => t.text.trim()).join(' ');
      return userText === expectedText
        ? { ok: true, msg: `Perfect sentence order: "${expectedText}"` }
        : { ok: false, msg: `Expected order: "${expectedText}"` };
    };
  }

  checkBtn.addEventListener('click', () => {
    const res = evaluateFn();
    if (res.incomplete) {
      feedbackArea.innerHTML = `<div class="feedback-banner feedback-banner--err"><strong>Hold on!</strong><span>${escapeHtml(res.msg)}</span></div>`;
      return;
    }
    locked = true;
    if (res.ok) state.levelCorrect += 1;
    feedbackArea.innerHTML = `
      <div class="feedback-banner ${res.ok ? 'feedback-banner--ok' : 'feedback-banner--err'}">
        <strong>${res.ok ? '✓ Great Job!' : '✕ Keep Learning!'}</strong>
        <span>${escapeHtml(res.msg)}</span>
        ${q.explanation ? `<span style="margin-top:4px; opacity:0.9;"><strong>Why:</strong> ${escapeHtml(q.explanation)}</span>` : ''}
      </div>
    `;
    checkBtn.style.display = 'none';
    nextBtn.style.display = 'inline-flex';
  });

  nextBtn.addEventListener('click', () => {
    state.questionIdx += 1;
    renderPlayableLevel(stage, lesson, level, state, rerenderAll);
  });
}
