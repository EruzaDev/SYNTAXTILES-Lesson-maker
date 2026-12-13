// Teacher Authentication (Sign In / Create Account) & Account Dashboard View

import { escapeHtml } from '../tiles.js';
import {
  changeAccountPassword,
  createEmptyLesson,
  getCurrentUser,
  listMyLessons,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateAccountProfile
} from '../store.js';

export function renderAuthGate(container, ctx, redirectAfter = 'dashboard') {
  let mode = ctx.authTab || 'login'; // 'login' | 'register'

  container.innerHTML = `
    <section class="wood-panel" style="max-width:560px; margin:16px auto;">
      <div class="parchment-body">
        <div style="text-align:center; margin-bottom:18px;">
          <span class="ribbon-header">${mode === 'login' ? 'Teacher Sign In' : 'Create Teacher Account'}</span>
          <p class="hero-sub" style="margin:12px auto 0;">
            ${
              mode === 'login'
                ? 'Sign in to access your private Teacher Dashboard, edit your saved lessons, and manage class codes.'
                : 'Create a free teacher account so all curated lessons you build are saved securely to your dashboard.'
            }
          </p>
        </div>

        <div style="display:flex; gap:8px; justify-content:center; margin-bottom:18px;">
          <button type="button" class="btn ${mode === 'login' ? 'btn--emerald' : 'btn--ivory'}" data-auth-mode="login">Sign In</button>
          <button type="button" class="btn ${mode === 'register' ? 'btn--emerald' : 'btn--ivory'}" data-auth-mode="register">Create Account</button>
        </div>

        ${
          mode === 'login'
            ? `
            <form id="auth-login-form" style="display:flex; flex-direction:column; gap:13px;">
              <div class="field-group">
                <label class="field-label" for="login-email">Email Address</label>
                <input id="login-email" type="email" class="input" placeholder="teacher@school.edu" required autocomplete="email" />
              </div>
              <div class="field-group">
                <label class="field-label" for="login-pass">Password</label>
                <input id="login-pass" type="password" class="input" placeholder="••••••••" required autocomplete="current-password" />
              </div>
              <div id="auth-error" style="color:var(--danger); font-size:13px; font-weight:700;"></div>
              <button type="submit" class="btn btn--emerald btn--lg" style="width:100%;">Sign In to My Dashboard</button>
            </form>

            <div class="tray-box" style="margin-top:16px; font-size:12.5px; color:#CBD5E1;">
              <strong style="color:#FFE88A;">Demo Teacher Account:</strong>
              Email <code style="color:#FFFBF0; font-family:var(--font-mono);">elena@syntaxtiles.edu</code> &bull;
              Password <code style="color:#FFFBF0; font-family:var(--font-mono);">teacher123</code>
            </div>
            `
            : `
            <form id="auth-register-form" style="display:flex; flex-direction:column; gap:13px;">
              <div class="field-group">
                <label class="field-label" for="reg-name">Full Name</label>
                <input id="reg-name" class="input" placeholder="e.g., Mr. Marco Villanueva" required autocomplete="name" />
              </div>
              <div class="field-group">
                <label class="field-label" for="reg-school">School / Department (Optional)</label>
                <input id="reg-school" class="input" placeholder="e.g., Emerald Meadows High School" />
              </div>
              <div class="field-group">
                <label class="field-label" for="reg-email">Email Address</label>
                <input id="reg-email" type="email" class="input" placeholder="teacher@school.edu" required autocomplete="email" />
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="field-group">
                  <label class="field-label" for="reg-pass">Password (min 6 chars)</label>
                  <input id="reg-pass" type="password" class="input" minlength="6" placeholder="••••••••" required autocomplete="new-password" />
                </div>
                <div class="field-group">
                  <label class="field-label" for="reg-pass2">Confirm Password</label>
                  <input id="reg-pass2" type="password" class="input" minlength="6" placeholder="••••••••" required autocomplete="new-password" />
                </div>
              </div>
              <div id="auth-error" style="color:var(--danger); font-size:13px; font-weight:700;"></div>
              <button type="submit" class="btn btn--gold btn--lg" style="width:100%;">Create Teacher Account</button>
            </form>
            `
        }
      </div>
    </section>
  `;

  container.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.authTab = btn.dataset.authMode;
      renderAuthGate(container, ctx, redirectAfter);
    });
  });

  if (mode === 'login') {
    container.querySelector('#auth-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = container.querySelector('#login-email').value;
      const password = container.querySelector('#login-pass').value;
      const errEl = container.querySelector('#auth-error');
      errEl.textContent = '';

      const res = await loginAccount({ email, password });
      if (!res.ok) {
        errEl.textContent = res.error;
        return;
      }
      ctx.refreshAccountUI();
      ctx.toast(`Welcome back, ${res.user.name}!`);
      ctx.navigate(redirectAfter);
    });
  } else {
    container.querySelector('#auth-register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = container.querySelector('#reg-name').value;
      const school = container.querySelector('#reg-school').value;
      const email = container.querySelector('#reg-email').value;
      const password = container.querySelector('#reg-pass').value;
      const pass2 = container.querySelector('#reg-pass2').value;
      const errEl = container.querySelector('#auth-error');
      errEl.textContent = '';

      if (password !== pass2) {
        errEl.textContent = 'Passwords do not match.';
        return;
      }

      const res = await registerAccount({ name, email, password, school });
      if (!res.ok) {
        errEl.textContent = res.error;
        return;
      }
      ctx.refreshAccountUI();
      ctx.toast(`Account created! Welcome, ${res.user.name}!`);
      ctx.navigate(redirectAfter);
    });
  }
}

