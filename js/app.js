// SYNTAXTILES Lesson Maker — Main SPA Router & Application Controller

import { createEmptyLesson, getTeacherProfile, initStore, isApiConnected } from './store.js';
import { renderLessonsCorner } from './views/lessonsCorner.js';
import { renderTeacherDashboard } from './views/teacherDashboard.js';
import { renderLessonStudio } from './views/lessonStudio.js';
import { renderLessonViewer } from './views/lessonViewer.js';

const root = document.getElementById('app-root');
const toastStack = document.getElementById('toast-stack');
const storageBadge = document.getElementById('storage-mode-badge');
const apkBtn = document.getElementById('apk-download-btn');
const footerApkLink = document.getElementById('footer-apk-link');

const DEFAULT_APK_URL = 'https://github.com/EruzaDev/SYNTAXTILES/releases/latest';

const ctx = {
  view: 'lessons',
  apkUrl: DEFAULT_APK_URL,
  draftLesson: null,
  studioStep: 1,
  studioLevelIdx: 0,
  activeLesson: null,
  viewerState: null,
  dashboardFilter: 'all',
  dashboardSearch: '',
  cornerSearch: '',
  cornerMapFilter: 'all',

  toast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 3200);
  },

  navigate(targetView) {
    ctx.view = targetView;
    if (targetView === 'studio' && !ctx.draftLesson) {
      ctx.draftLesson = createEmptyLesson(getTeacherProfile().name);
      ctx.studioStep = 1;
      ctx.studioLevelIdx = 0;
    }
    if (['lessons', 'dashboard', 'studio'].includes(targetView)) {
      window.history.replaceState(null, '', `#${targetView}`);
    }
    updateActiveNav();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  openStudio(lesson, step = 1) {
    ctx.draftLesson = lesson;
    ctx.studioStep = step;
    ctx.studioLevelIdx = 0;
    ctx.navigate('studio');
  },

  openLessonViewer(lesson) {
    ctx.activeLesson = lesson;
    ctx.view = 'viewer';
    updateActiveNav();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

function updateActiveNav() {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    if (!el.classList.contains('nav-tab')) return;
    const isMatch =
      el.dataset.nav === ctx.view || (ctx.view === 'viewer' && el.dataset.nav === 'lessons');
    el.classList.toggle('is-active', isMatch);
  });
}

async function renderCurrentView() {
  if (ctx.view === 'lessons') {
    await renderLessonsCorner(root, ctx);
  } else if (ctx.view === 'dashboard') {
    await renderTeacherDashboard(root, ctx);
  } else if (ctx.view === 'studio') {
    renderLessonStudio(root, ctx);
  } else if (ctx.view === 'viewer') {
    renderLessonViewer(root, ctx);
  }
}

async function boot() {
  await initStore();

  if (isApiConnected()) {
    storageBadge.textContent = 'Live Cloud API Connected';
    storageBadge.className = 'pill pill--emerald';
    // Check if local APK endpoint is available on the server
    try {
      const apkCheck = await fetch('/api/apk-info');
      if (apkCheck.ok) {
        const info = await apkCheck.json();
        if (info.available && info.url) {
          ctx.apkUrl = info.url;
          apkBtn.href = info.url;
          apkBtn.removeAttribute('target');
          apkBtn.setAttribute('download', 'SYNTAXTILES.apk');
          footerApkLink.href = info.url;
          footerApkLink.removeAttribute('target');
          footerApkLink.setAttribute('download', 'SYNTAXTILES.apk');
        }
      }
    } catch {}
  } else {
    storageBadge.textContent = 'Local Browser Mode';
    storageBadge.className = 'pill pill--gold';
  }

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      ctx.navigate(el.dataset.nav);
    });
  });

  const initialHash = window.location.hash.replace('#', '');
  if (['lessons', 'dashboard', 'studio'].includes(initialHash)) {
    ctx.view = initialHash;
  }
  updateActiveNav();
  await renderCurrentView();
}

boot();
