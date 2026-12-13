// SYNTAXTILES Lesson Store — Hybrid FastAPI Backend + LocalStorage Fallback
// Works seamlessly on Render (Python FastAPI + SQLite) AND as a static site.

import { computeMapPath } from './maps.js';

const STORAGE_KEY = 'syntaxtiles_lessons_v1';
const USERS_KEY = 'syntaxtiles_users_v1';
const SESSION_KEY = 'syntaxtiles_session_v1';
const DEMO_TEACHER_ID = 'teacher_demo_elena';

let apiAvailable = false;
let currentUser = null;
let authToken = null;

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

const CLASSIC_30_LEVEL_TITLES = [
  'Village Entrance', 'First Wooden Footbridge', 'Footbridge Toward Well', 'Red-Roof Cottage & Well',
  'Garden Patch Curve', 'Thatch Cottage Bend', 'Village Square House', 'Stream Bend',
  'Second Wooden Bridge', 'Wooden Cart & Watchtower', 'Watchtower Overlook', 'Golden Wheat Field',
  'Meadow Cottage', 'Apple Orchard Path', 'Carrot Garden Curve', 'Grazing Sheep Bend',
  'Wooden Archway Gate', 'Lower Waterfall Bend', 'Third Wooden Bridge', 'Upper Wishing Well',
  'Twin Cottages Bend', 'Windmill Hillside', 'Orchard Cliff Bend', 'Stone Bridge Approach',
  'Stone Arch Bridge', 'Mountain Waterfall Overlook', 'Fourth Wooden Bridge', 'Pine Ridge',
  'Ruin Archway & Cliff', 'Summit Castle Courtyard'
];

export function createEmptyLesson(teacherName = '') {
  const user = getCurrentUser();
  const levels = [];
  for (let i = 1; i <= 30; i++) {
    const lvl = createEmptyLevel(i);
    lvl.title = `Level ${i}: ${CLASSIC_30_LEVEL_TITLES[i - 1] || `Stage ${i}`}`;
    levels.push(lvl);
  }
  return {
    id: generateId('lesson'),
    ownerId: user?.id || '',
    title: 'SYNTAXTILES 30-Level Adventure',
    subject: 'Grade 7 English — Sentence Structure',
    gradeLevel: 'Grade 7',
    teacherName: teacherName || user?.name || 'Teacher',
    description: 'Classic 30-level Emerald Meadows syntax adventure crafted for SYNTAXTILES.',
    visibility: 'public', // 'public' | 'private'
    accessCode: generateLessonCode(),
    accessPassword: '',
    mapId: 'emerald-meadows',
    levelCount: 30,
    coverImage: '',
    assets: [],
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

function seedLocalUsers() {
  return [
    {
      id: DEMO_TEACHER_ID,
      email: 'elena@syntaxtiles.edu',
      name: 'Ms. Elena Reyes',
      school: 'Emerald Meadows National High School',
      password: 'teacher123',
      createdAt: '2026-12-10T08:00:00.000Z'
    }
  ];
}

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function authHeaders(extra = {}) {
  return authToken ? { ...extra, Authorization: `Bearer ${authToken}` } : { ...extra };
}

function persistSession(token, user) {
  authToken = token;
  currentUser = user;
  if (token && user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user }));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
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
  if (!localStorage.getItem(USERS_KEY)) {
    writeLocalUsers(seedLocalUsers());
  }
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  } else {
    try {
      const legacySeeds = new Set(['seed_emerald_clauses', 'seed_forest_vocab', 'seed_frostpeak_private']);
      const cur = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const cleaned = Array.isArray(cur) ? cur.filter((l) => !legacySeeds.has(l?.id)) : [];
      if (cleaned.length !== cur.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    } catch { /* ignore */ }
  }

  // Restore saved session if present
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      authToken = saved.token || null;
      currentUser = saved.user || null;
      if (apiAvailable && authToken) {
        const me = await fetch('/api/auth/me', { headers: authHeaders() });
        if (me.ok) {
          const data = await me.json();
          persistSession(authToken, data.user);
        } else {
          persistSession(null, null);
        }
      }
    }
  } catch {
    persistSession(null, null);
  }

  return { apiAvailable, user: currentUser };
}

export function isApiConnected() {
  return apiAvailable;
}

export function getCurrentUser() {
  return currentUser;
}

