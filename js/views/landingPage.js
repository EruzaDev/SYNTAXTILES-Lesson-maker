// SYNTAXTILES App-Like Landing Page
// Showcases the Android app screenshots, 6 adventure worlds, features, and APK v1.0 download.
// Teacher Dashboard & Lesson Studio appear once signed in.

import { ADVENTURE_MAPS } from '../maps.js';
import { escapeHtml, renderGameTileHTML } from '../tiles.js';
import { getCurrentUser } from '../store.js';

const APP_SCREENS = [
  {
    id: 'welcome',
    label: 'Welcome',
    title: 'Welcome to Emerald Meadows',
    caption: 'A tactile 2.5D tile-puzzle adventure built for Grade 7 sentence construction.',
    src: 'assets/screenshots/welcome.webp'
  },
  {
    id: 'map',
    label: 'Adventure Map',
    title: 'Winding Adventure Map',
    caption: 'Travel along hand-painted cobblestone roads unlocking levels and earning 3-star mastery.',
    src: 'assets/screenshots/map.webp'
  },
  {
    id: 'lessons',
    label: 'Lessons Tab',
    title: 'In-App Lessons Corner',
    caption: 'Sync public teacher lessons or enter a secret class code & password right inside the app.',
    src: 'assets/screenshots/lessons.webp'
  },
  {
    id: 'stage1',
    label: 'Stage 1',
    title: 'Stage 1: Identify Clauses',
    caption: 'Lift glossy 3D Independent & Dependent Clause tiles into recessed wooden slots.',
    src: 'assets/screenshots/stage1.webp'
  },
  {
    id: 'results',
    label: 'Rewards',
    title: 'Stars, Accuracy & Mastery',
    caption: 'Instant feedback, justification checks, and 3-star rewards after every round.',
    src: 'assets/screenshots/results.webp'
  }
];

