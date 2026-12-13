// SYNTAXTILES Lesson Store — Hybrid FastAPI Backend + LocalStorage Fallback
// Works seamlessly on Render (Python FastAPI + SQLite) AND as a static site.

import { computeMapPath } from './maps.js';

const STORAGE_KEY = 'syntaxtiles_lessons_v1';
const TEACHER_KEY = 'syntaxtiles_teacher_profile_v1';

let apiAvailable = false;

export const QUESTION_TYPES = [
  { id: 'multiple_choice', label: 'Multiple Choice', desc: 'Students pick the right option tile(s)' },
  { id: 'identification', label: 'Identification', desc: 'Students type the exact word or phrase' },
  { id: 'drag_drop', label: 'Drag & Drop Tiles', desc: 'Students drag custom tiles into target slots' },
  { id: 'true_false', label: 'True or False', desc: 'Quick two-tile verification check' },
  { id: 'tile_order', label: 'Tile Arrangement', desc: 'Students arrange custom tiles in the right order' }
];

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function generateLessonCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'STX-';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function createEmptyTile(overrides = {}) {
  return {
    id: generateId('tile'),
    text: 'Subject',
    texture: 'blue',
    icon: 'none',
    ...overrides
  };
}

export function createEmptyQuestion(type = 'multiple_choice', index = 1) {
  const base = {
    id: generateId('q'),
    type,
    prompt: '',
    sentence: '',
    points: 10,
    explanation: '',
    showcaseTile: createEmptyTile({ text: `Q${index}`, texture: 'blue', icon: 'star_gold' })
  };

  if (type === 'multiple_choice') {
    return {
      ...base,
      prompt: 'Choose the correct grammatical tile for this sentence.',
      options: [
        { id: generateId('opt'), text: 'Independent Clause', texture: 'blue', icon: 'none', isCorrect: true },
        { id: generateId('opt'), text: 'Dependent Clause', texture: 'purple', icon: 'none', isCorrect: false },
        { id: generateId('opt'), text: 'Simple Phrase', texture: 'teal', icon: 'none', isCorrect: false }
      ]
    };
  }

  if (type === 'identification') {
    return {
      ...base,
      prompt: 'Identify the main verb in the sentence below.',
      sentence: 'The curious student solved the syntax puzzle quickly.',
      correctAnswers: ['solved'],
      caseSensitive: false,
      hint: 'Look for the action word in past tense.'
    };
  }

  if (type === 'drag_drop') {
    return {
      ...base,
      prompt: 'Drag each grammar tile onto its matching slot.',
      sentence: 'The bright lantern guided the traveler.',
      slots: [
        { id: generateId('slot'), label: 'The bright lantern', expectedTileText: 'Subject' },
        { id: generateId('slot'), label: 'guided', expectedTileText: 'Verb' },
        { id: generateId('slot'), label: 'the traveler', expectedTileText: 'Object' }
      ],
      tiles: [
        createEmptyTile({ text: 'Subject', texture: 'blue', icon: 'shield' }),
        createEmptyTile({ text: 'Verb', texture: 'gold', icon: 'lightning' }),
        createEmptyTile({ text: 'Object', texture: 'purple', icon: 'puzzle' })
      ]
    };
  }

  if (type === 'true_false') {
    return {
      ...base,
      prompt: 'A compound sentence joins two independent clauses with a coordinating conjunction.',
      correctBool: true,
      trueTile: createEmptyTile({ text: 'TRUE', texture: 'emerald', icon: 'star_gold' }),
      falseTile: createEmptyTile({ text: 'FALSE', texture: 'pink', icon: 'none' })
    };
  }

  // tile_order
  return {
    ...base,
    prompt: 'Arrange the tiles to build a complete, natural sentence.',
    tiles: [
      createEmptyTile({ text: 'The knight', texture: 'blue', icon: 'shield' }),
      createEmptyTile({ text: 'crossed', texture: 'gold', icon: 'lightning' }),
      createEmptyTile({ text: 'the wooden bridge', texture: 'purple', icon: 'none' }),
      createEmptyTile({ text: 'at dawn.', texture: 'teal', icon: 'star_gold' })
    ]
  };
}

export function createEmptyLevel(number) {
  return {
    id: generateId('lvl'),
    number,
    title: `Level ${number}`,
    subtitle: '',
    timeLimitSec: 120,
    questions: [createEmptyQuestion('multiple_choice', 1)]
  };
}