export function getTeacherProfile() {
  if (currentUser) return currentUser;
  return { id: '', name: 'Teacher', school: '', email: '' };
}

export async function registerAccount({ name, email, password, school = '' }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanName = (name || '').trim();
  const cleanSchool = (school || '').trim();

  if (apiAvailable) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: cleanName, email: cleanEmail, password, school: cleanSchool })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.detail || 'Could not create account.' };
    persistSession(data.token, data.user);
    return { ok: true, user: data.user };
  }

  if (!cleanName || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Enter a valid name and email address.' };
  }
  if ((password || '').length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  const users = readLocalUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  const user = {
    id: generateId('teacher'),
    email: cleanEmail,
    name: cleanName,
    school: cleanSchool,
    password,
    createdAt: new Date().toISOString()
  };
  users.push(user);
  writeLocalUsers(users);
  const publicUser = { id: user.id, email: user.email, name: user.name, school: user.school, createdAt: user.createdAt };
  persistSession(`local_${user.id}`, publicUser);
  return { ok: true, user: publicUser };
}

export async function loginAccount({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (apiAvailable) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.detail || 'Invalid email or password.' };
    persistSession(data.token, data.user);
    return { ok: true, user: data.user };
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.email === cleanEmail && u.password === password);
  if (!found) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  const publicUser = { id: found.id, email: found.email, name: found.name, school: found.school, createdAt: found.createdAt };
  persistSession(`local_${found.id}`, publicUser);
  return { ok: true, user: publicUser };
}

export async function logoutAccount() {
  if (apiAvailable && authToken) {
    try {
      await fetch('/api/auth/logout', { method: 'POST', headers: authHeaders() });
    } catch {}
  }
  persistSession(null, null);
}

export async function updateAccountProfile({ name, school = '' }) {
  if (!currentUser) return { ok: false, error: 'Not signed in.' };

  if (apiAvailable) {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ name, school })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.detail || 'Update failed.' };
    persistSession(authToken, data.user);
    return { ok: true, user: data.user };
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.id === currentUser.id);
  if (found) {
    found.name = name.trim();
    found.school = school.trim();
    writeLocalUsers(users);
  }
  const updated = { ...currentUser, name: name.trim(), school: school.trim() };
  persistSession(authToken, updated);
  return { ok: true, user: updated };
}

export async function changeAccountPassword({ currentPassword, newPassword }) {
  if (!currentUser) return { ok: false, error: 'Not signed in.' };

  if (apiAvailable) {
    const res = await fetch('/api/auth/password', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ currentPassword, newPassword })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.detail || 'Could not change password.' };
    return { ok: true };
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.id === currentUser.id);
  if (!found || found.password !== currentPassword) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if ((newPassword || '').length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  found.password = newPassword;
  writeLocalUsers(users);
  return { ok: true };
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

export async function listMyLessons() {
  if (!currentUser) return [];
  if (apiAvailable) {
    try {
      const res = await fetch('/api/lessons?scope=mine', { headers: authHeaders() });
      if (res.ok) return await res.json();
    } catch {}
  }
  return readLocalLessons().filter((l) => (l.ownerId || DEMO_TEACHER_ID) === currentUser.id);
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
  if (!currentUser) {
    throw new Error('Please sign in to save lessons.');
  }
  const prepared = structuredClone(lesson);
  prepared.ownerId = currentUser.id;
  if (!prepared.teacherName) prepared.teacherName = currentUser.name;
  prepared.updatedAt = new Date().toISOString();
  prepared.accessCode = (prepared.accessCode || generateLessonCode()).trim().toUpperCase();
  syncLessonLevels(prepared, prepared.levelCount);

  if (apiAvailable) {
    const res = await fetch(`/api/lessons/${encodeURIComponent(prepared.id)}`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(prepared)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Could not save lesson.');
    return data;
  }

  const all = readLocalLessons();
  const idx = all.findIndex((l) => l.id === prepared.id);
  if (idx >= 0) all[idx] = prepared;
  else all.unshift(prepared);
  writeLocalLessons(all);
  return prepared;
}

export async function deleteLesson(lessonId) {
  if (!currentUser) return false;
  if (apiAvailable) {
    const res = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    if (res.ok) return true;
    return false;
  }
  const all = readLocalLessons().filter((l) => !(l.id === lessonId && (l.ownerId || DEMO_TEACHER_ID) === currentUser.id));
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
