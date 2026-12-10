const API_BASE = "https://nasme-fitness-gym-backend.onrender.com/api";

let currentUser = null;
let currentPage = 'dashboard';
let membersCache = [];
let previewMember = null;
let editingMemberId = null;
let memberStatusFilter = '';
let loginRole = 'staff';

async function api(file, method = 'GET', body = null, params = {}) {
  const [path, qs] = String(file).split('?');
  const url = new URL(`${API_BASE}/${path}`);
  if (qs) new URLSearchParams(qs).forEach((v, k) => url.searchParams.set(k, v));
  Object.entries(params || {}).forEach(([k, v]) => { if (v != null && v !== '') url.searchParams.set(k, v); });
  const opts = { method, credentials: 'include', headers: { 'Content-Type': 'application/json' } };
  if (body && method !== 'GET') opts.body = JSON.stringify(body);
  let res;
  try { res = await fetch(url, opts); } catch (err) { throw new Error('Failed to fetch — check network or backend status'); }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }
function dash(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast toast-${type} show`;
  setTimeout(() => t.classList.remove('show'), 3500);
}
function formatNaira(n) { return '₦' + Number(n || 0).toLocaleString(); }
function formatDate(d) {
  if (!d) return '—';
  try {
    const s = String(d).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const [y, m, day] = s.split('-').map(Number);
      return new Date(y, m - 1, day).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
    }
    return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return d; }
}
function formatDateTime(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return d; }
}

const SVG_PERSON_Q = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 19c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6"/><circle cx="18.5" cy="7.5" r="3.2"/><path d="M18.5 6.2c.7 0 1.2.4 1.2 1.1 0 .6-.3.9-.8 1.2l-.3.2v.7"/><circle cx="18.5" cy="11.1" r=".55" fill="currentColor" stroke="none"/></svg>`;
const SVG_CLOCK = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`;

function isAdmin() {
  const role = (currentUser?.role || '').toLowerCase();
  return role === 'admin' || role === 'superadmin';
}
function showLanding() {
  document.getElementById('login-overlay')?.classList.add('hidden');
  document.getElementById('dashboard-app')?.classList.add('hidden');
  document.getElementById('site-main')?.classList.remove('hidden');
  document.querySelectorAll('.modal-overlay').forEach(el => { if (el.id !== 'login-overlay') el.classList.remove('open'); });
}
function setLoginRole(role) {
  loginRole = role === 'member' ? 'member' : 'staff';
  document.querySelectorAll('#login-role-toggle .role-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.role === loginRole);
  });
  const staffFields = document.getElementById('login-fields-staff');
  const memberFields = document.getElementById('login-fields-member');
  const sub = document.getElementById('login-sub');
  if (loginRole === 'member') {
    staffFields?.classList.add('hidden');
    memberFields?.classList.remove('hidden');
    if (sub) sub.textContent = 'Member — code & phone number';
  } else {
    memberFields?.classList.add('hidden');
    staffFields?.classList.remove('hidden');
    if (sub) sub.textContent = 'Staff or admin — username & password';
  }
  document.getElementById('login-error')?.classList.remove('show');
}
function openLogin() {
  document.getElementById('login-overlay')?.classList.remove('hidden');
  setLoginRole(loginRole || 'staff');
  const focusId = loginRole === 'member' ? 'login-member-code' : 'login-user';
  const el = document.getElementById(focusId);
  if (el) setTimeout(() => el.focus(), 50);
}
async function checkSession() {
  try {
    const json = await api('auth.php?action=me');
    if (json.user) { currentUser = json.user; showDashboard(); return true; }
  } catch (_) {}
  showLanding();
  return false;
}
function showDashboard() {
  document.getElementById('login-overlay')?.classList.add('hidden');
  document.getElementById('site-main')?.classList.add('hidden');
  document.getElementById('dashboard-app')?.classList.remove('hidden');
  applyRoleUI();
  navigate(isAdmin() ? 'dashboard' : 'members');
}
function applyRoleUI() {
  $$('.admin-only').forEach(el => { el.style.display = isAdmin() ? '' : 'none'; });
}
function navigate(page) {
  currentPage = page;
  $$('.nav-item[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  $$('.page').forEach(el => el.classList.toggle('hidden', el.id !== `page-${page}`));
  if (page === 'dashboard') loadDashboard();
  if (page === 'members') loadMembers();
  if (page === 'staff') loadStaff();
  if (page === 'equipment') loadEquipment();
  if (page === 'payments') loadPayments();
}
async function doLogin() {
  const err = document.getElementById('login-error');
  err?.classList.remove('show');
  try {
    if (loginRole === 'member') {
      const code = document.getElementById('login-member-code')?.value.trim();
      const phone = document.getElementById('login-member-phone')?.value.trim();
      if (!code || !phone) throw new Error('Enter member code and phone');
      const json = await api('auth.php?action=member_login', 'POST', { code, phone });
      if (json.redirect || json.ok) {
        window.location.href = 'member-portal.html';
        return;
      }
      throw new Error(json.error || 'Login failed');
    }
    const username = document.getElementById('login-user')?.value.trim();
    const password = document.getElementById('login-pass')?.value;
    if (!username || !password) throw new Error('Enter username and password');
    const json = await api('auth.php?action=login', 'POST', { username, password });
    currentUser = json.user;
    showDashboard();
    showToast('Welcome back');
  } catch (e) {
    if (err) { err.textContent = e.message; err.classList.add('show'); }
  }
}
async function doLogout() {
  try { await api('auth.php?action=logout', 'POST', {}); } catch (_) {}
  currentUser = null;
  showLanding();
}
async function loadDashboard() { /* implemented below in full file */ }

function initApp() {
  $$('.nav-item[data-page]').forEach(item => item.addEventListener('click', () => navigate(item.dataset.page)));
  document.getElementById('logout-btn')?.addEventListener('click', doLogout);
  document.getElementById('back-to-site')?.addEventListener('click', showLanding);
  document.getElementById('login-btn')?.addEventListener('click', doLogin);
  document.getElementById('login-pass')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('login-user')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('login-member-code')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('login-member-phone')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.querySelectorAll('#login-role-toggle .role-pill').forEach(btn => {
    btn.addEventListener('click', () => setLoginRole(btn.dataset.role));
  });
  document.getElementById('open-login')?.addEventListener('click', openLogin);
  document.getElementById('close-login')?.addEventListener('click', () => document.getElementById('login-overlay')?.classList.add('hidden'));
  document.getElementById('add-member-btn')?.addEventListener('click', () => openMemberForm(null));
  document.getElementById('btn-add-member')?.addEventListener('click', () => openMemberForm(null));
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.filter-pill[data-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill[data-status]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      memberStatusFilter = btn.dataset.status || '';
      loadMembers();
    });
  });
  checkSession();
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}
function openMemberForm() { openModal('member-modal'); }
async function loadMembers() {}
async function loadStaff() {}
async function loadEquipment() {}
async function loadPayments() {}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