export function createEmptyLesson(teacherName = 'Ms. Elena Reyes') {
  const levels = [];
  for (let i = 1; i <= 6; i++) levels.push(createEmptyLevel(i));
  return {
    id: generateId('lesson'),
    title: 'Untitled Curated Lesson',
    subject: 'Grade 7 English — Sentence Structure',
    gradeLevel: 'Grade 7',
    teacherName,
    description: 'Interactive tile adventure lesson crafted for SYNTAXTILES.',
    visibility: 'public', // 'public' | 'private'
    accessCode: generateLessonCode(),
    accessPassword: '',
    mapId: 'emerald-meadows',
    levelCount: 6,
    mediaType: 'video', // 'video' | 'ppt' | 'none'
    mediaUrl: '',
    mediaTitle: '',
    downloads: 0,
    updatedAt: new Date().toISOString(),
    levels
  };
}

export function syncLessonLevels(lesson, newCount) {
  const count = Math.max(1, Math.min(30, Number(newCount) || 1));
  lesson.levelCount = count;
  if (!Array.isArray(lesson.levels)) lesson.levels = [];
  while (lesson.levels.length < count) {
    lesson.levels.push(createEmptyLevel(lesson.levels.length + 1));
  }
  if (lesson.levels.length > count) {
    lesson.levels = lesson.levels.slice(0, count);
  }
  lesson.levels.forEach((lvl, idx) => {
    lvl.number = idx + 1;
    if (!lvl.title || /^Level \d+$/.test(lvl.title)) {
      lvl.title = `Level ${idx + 1}`;
    }
  });
  return lesson;
}