export async function renderAccountDashboard(container, ctx) {
  const user = getCurrentUser();
  if (!user) {
    renderAuthGate(container, ctx, 'account');
    return;
  }

  const myLessons = await listMyLessons();
  const publicCount = myLessons.filter((l) => l.visibility === 'public').length;
  const privateCount = myLessons.filter((l) => l.visibility === 'private').length;
  const totalDownloads = myLessons.reduce((sum, l) => sum + (Number(l.downloads) || 0), 0);
  const memberDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Today';

  container.innerHTML = `
    <section class="wood-panel">
      <div class="parchment-body">
        <div class="section-toolbar">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            <img src="assets/ui/female_avatar.png" alt="" style="width:58px; height:58px; object-fit:contain; background:var(--parchment-deep); border:2.5px solid var(--wood-frame); border-radius:16px; padding:4px;" />
            <div>
              <span class="ribbon-header">Account Dashboard</span>
              <div style="margin-top:6px;">
                <strong style="font-size:18px;">${escapeHtml(user.name)}</strong>
                <span class="pill pill--slate" style="margin-left:8px; font-family:var(--font-mono);">${escapeHtml(user.email)}</span>
              </div>
              <div class="helper-text">${escapeHtml(user.school || 'Independent Educator')} &bull; Member since ${escapeHtml(memberDate)}</div>
            </div>
          </div>

          <div class="hero-cta-row">
            <button type="button" id="acct-go-dash" class="btn btn--emerald">My Saved Lessons (${myLessons.length})</button>
            <button type="button" id="acct-new-lesson" class="btn btn--gold">+ New Lesson</button>
            <button type="button" id="acct-logout" class="btn btn--danger">Sign Out</button>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-tile">
            <div class="stat-tile-icon" style="background:#DCFCE7;"><img src="assets/icons/book.png" alt="" /></div>
            <div>
              <div class="stat-value">${myLessons.length}</div>
              <div class="stat-label">Saved to Your Account</div>
            </div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-icon" style="background:#FEF3C7;"><img src="assets/icons/star_gold.png" alt="" /></div>
            <div>
              <div class="stat-value">${publicCount}</div>
              <div class="stat-label">Published Publicly</div>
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
              <div class="stat-label">Student APK Downloads</div>
            </div>
          </div>
        </div>

        <div class="studio-grid-2">
          <form id="acct-profile-form" class="play-stage-card" style="display:flex; flex-direction:column; gap:12px;">
            <h2 style="margin:0; font-family:var(--font-display); font-size:24px;">Profile Settings</h2>
            <div class="field-group">
              <label class="field-label" for="acct-name">Display Name (shown on lessons)</label>
              <input id="acct-name" class="input" value="${escapeHtml(user.name)}" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="acct-school">School / Department</label>
              <input id="acct-school" class="input" value="${escapeHtml(user.school || '')}" placeholder="e.g., Emerald Meadows High School" />
            </div>
            <div class="field-group">
              <label class="field-label">Email Address</label>
              <input class="input input--mono" value="${escapeHtml(user.email)}" disabled />
            </div>
            <div>
              <button type="submit" class="btn btn--emerald">Save Profile Changes</button>
            </div>
          </form>

          <form id="acct-pass-form" class="play-stage-card" style="display:flex; flex-direction:column; gap:12px;">
            <h2 style="margin:0; font-family:var(--font-display); font-size:24px;">Change Password</h2>
            <div class="field-group">
              <label class="field-label" for="acct-cur-pass">Current Password</label>
              <input id="acct-cur-pass" type="password" class="input" required autocomplete="current-password" />
            </div>
            <div class="field-group">
              <label class="field-label" for="acct-new-pass">New Password (min 6 chars)</label>
              <input id="acct-new-pass" type="password" class="input" minlength="6" required autocomplete="new-password" />
            </div>
            <div id="acct-pass-msg" style="font-size:13px; font-weight:700;"></div>
            <div>
              <button type="submit" class="btn btn--slate">Update Password</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `;

  container.querySelector('#acct-go-dash').addEventListener('click', () => ctx.navigate('dashboard'));
  container.querySelector('#acct-new-lesson').addEventListener('click', () => {
    ctx.openStudio(createEmptyLesson(user.name), 1);
  });
  container.querySelector('#acct-logout').addEventListener('click', async () => {
    await logoutAccount();
    ctx.draftLesson = null;
    ctx.refreshAccountUI();
    ctx.toast('Signed out successfully.');
    ctx.navigate('lessons');
  });

  container.querySelector('#acct-profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = container.querySelector('#acct-name').value;
    const school = container.querySelector('#acct-school').value;
    const res = await updateAccountProfile({ name, school });
    if (!res.ok) {
      ctx.toast(res.error);
      return;
    }
    ctx.refreshAccountUI();
    ctx.toast('Profile saved!');
    renderAccountDashboard(container, ctx);
  });

  container.querySelector('#acct-pass-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = container.querySelector('#acct-cur-pass').value;
    const newPassword = container.querySelector('#acct-new-pass').value;
    const msgEl = container.querySelector('#acct-pass-msg');
    const res = await changeAccountPassword({ currentPassword, newPassword });
    if (!res.ok) {
      msgEl.style.color = 'var(--danger)';
      msgEl.textContent = res.error;
      return;
    }
    msgEl.style.color = 'var(--success)';
    msgEl.textContent = 'Password updated successfully!';
    container.querySelector('#acct-cur-pass').value = '';
    container.querySelector('#acct-new-pass').value = '';
  });
}
