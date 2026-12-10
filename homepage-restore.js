/* Restore original NASME landing page, keep current login + dashboard */
(function () {
  function landingEl() {
    return document.getElementById('landing-page') || document.getElementById('site-main');
  }

  function closeLoginModal() {
    const overlay = document.getElementById('login-overlay');
    if (!overlay) return;
    overlay.classList.add('hidden');
    overlay.classList.remove('open');
  }

  function openLoginModal() {
    const overlay = document.getElementById('login-overlay');
    if (!overlay) return;
    overlay.classList.remove('hidden');
    overlay.classList.add('open');
    const user = document.getElementById('login-user');
    if (user) setTimeout(function () { user.focus(); }, 50);
  }

  window.openLogin = openLoginModal;

  window.showLanding = function () {
    closeLoginModal();
    document.getElementById('dashboard-app')?.classList.add('hidden');
    const land = landingEl();
    if (land) land.classList.remove('hidden');
    document.querySelectorAll('.modal-overlay').forEach(function (el) {
      if (el.id !== 'login-overlay') el.classList.remove('open');
    });
  };

  const oldDash = window.showDashboard;
  window.showDashboard = function () {
    const land = landingEl();
    if (land) land.classList.add('hidden');
    closeLoginModal();
    if (typeof oldDash === 'function') oldDash();
    else document.getElementById('dashboard-app')?.classList.remove('hidden');
    applyStaffAccess();
    if (typeof navigate === 'function') navigate('dashboard');
  };

  const oldApply = window.applyRoleUI;
  window.applyRoleUI = function () {
    if (typeof oldApply === 'function') oldApply();
    applyStaffAccess();
  };

  function applyStaffAccess() {
    document.querySelectorAll('.nav-item[data-page]').forEach(function (el) {
      var page = el.getAttribute('data-page');
      if (page !== 'staff') {
        el.classList.remove('admin-only');
        el.style.display = '';
      } else {
        el.classList.add('admin-only');
      }
    });
    var roleText = (document.getElementById('sidebar-role')?.textContent || '').toLowerCase();
    var admin = roleText.indexOf('admin') !== -1;
    var staffNav = document.querySelector('.nav-item[data-page="staff"]');
    var staffPage = document.getElementById('page-staff');
    var addStaff = document.getElementById('add-staff-btn');
    if (staffNav) staffNav.style.display = admin ? '' : 'none';
    if (staffPage) staffPage.style.display = admin ? '' : 'none';
    if (addStaff) addStaff.style.display = admin ? '' : 'none';
  }

  function useSingleLoginSection() {
    var split = document.querySelector('.admin-entry') || document.querySelector('.entry-split');
    if (!split || split.dataset.singleLogin === '1') return;
    split.dataset.singleLogin = '1';
    split.innerHTML = '<div class="entry-box entry-box--dark" style="max-width:420px;margin:0 auto;text-align:center">' +
      '<div class="entry-icon">⚡</div>' +
      '<h3>Log In</h3>' +
      '<p>Members, staff, and admin use the same sign in.</p>' +
      '<button class="btn-maroon btn-entry" id="single-login-btn" type="button">Log In</button>' +
      '</div>';
  }

  function scrubPoolCopy(root) {
    root = root || document;
    root.querySelectorAll('.service-card, .price-features li, a, p, span').forEach(function (el) {
      if (!el.childElementCount && /pool/i.test(el.textContent || '')) {
        el.textContent = (el.textContent || '')
          .replace(/Full gym \+ pool access/gi, 'Full gym access')
          .replace(/Swimming Pool/gi, 'Boxing Studio');
      }
    });
  }

  function removeLandingExtras() {
    document.querySelectorAll('.ticker-bar, #ticker, .float-cta, #float-cta').forEach(function (el) {
      el.remove();
    });
  }

  function wireLandingButtons() {
    removeLandingExtras();
    applyStaffAccess();
    useSingleLoginSection();
    scrubPoolCopy();
    ['open-login','nav-login-btn','open-dashboard-btn','mob-login-link','open-member-login-btn','single-login-btn'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el || el.dataset.wiredHome) return;
      el.dataset.wiredHome = '1';
      el.addEventListener('click', function (e) { e.preventDefault(); openLoginModal(); });
    });
    document.querySelectorAll('.price-card a, .price-card button, .pricing-section a, .pricing-section button').forEach(function (a) {
      if (a.dataset.wiredHome) return;
      a.dataset.wiredHome = '1';
      a.addEventListener('click', function (e) { e.preventDefault(); openLoginModal(); });
    });
    document.getElementById('close-login')?.addEventListener('click', function (e) {
      e.preventDefault();
      closeLoginModal();
    });
    document.getElementById('back-to-site')?.addEventListener('click', function () {
      if (typeof showLanding === 'function') showLanding();
    });
    document.getElementById('nav-hamburger')?.addEventListener('click', function () {
      document.getElementById('mobile-nav-drawer')?.classList.add('open');
    });
    document.getElementById('mobile-nav-close')?.addEventListener('click', function () {
      document.getElementById('mobile-nav-drawer')?.classList.remove('open');
    });
    if (typeof window.applyHeroIcons === 'function') window.applyHeroIcons(document);
  }

  function equipmentVisual(item) {
    const name = (item.name || '').toLowerCase();
    const cat = (item.category || '').toLowerCase();
    const photos = {
      treadmill: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=60',
      bike: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=60',
      bench: 'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=800&q=60',
      dumbbell: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=60',
      row: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=60'
    };
    if (name.includes('tread')) return photos.treadmill;
    if (name.includes('bike') || name.includes('cycl')) return photos.bike;
    if (name.includes('bench')) return photos.bench;
    if (name.includes('dumb')) return photos.dumbbell;
    if (name.includes('row')) return photos.row;
    if (cat.includes('cardio')) return photos.treadmill;
    if (cat.includes('strength')) return photos.bench;
    return photos.dumbbell;
  }

  function equipmentIcon(cat) {
    cat = (cat || '').toLowerCase();
    var name = 'wrench-screwdriver';
    if (cat.includes('cardio')) name = 'fire';
    else if (cat.includes('strength')) name = 'bolt';
    if (typeof window.heroIcon === 'function') return window.heroIcon(name);
    return '';
  }

  window.renderEquipment = function (data) {
    data = data || [];
    let grid = document.getElementById('equip-grid');
    if (!grid) {
      const page = document.getElementById('page-equipment');
      if (page) {
        grid = document.createElement('div');
        grid.id = 'equip-grid';
        grid.className = 'equip-grid';
        page.appendChild(grid);
      }
    }
    if (!grid) return;
    if (!data.length) {
      grid.innerHTML = '<div class="empty-state">No equipment recorded.</div>';
      return;
    }
    grid.innerHTML = data.map(function (e) {
      return '<article class="equip-card"><div class="equip-photo" style="background-image:url(\'' + equipmentVisual(e) + '\')">' +
        equipmentIcon(e.category) + '</div><div class="equip-body"><div class="equip-name">' + (e.name || '') +
        '</div><div class="equip-meta">' + (e.category || '') + ' · Qty ' + (e.quantity ?? '—') +
        '</div><div class="equip-status">' + (e.status || '') + '</div></div></article>';
    }).join('');
  };

  async function injectOriginalLanding() {
    if (document.getElementById('landing-page')) {
      wireLandingButtons();
      showLanding();
      if (typeof window.mountThemeToggles === 'function') window.mountThemeToggles();
      if (typeof window.applyHeroIcons === 'function') window.applyHeroIcons(document);
      return;
    }
    try {
      const res = await fetch('https://cdn.jsdelivr.net/gh/Deviant08/NASME-fitness-gym-frontend@32d28bdc21c77fd0113b0a0f4626326e81f57fc1/index.html');
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const landing = doc.getElementById('landing-page');
      const current = document.getElementById('site-main');
      if (landing && current) {
        landing.querySelectorAll('.service-card').forEach(function (card) {
          if (/swim|pool/i.test(card.textContent)) {
            const icon = card.querySelector('.service-icon');
            const name = card.querySelector('.service-name');
            const desc = card.querySelector('.service-desc');
                        if (name) name.textContent = 'BOXING STUDIO';
            if (desc) desc.textContent = 'Heavy bags, pads, and coach-led sessions for cardio, coordination, and confidence.';
          }
        });
        landing.querySelectorAll('.ticker-bar, #ticker, .float-cta, #float-cta').forEach(function (el) { el.remove(); });
        current.replaceWith(landing);
      }
    } catch (e) {}
    wireLandingButtons();
    showLanding();
    if (typeof window.mountThemeToggles === 'function') window.mountThemeToggles();
    if (typeof window.applyHeroIcons === 'function') window.applyHeroIcons(document);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectOriginalLanding);
  else injectOriginalLanding();
})();