// Rich seed lessons so the website is immediately useful and showcase-ready
function buildSeedLessons() {
  return [
    {
      id: 'seed_emerald_clauses',
      title: 'Clauses & Sentence Structures Quest',
      subject: 'Grade 7 English — Grammar',
      gradeLevel: 'Grade 7',
      teacherName: 'Ms. Elena Reyes',
      description: 'Master independent clauses, dependent clauses, and S-V-O-C-A sentence roles across the classic Emerald Meadows trail.',
      visibility: 'public',
      accessCode: 'STX-EMER',
      accessPassword: '',
      mapId: 'emerald-meadows',
      levelCount: 8,
      mediaType: 'video',
      mediaUrl: 'https://www.youtube.com/watch?v=9e-4i3n2C-A',
      mediaTitle: 'Clauses & Sentence Structure Mini-Lesson',
      downloads: 42,
      updatedAt: '2026-12-12T09:30:00.000Z',
      levels: [
        {
          id: 'lvl_em_1',
          number: 1,
          title: 'Village Gate: Spotting Clauses',
          subtitle: 'Independent vs. Dependent Clauses',
          timeLimitSec: 120,
          questions: [
            {
              id: 'q_em_1',
              type: 'multiple_choice',
              prompt: 'Which clause type describes: "Although the rain fell heavily"?',
              sentence: 'Although the rain fell heavily, the students arrived on time.',
              points: 10,
              explanation: 'It begins with the subordinating conjunction "Although" and cannot stand alone as a complete sentence.',
              showcaseTile: { id: 't_s1', text: 'Clause', texture: 'purple', icon: 'book' },
              options: [
                { id: 'o1', text: 'Dependent Clause (DC)', texture: 'purple', icon: 'star_gold', isCorrect: true },
                { id: 'o2', text: 'Independent Clause (IC)', texture: 'blue', icon: 'shield', isCorrect: false },
                { id: 'o3', text: 'Prepositional Phrase', texture: 'teal', icon: 'none', isCorrect: false }
              ]
            },
            {
              id: 'q_em_2',
              type: 'drag_drop',
              prompt: 'Drag the S-V-O tiles onto the matching parts of the sentence.',
              sentence: 'The archer released the golden arrow.',
              points: 15,
              explanation: '"The archer" performs the action (Subject), "released" is the action (Verb), and "the golden arrow" receives it (Object).',
              showcaseTile: { id: 't_s2', text: 'S-V-O', texture: 'gold', icon: 'puzzle' },
              slots: [
                { id: 'sl1', label: 'The archer', expectedTileText: 'Subject' },
                { id: 'sl2', label: 'released', expectedTileText: 'Verb' },
                { id: 'sl3', label: 'the golden arrow', expectedTileText: 'Object' }
              ],
              tiles: [
                { id: 'td1', text: 'Subject', texture: 'blue', icon: 'shield' },
                { id: 'td2', text: 'Verb', texture: 'gold', icon: 'lightning' },
                { id: 'td3', text: 'Object', texture: 'purple', icon: 'puzzle' }
              ]
            }
          ]
        },
        {
          id: 'lvl_em_2',
          number: 2,
          title: 'Wooden Bridge: Subject & Verb',
          subtitle: 'Identify core sentence roles',
          timeLimitSec: 120,
          questions: [
            {
              id: 'q_em_3',
              type: 'identification',
              prompt: 'Type the exact main verb in the sentence below.',
              sentence: 'Every morning, the baker prepares warm cinnamon rolls.',
              correctAnswers: ['prepares'],
              caseSensitive: false,
              hint: 'Which word tells us what the baker does?',
              points: 10,
              explanation: '"prepares" is the transitive action verb performed by "the baker".',
              showcaseTile: { id: 't_s3', text: 'Verb', texture: 'gold', icon: 'lightning' }
            }
          ]
        },
        {
          id: 'lvl_em_3',
          number: 3,
          title: 'Wishing Well: Build the Sentence',
          subtitle: 'Arrange tiles into natural order',
          timeLimitSec: 120,
          questions: [
            {
              id: 'q_em_4',
              type: 'tile_order',
              prompt: 'Arrange the ceramic tiles in order to form a clear sentence.',
              points: 15,
              explanation: 'Subject ("The young scholar") + Verb ("discovered") + Object ("a glowing scroll") + Adverbial ("near the tower.").',
              showcaseTile: { id: 't_s4', text: 'Order', texture: 'emerald', icon: 'crown' },
              tiles: [
                { id: 'to1', text: 'The young scholar', texture: 'blue', icon: 'book' },
                { id: 'to2', text: 'discovered', texture: 'gold', icon: 'lightning' },
                { id: 'to3', text: 'a glowing scroll', texture: 'purple', icon: 'star_gold' },
                { id: 'to4', text: 'near the tower.', texture: 'teal', icon: 'none' }
              ]
            }
          ]
        },
        {
          id: 'lvl_em_4',
          number: 4,
          title: 'Cottage Bend: True or False',
          subtitle: 'Check compound rules',
          timeLimitSec: 90,
          questions: [
            {
              id: 'q_em_5',
              type: 'true_false',
              prompt: 'A Complex sentence contains one independent clause and at least one dependent clause.',
              correctBool: true,
              points: 10,
              explanation: 'True! A complex sentence pairs one IC with one or more DCs.',
              showcaseTile: { id: 't_s5', text: 'Complex', texture: 'pink', icon: 'trophy' },
              trueTile: { id: 'tf1', text: 'TRUE', texture: 'emerald', icon: 'star_gold' },
              falseTile: { id: 'tf2', text: 'FALSE', texture: 'pink', icon: 'none' }
            }
          ]
        },
        { id: 'lvl_em_5', number: 5, title: 'Orchard Path: Complements', subtitle: 'Linking verbs & complements', timeLimitSec: 120, questions: [createEmptyQuestion('multiple_choice', 1)] },
        { id: 'lvl_em_6', number: 6, title: 'Windmill Hill: Adverbials', subtitle: 'When, where, and how', timeLimitSec: 120, questions: [createEmptyQuestion('identification', 1)] },
        { id: 'lvl_em_7', number: 7, title: 'Stone Arch: Compound-Complex', subtitle: 'Combining multiple clauses', timeLimitSec: 150, questions: [createEmptyQuestion('drag_drop', 1)] },
        { id: 'lvl_em_8', number: 8, title: 'Summit Castle Boss Review', subtitle: 'Mastery challenge', timeLimitSec: 180, questions: [createEmptyQuestion('tile_order', 1)] }
      ]
    },
    {
      id: 'seed_forest_vocab',
      title: 'Enchanted Forest: Parts of Speech',
      subject: 'Grade 6–7 English — Foundations',
      gradeLevel: 'Grade 7',
      teacherName: 'Mr. Marco Villanueva',
      description: 'Journey from the Mushroom Hamlet to the Crystal Treehouse while practicing nouns, action verbs, adjectives, and adverbs.',
      visibility: 'public',
      accessCode: 'STX-WOOD',
      accessPassword: '',
      mapId: 'enchanted-forest',
      levelCount: 5,
      mediaType: 'ppt',
      mediaUrl: 'https://docs.google.com/presentation/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit',
      mediaTitle: 'Parts of Speech Slide Deck',
      downloads: 29,
      updatedAt: '2026-12-11T15:10:00.000Z',
      levels: [
        {
          id: 'lvl_ef_1',
          number: 1,
          title: 'Mushroom Hamlet: Noun Hunt',
          subtitle: 'Identify common and proper nouns',
          timeLimitSec: 120,
          questions: [
            {
              id: 'q_ef_1',
              type: 'multiple_choice',
              prompt: 'Which word in "Glowing mushrooms lined the mossy trail" is an adjective?',
              sentence: 'Glowing mushrooms lined the mossy trail.',
              points: 10,
              explanation: '"Glowing" describes the noun "mushrooms".',
              showcaseTile: { id: 't_ef1', text: 'Adjective', texture: 'pink', icon: 'svg_sparkles' },
              options: [
                { id: 'efo1', text: 'Glowing', texture: 'pink', icon: 'star_gold', isCorrect: true },
                { id: 'efo2', text: 'mushrooms', texture: 'blue', icon: 'none', isCorrect: false },
                { id: 'efo3', text: 'lined', texture: 'gold', icon: 'none', isCorrect: false }
              ]
            }
          ]
        },
        { id: 'lvl_ef_2', number: 2, title: 'Watermill Creek', subtitle: 'Action vs Linking Verbs', timeLimitSec: 120, questions: [createEmptyQuestion('identification', 1)] },
        { id: 'lvl_ef_3', number: 3, title: 'Lantern Bridge', subtitle: 'Adverbs of Manner', timeLimitSec: 120, questions: [createEmptyQuestion('drag_drop', 1)] },
        { id: 'lvl_ef_4', number: 4, title: 'Crystal Hollow', subtitle: 'Sentence Ordering', timeLimitSec: 120, questions: [createEmptyQuestion('tile_order', 1)] },
        { id: 'lvl_ef_5', number: 5, title: 'Crystal Treehouse Finale', subtitle: 'Final Check', timeLimitSec: 150, questions: [createEmptyQuestion('true_false', 1)] }
      ]
    },
    {
      id: 'seed_private_quiz',
      title: 'Section 7-Emerald Quarterly Assessment',
      subject: 'Grade 7 English — Private Class Quiz',
      gradeLevel: 'Grade 7',
      teacherName: 'Ms. Elena Reyes',
      description: 'Locked class assessment for Section 7-Emerald. Ask your teacher for the secret code and password to unlock!',
      visibility: 'private',
      accessCode: 'STX-7EMR',
      accessPassword: 'meadow2026',
      mapId: 'frostpeak-kingdom',
      levelCount: 6,
      mediaType: 'video',
      mediaUrl: 'https://drive.google.com/file/d/1exampleDemoVideoID/view?usp=sharing',
      mediaTitle: 'Pre-Quiz Briefing Video (Google Drive)',
      downloads: 18,
      updatedAt: '2026-12-13T08:00:00.000Z',
      levels: [
        {
          id: 'lvl_pr_1',
          number: 1,
          title: 'Snow Village Warmup',
          subtitle: 'Identify the subject',
          timeLimitSec: 90,
          questions: [
            {
              id: 'q_pr_1',
              type: 'identification',
              prompt: 'Type the simple subject of the sentence.',
              sentence: 'The icy wind rattled the wooden shutters.',
              correctAnswers: ['wind', 'the icy wind'],
              caseSensitive: false,
              hint: 'What did the rattling?',
              points: 10,
              explanation: '"wind" is the simple subject performing the verb "rattled".',
              showcaseTile: { id: 't_pr1', text: 'Subject', texture: 'blue', icon: 'crown' }
            }
          ]
        },
        { id: 'lvl_pr_2', number: 2, title: 'Frozen Pond', subtitle: 'Clause Types', timeLimitSec: 120, questions: [createEmptyQuestion('multiple_choice', 1)] },
        { id: 'lvl_pr_3', number: 3, title: 'Watchtower Pass', subtitle: 'Role Matching', timeLimitSec: 120, questions: [createEmptyQuestion('drag_drop', 1)] },
        { id: 'lvl_pr_4', number: 4, title: 'Ice Cavern', subtitle: 'True or False', timeLimitSec: 90, questions: [createEmptyQuestion('true_false', 1)] },
        { id: 'lvl_pr_5', number: 5, title: 'Glacier Bridge', subtitle: 'Tile Arrangement', timeLimitSec: 120, questions: [createEmptyQuestion('tile_order', 1)] },
        { id: 'lvl_pr_6', number: 6, title: 'Aurora Ice Castle', subtitle: 'Final Mastery', timeLimitSec: 150, questions: [createEmptyQuestion('multiple_choice', 1)] }
      ]
    }
  ];
}