export function renderLandingPage(container, ctx) {
  const user = getCurrentUser();
  let activeScreenIdx = 0;

  container.innerHTML = `
    <!-- HERO: APP-LIKE SHOWCASE -->
    <section class="wood-panel landing-hero">
      <div class="parchment-body landing-hero-body">
        <div class="landing-hero-grid">
          <div class="landing-hero-copy">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
              <span class="pill pill--gold">Release v1.1.5 Live</span>
              <span class="pill pill--emerald">Companion Lesson Maker</span>
            </div>

            <div class="landing-floating-tiles" aria-hidden="true">
              ${renderGameTileHTML({ text: 'S', texture: '#2563EB', icon: 'none', size: 'sm' })}
              ${renderGameTileHTML({ text: 'V', texture: '#EAB308', icon: 'none', size: 'sm' })}
              ${renderGameTileHTML({ text: 'O', texture: '#9333EA', icon: 'none', size: 'sm' })}
            </div>

            <h1 class="landing-title">Build. Analyze. Justify.</h1>
            <p class="landing-lead">
              <strong>SYNTAXTILES</strong> turns Grade 7 sentence structure practice into a sunlit 2.5D tile-puzzle adventure.
              Play offline on Android, browse teacher-curated adventures in <strong>Lessons Corner</strong>, or sign in as a teacher to craft custom levels across 6 worlds.
            </p>

            <div class="hero-cta-row" style="margin-top:20px;">
              <a class="btn btn--gold btn--lg" href="https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.apk" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download APK v1.1.5
              </a>
              <a class="btn btn--slate btn--lg" href="https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.exe" target="_blank" rel="noopener noreferrer">
                Windows EXE
              </a>
              <a class="btn btn--slate btn--lg" href="https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES-x86_64.AppImage" target="_blank" rel="noopener noreferrer">
                Linux AppImage
              </a>
              <button type="button" id="land-go-corner" class="btn btn--emerald btn--lg">
                Explore Lessons Corner
              </button>
              ${
                user
                  ? `<button type="button" id="land-go-dash" class="btn btn--ivory">Open My Teacher Dashboard &rarr;</button>`
                  : `<button type="button" id="land-go-login" class="btn btn--ivory">Teacher Sign In / Register</button>`
              }
            </div>

            <div class="landing-quick-facts">
              <div class="quick-fact">
                <strong>6</strong>
                <span>Adventure Maps</span>
              </div>
              <div class="quick-fact">
                <strong>1–30</strong>
                <span>Dynamic Levels</span>
              </div>
              <div class="quick-fact">
                <strong>5 Types</strong>
                <span>Tile Challenges</span>
              </div>
              <div class="quick-fact">
                <strong>100% Free</strong>
                <span>Open Source</span>
              </div>
            </div>
          </div>

          <!-- INTERACTIVE PHONE MOCKUP -->
          <div class="landing-phone-stage">
            <div class="phone-device">
              <div class="phone-notch" aria-hidden="true"></div>
              <div class="phone-screen">
                <img id="hero-phone-img" src="${APP_SCREENS[0].src}" alt="${escapeHtml(APP_SCREENS[0].title)}" />
              </div>
            </div>
            <div class="phone-caption-box">
              <strong id="hero-phone-title">${escapeHtml(APP_SCREENS[0].title)}</strong>
              <span id="hero-phone-cap">${escapeHtml(APP_SCREENS[0].caption)}</span>
            </div>
            <div class="phone-switcher" role="tablist" aria-label="App screen previews">
              ${APP_SCREENS.map(
                (sc, idx) => `
                <button type="button" class="phone-switch-pill ${idx === 0 ? 'is-active' : ''}" data-screen-idx="${idx}">
                  ${escapeHtml(sc.label)}
                </button>
              `
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- REAL APP SCREENSHOTS GALLERY -->
    <section class="wood-panel" style="margin-top:26px;">
      <div class="parchment-body">
        <div class="landing-section-head">
          <span class="ribbon-header">Inside the SYNTAXTILES App</span>
          <p class="hero-sub" style="margin:10px auto 0; text-align:center;">
            Hand-painted Emerald Meadows scenery, tactile 3D ceramic tiles, and guided justifications — designed specifically for Android portrait gameplay.
          </p>
        </div>

        <div class="screenshots-strip">
          ${APP_SCREENS.slice(1)
            .map(
              (sc) => `
            <figure class="screenshot-card">
              <div class="mini-phone">
                <img src="${sc.src}" alt="${escapeHtml(sc.title)}" loading="lazy" />
              </div>
              <figcaption>
                <strong>${escapeHtml(sc.title)}</strong>
                <span>${escapeHtml(sc.caption)}</span>
              </figcaption>
            </figure>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- 6 ADVENTURE WORLDS -->
    <section class="wood-panel" style="margin-top:26px;">
      <div class="parchment-body">
        <div class="landing-section-head">
          <span class="ribbon-header">6 Curated Adventure Worlds</span>
          <p class="hero-sub" style="margin:10px auto 0; text-align:center;">
            Teachers pick any of 6 vertical worlds and choose 1 to 30 levels — nodes automatically follow each map's cobblestone roads and bridges.
          </p>
        </div>

        <div class="worlds-grid">
          ${ADVENTURE_MAPS.map(
            (m) => `
            <article class="world-showcase-card">
              <div class="world-showcase-img">
                <img src="${m.image}" alt="${escapeHtml(m.name)}" loading="lazy" />
                <span class="pill pill--gold world-showcase-badge">${escapeHtml(m.badge)}</span>
              </div>
              <div class="world-showcase-body">
                <h3>${escapeHtml(m.name)}</h3>
                <p>${escapeHtml(m.subtitle)}</p>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- HOW THE LESSON MAKER WORKS -->
    <section class="wood-panel" style="margin-top:26px;">
      <div class="parchment-body">
        <div class="landing-section-head">
          <span class="ribbon-header">Built for Teachers &amp; Students</span>
          <p class="hero-sub" style="margin:10px auto 0; text-align:center;">
            Everything needed to create, share, and play curated SYNTAXTILES lessons — without heavy file storage.
          </p>
        </div>

        <div class="features-bento">
          <div class="feature-tile-card">
            <img src="assets/icons/puzzle.png" alt="" class="feature-icon-art" />
            <h3>Google Form-Style Level Studio</h3>
            <p>Create Multiple Choice, Identification, Drag &amp; Drop, True/False, and Tile Arrangement levels with custom colored ceramic tiles and uploaded icons.</p>
          </div>
          <div class="feature-tile-card">
            <img src="assets/icons/book.png" alt="" class="feature-icon-art" />
            <h3>Google Drive Videos &amp; Slides</h3>
            <p>Paste a Google Drive, Google Slides, YouTube, or PowerPoint link. Students view the lesson right inside the app with zero server storage used.</p>
          </div>
          <div class="feature-tile-card">
            <img src="assets/icons/shield.png" alt="" class="feature-icon-art" />
            <h3>Public &amp; Secret Class Codes</h3>
            <p>Publish lessons openly to Lessons Corner, or lock class quizzes behind a private Lesson Code + Password saved to your teacher account.</p>
          </div>
          <div class="feature-tile-card">
            <img src="assets/icons/trophy.png" alt="" class="feature-icon-art" />
            <h3>1-Click APK Lesson Packs</h3>
            <p>Download any curated lesson as a <code>.syntaxlesson.json</code> package with computed road anchor points ready for the SYNTAXTILES Android app.</p>
          </div>
        </div>

        <div class="tray-box landing-bottom-cta">
          <div>
            <h2 style="margin:0 0 4px; font-family:var(--font-display); font-size:28px; color:#FFE88A;">
              Ready to Start Your Grammar Adventure?
            </h2>
            <p style="margin:0; color:#CBD5E1; font-size:14.5px;">
              Download SYNTAXTILES v1.1.5 for Android, Windows, or Linux, try public lessons in Lessons Corner, or create a free teacher account to unlock Teacher Dashboard &amp; Lesson Studio.
            </p>
          </div>
          <div class="hero-cta-row">
            <a class="btn btn--gold btn--lg" href="https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.apk" target="_blank" rel="noopener noreferrer">
              Download APK v1.1.5
            </a>
            <a class="btn btn--slate" href="https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.exe" target="_blank" rel="noopener noreferrer">
              Windows EXE
            </a>
            <a class="btn btn--slate" href="https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES-x86_64.AppImage" target="_blank" rel="noopener noreferrer">
              Linux AppImage
            </a>
            <button type="button" id="land-bottom-teacher" class="btn btn--emerald">
              ${user ? 'Go to Teacher Dashboard' : 'Create Teacher Account'}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- DEVELOPMENT TEAM -->
    <section class="wood-panel" style="margin-top:26px;">
      <div class="parchment-body">
        <div class="landing-section-head">
          <span class="ribbon-header">Development Team</span>
          <p class="hero-sub" style="margin:10px auto 0; text-align:center;">
            Built by the SYNTAXTILES development team.
          </p>
        </div>

        <div class="dev-team-grid">
          <a class="feature-tile-card dev-member-card" href="https://github.com/EruzaDev" target="_blank" rel="noopener noreferrer">
            <div class="dev-member-avatar" aria-hidden="true">E</div>
            <div>
              <h3>EruzaDev</h3>
              <p>SYNTAXTILES Developer &bull; github.com/EruzaDev</p>
            </div>
          </a>
          <a class="feature-tile-card dev-member-card" href="https://github.com/jiannxyz" target="_blank" rel="noopener noreferrer">
            <div class="dev-member-avatar dev-member-avatar--emerald" aria-hidden="true">J</div>
            <div>
              <h3>jiannxyz</h3>
              <p>SYNTAXTILES Developer &bull; github.com/jiannxyz</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  `;

  // Interactive phone screen switcher
  const imgEl = container.querySelector('#hero-phone-img');
  const titleEl = container.querySelector('#hero-phone-title');
  const capEl = container.querySelector('#hero-phone-cap');

  container.querySelectorAll('[data-screen-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScreenIdx = Number(btn.dataset.screenIdx);
      const sc = APP_SCREENS[activeScreenIdx];
      if (!sc) return;
      imgEl.src = sc.src;
      imgEl.alt = sc.title;
      titleEl.textContent = sc.title;
      capEl.textContent = sc.caption;
      container.querySelectorAll('[data-screen-idx]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
    });
  });

  container.querySelector('#land-go-corner')?.addEventListener('click', () => ctx.navigate('lessons'));
  container.querySelector('#land-go-dash')?.addEventListener('click', () => ctx.navigate('dashboard'));
  container.querySelector('#land-go-login')?.addEventListener('click', () => {
    ctx.authTab = 'login';
    ctx.navigate('account');
  });
  container.querySelector('#land-bottom-teacher')?.addEventListener('click', () => {
    if (user) {
      ctx.navigate('dashboard');
    } else {
      ctx.authTab = 'register';
      ctx.navigate('account');
    }
  });
}
