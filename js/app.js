// SYNTAXTILES Lesson Maker — Main SPA Router & Application Controller

import {
  createEmptyLesson,
  getCurrentUser,
  getTeacherProfile,
  initStore,
  isApiConnected
} from './store.js';
import { renderLandingPage } from './views/landingPage.js';
import { renderLessonsCorner } from './views/lessonsCorner.js';
import { renderTeacherDashboard } from './views/teacherDashboard.js';
import { renderLessonStudio } from './views/lessonStudio.js';
import { renderLessonViewer } from './views/lessonViewer.js';
import { renderAccountDashboard, renderAuthGate } from './views/accountView.js';

const root = document.getElementById('app-root');
const toastStack = document.getElementById('toast-stack');
const storageBadge = document.getElementById('storage-mode-badge');
const apkBtn = document.getElementById('apk-download-btn');
const footerApkLink = document.getElementById('footer-apk-link');
const navAccountLabel = document.getElementById('nav-account-label');
const navDashboardBtn = document.getElementById('nav-dashboard-btn');
const navStudioBtn = document.getElementById('nav-studio-btn');

const DEFAULT_APK_URL = 'https://github.com/EruzaDev/SYNTAXTILES/releases/latest';

const ctx = {
  view: 'home',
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
  authTab: 'login',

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

  refreshAccountUI() {
    const user = getCurrentUser();
    const loggedIn = Boolean(user);
    if (navDashboardBtn) navDashboardBtn.hidden = !loggedIn;
    if (navStudioBtn) navStudioBtn.hidden = !loggedIn;
    if (navAccountLabel) {
      navAccountLabel.textContent = loggedIn ? user.name.split(' ')[0] : 'Teacher Sign In';
    }
  },

  navigate(targetView) {
    ctx.view = targetView;
    if (targetView === 'studio' && !ctx.draftLesson && getCurrentUser()) {
      ctx.draftLesson = createEmptyLesson(getTeacherProfile().name);
      ctx.studioStep = 1;
      ctx.studioLevelIdx = 0;
    }
    if (['home', 'lessons', 'dashboard', 'studio', 'account'].includes(targetView)) {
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
  const user = getCurrentUser();
  try {
    if (ctx.view === 'home') {
      renderLandingPage(root, ctx);
    } else if (ctx.view === 'lessons') {
      await renderLessonsCorner(root, ctx);
    } else if (ctx.view === 'viewer') {
      renderLessonViewer(root, ctx);
    } else if (ctx.view === 'dashboard') {
      if (!user) {
        renderAuthGate(root, ctx, 'dashboard');
      } else {
        await renderTeacherDashboard(root, ctx);
      }
    } else if (ctx.view === 'studio') {
      if (!user) {
        renderAuthGate(root, ctx, 'studio');
      } else {
        if (!ctx.draftLesson) {
          ctx.draftLesson = createEmptyLesson(user.name);
        }
        renderLessonStudio(root, ctx);
      }
    } else if (ctx.view === 'account') {
      if (!user) {
        renderAuthGate(root, ctx, 'account');
      } else {
        await renderAccountDashboard(root, ctx);
      }
    } else {
      renderLandingPage(root, ctx);
    }
  } catch (err) {
    console.error('View render error:', err);
    root.innerHTML = `
      <section class="wood-panel">
        <div class="parchment-body" style="text-align:center;">
          <h2 style="font-family:var(--font-display); margin-top:0;">Something needed a refresh</h2>
          <p class="helper-text">${String(err?.message || err)}</p>
          <button type="button" class="btn btn--emerald" onclick="location.reload()">Reload Page</button>
        </div>
      </section>
    `;
  }
}

async function boot() {
  await initStore();
  ctx.refreshAccountUI();

  if (isApiConnected()) {
    storageBadge.textContent = 'Live Cloud API Connected';
    storageBadge.className = 'pill pill--emerald';
    try {
      const apkCheck = await fetch('/api/apk-info');
      if (apkCheck.ok) {
        const info = await apkCheck.json();
        if (info.available && info.url) {
          ctx.apkUrl = info.url;
          apkBtn.href = info.url;
          if (!info.url.startsWith('http')) {
            apkBtn.removeAttribute('target');
            apkBtn.setAttribute('download', 'SYNTAXTILES.apk');
            footerApkLink.removeAttribute('target');
            footerApkLink.setAttribute('download', 'SYNTAXTILES.apk');
          }
          footerApkLink.href = info.url;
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
  if (['home', 'lessons', 'dashboard', 'studio', 'account'].includes(initialHash)) {
    ctx.view = initialHash;
  }
  updateActiveNav();
  await renderCurrentView();
}

boot();