export async function initStore() {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (res.ok) {
      apiAvailable = true;
    }
  } catch {
    apiAvailable = false;
  }

  // Ensure local seed data exists for offline/static fallback
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildSeedLessons()));
  }
  return { apiAvailable };
}

export function isApiConnected() {
  return apiAvailable;
}

export function getTeacherProfile() {
  try {
    const raw = localStorage.getItem(TEACHER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { name: 'Ms. Elena Reyes', school: 'Emerald Meadows National High School' };
}

export function saveTeacherProfile(profile) {
  localStorage.setItem(TEACHER_KEY, JSON.stringify(profile));
}

function readLocalLessons() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalLessons(lessons) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
}

export async function listAllLessons() {
  if (apiAvailable) {
    try {
      const res = await fetch('/api/lessons?scope=teacher');
      if (res.ok) return await res.json();
    } catch {}
  }
  return readLocalLessons();
}

export async function listPublicLessons() {
  if (apiAvailable) {
    try {
      const res = await fetch('/api/lessons?scope=public');
      if (res.ok) return await res.json();
    } catch {}
  }
  return readLocalLessons().filter((l) => l.visibility === 'public');
}

export async function unlockPrivateLesson(code, password) {
  const cleanCode = (code || '').trim().toUpperCase();
  const cleanPass = (password || '').trim();
  if (!cleanCode) return { ok: false, error: 'Please enter a lesson code.' };

  if (apiAvailable) {
    try {
      const res = await fetch('/api/lessons/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode, password: cleanPass })
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.detail || 'Invalid lesson code or password.' };
      return { ok: true, lesson: data };
    } catch {}
  }

  const all = readLocalLessons();
  const found = all.find((l) => (l.accessCode || '').trim().toUpperCase() === cleanCode);
  if (!found) {
    return { ok: false, error: `No lesson found with code "${cleanCode}".` };
  }
  if (found.visibility === 'private' && (found.accessPassword || '').trim() !== cleanPass) {
    return { ok: false, error: 'Incorrect password for this private lesson.' };
  }
  return { ok: true, lesson: found };
}

export async function saveLesson(lesson) {
  const prepared = structuredClone(lesson);
  prepared.updatedAt = new Date().toISOString();
  prepared.accessCode = (prepared.accessCode || generateLessonCode()).trim().toUpperCase();
  syncLessonLevels(prepared, prepared.levelCount);

  if (apiAvailable) {
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(prepared.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prepared)
      });
      if (res.ok) return await res.json();
    } catch {}
  }

  const all = readLocalLessons();
  const idx = all.findIndex((l) => l.id === prepared.id);
  if (idx >= 0) all[idx] = prepared;
  else all.unshift(prepared);
  writeLocalLessons(all);
  return prepared;
}

