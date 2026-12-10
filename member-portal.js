const API_BASE = 'https://nasme-fitness-gym-backend-production.up.railway.app/api';
let currentMember = null;

async function api(file, method = 'GET', body = null) {
  const url = new URL(`${API_BASE}/${file}`);
  const opts = { method, credentials: 'include', headers: { 'Content-Type': 'application/json' } };
  if (body && method !== 'GET') opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Error ${res.status}`);
  return json;
}

function showAlert(msg, type = 'success') {
  const a = document.getElementById('portal-alert');
  if (!a) return;
  a.className = `alert alert-${type} show`;
  a.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${msg}`;
  setTimeout(() => a.classList.remove('show'), 4000);
}

function fmtDate(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return d; }
}
function fmtDateTime(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return d; }
}

function showLogin() {
  document.getElementById('login-screen')?.classList.remove('hidden');
  document.getElementById('portal-app')?.classList.add('hidden');
}
function showPortal() {
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('portal-app')?.classList.remove('hidden');
}

function renderStreak(streak) {
  const s = streak || {};
  const active = !!s.streak_active;
  const consecutive = s.consecutive_days || 0;
  const threshold = s.streak_threshold || 5;
  const display = active ? (s.streak || consecutive) : 0;
  const progress = Math.min(consecutive, threshold);

  const val = document.getElementById('sm-streak');
  const sub = document.getElementById('sm-streak-sub');
  const bar = document.getElementById('sm-streak-bar');
  if (val) val.textContent = String(display);
  if (sub) {
    sub.textContent = active
      ? (consecutive + ' days in a row')
      : ('Building: ' + consecutive + '/' + threshold + ' days');
  }
  if (bar) {
    bar.style.width = Math.round((progress / threshold) * 100) + '%';
    bar.classList.toggle('active', active);
  }
}

async function checkSession() {
  try {
    const json = await api('member-auth.php?action=me');
    if (json.member) {
      currentMember = json.member;
      showPortal();
      loadProfile();
    } else showLogin();
  } catch (_) { showLogin(); }
}

async function attemptLogin() {
  const code = document.getElementById('m-code')?.value.trim();
  const phone = document.getElementById('m-phone')?.value.trim();
  const err = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');
  if (!code || !phone) {
    if (err) { err.textContent = 'Enter your member code and phone number.'; err.classList.add('show'); }
    return;
  }
  if (btn) { btn.disabled = true; btn.textContent = 'Signing in...'; }
  if (err) err.classList.remove('show');
  try {
    const json = await api('member-auth.php?action=login', 'POST', { member_code: code, phone });
    currentMember = json.member;
    showPortal();
    loadProfile();
  } catch (e) {
    if (err) { err.textContent = e.message || 'Login failed'; err.classList.add('show'); }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Sign In →'; }
  }
}

async function loadProfile() {
  try {
    const json = await api('member-auth.php?action=profile');
    renderProfile(json.member, json.payments || [], json.checkins || [], json.streak || json.member?.streak);
  } catch (e) {
    showAlert(e.message || 'Could not load profile', 'error');
  }
}

function renderProfile(member, payments, checkins, streak) {
  currentMember = member;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('portal-name', member.full_name || '—');
  set('portal-code', member.member_code || '—');
  set('mc-name', member.full_name || '—');
  set('mc-code', member.member_code || '—');
  set('mc-plan', member.plan || '—');
  set('mc-joined', member.joined_at || member.start_date ? ('Joined ' + fmtDate(member.joined_at || member.start_date)) : '—');
  set('mc-expires', member.expires_at ? ('Expires ' + fmtDate(member.expires_at)) : 'Expires —');
  set('mc-status', member.status || '—');
  set('sm-checkins', member.checkins ?? '0');
  set('sm-expires', fmtDate(member.expires_at));
  set('sm-payments', payments.length);
  renderStreak(streak || member.streak);
  const av = document.getElementById('portal-avatar');
  if (av && member.full_name) av.textContent = member.full_name.charAt(0).toUpperCase();

  const ct = document.getElementById('portal-checkins-tbody');
  if (ct) {
    ct.innerHTML = !checkins.length
      ? `<tr><td colspan="2"><div class="empty-state">No check-ins yet. Tap “Check in now” when you arrive.</div></td></tr>`
      : checkins.map((c, i) => `<tr><td>${checkins.length - i}</td><td>${fmtDateTime(c.checked_in_at)}</td></tr>`).join('');
  }

  const tbody = document.getElementById('portal-payments-tbody');
  if (tbody) {
    tbody.innerHTML = payments.length === 0
      ? `<tr><td colspan="6"><div class="empty-state">No payments yet.</div></td></tr>`
      : payments.map(p => `
          <tr>
            <td><span class="txn-code">${p.txn_code || ''}</span></td>
            <td>${p.plan || ''}</td>
            <td class="pay-amount">₦${Number(p.amount || 0).toLocaleString()}</td>
            <td>${p.method || ''}</td>
            <td><span class="badge badge-${(p.status || '').toLowerCase() === 'completed' ? 'active' : 'pending'}">${p.status || ''}</span></td>
            <td>${p.paid_at || ''}</td>
          </tr>`).join('');
  }
}

async function doCheckIn() {
  const btn = document.getElementById('checkin-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Checking in...'; }
  try {
    const json = await api('member-auth.php?action=checkin', 'POST', {});
    showAlert(json.message || 'Checked in successfully!');
    loadProfile();
  } catch (e) {
    showAlert(e.message || 'Check-in failed', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '✓ Check in now'; }
  }
}

async function logout() {
  try { await api('member-auth.php?action=logout', 'POST'); } catch (_) {}
  currentMember = null;
  showLogin();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-btn')?.addEventListener('click', attemptLogin);
  document.getElementById('m-code')?.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });
  document.getElementById('m-phone')?.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });
  document.getElementById('logout-btn')?.addEventListener('click', logout);
  document.getElementById('checkin-btn')?.addEventListener('click', doCheckIn);
  checkSession();
});