export async function deleteLesson(lessonId) {
  if (apiAvailable) {
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch {}
  }
  const all = readLocalLessons().filter((l) => l.id !== lessonId);
  writeLocalLessons(all);
  return true;
}

export async function incrementDownload(lessonId) {
  if (apiAvailable) {
    try {
      await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/download`, { method: 'POST' });
    } catch {}
  }
  const all = readLocalLessons();
  const target = all.find((l) => l.id === lessonId);
  if (target) {
    target.downloads = (target.downloads || 0) + 1;
    writeLocalLessons(all);
  }
}

/**
 * Exports a SYNTAXTILES-compatible `.syntaxlesson.json` package including computed map_anchor_points
 * so the Android APK can load the exact map path and custom tile definitions.
 */
export function buildApkLessonPackage(lesson) {
  const { map, nodes } = computeMapPath(lesson.mapId, lesson.levelCount);
  return {
    schema_version: '1.0',
    format: 'syntaxtiles_curated_lesson',
    exported_at: new Date().toISOString(),
    lesson_id: lesson.id,
    title: lesson.title,
    subject: lesson.subject,
    grade_level: lesson.gradeLevel,
    teacher_name: lesson.teacherName,
    description: lesson.description,
    visibility: lesson.visibility,
    access_code: lesson.accessCode,
    media: {
      type: lesson.mediaType || 'none',
      title: lesson.mediaTitle || '',
      url: lesson.mediaUrl || ''
    },
    settings: {
      map_id: map.id,
      map_name: map.name,
      level_count: lesson.levelCount,
      map_anchor_points: nodes.map((p) => [Number(p.x.toFixed(4)), Number(p.y.toFixed(4))])
    },
    levels: lesson.levels
  };
}

export function triggerLessonDownload(lesson) {
  incrementDownload(lesson.id);
  const pkg = buildApkLessonPackage(lesson);
  const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = (lesson.title || 'lesson').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  a.href = url;
  a.download = `${slug || 'syntaxtiles-lesson'}.syntaxlesson.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
