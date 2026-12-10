/* NASME GYM — light / dark theme */
  var KEY = 'nasme-theme';

  function preferred() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
    return 'dark';
  }

  function apply(theme) {
    theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      var next = theme === 'dark' ? 'light' : 'dark';
      btn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.title = (theme === 'dark' ? 'Dark' : 'Light') + ' mode — click to switch';
    });
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    apply(cur === 'dark' ? 'light' : 'dark');
  }

  var ICON_SUN = '<span class="theme-toggle-icon sun"><svg class="hi" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3V5.25M18.364 5.63604L16.773 7.22703M21 12H18.75M18.364 18.364L16.773 16.773M12 18.75V21M7.22703 16.773L5.63604 18.364M5.25 12H3M7.22703 7.22703L5.63604 5.63604M15.75 12C15.75 14.0711 14.0711 15.75 12 15.75C9.92893 15.75 8.25 14.0711 8.25 12C8.25 9.92893 9.92893 8.25 12 8.25C14.0711 8.25 15.75 9.92893 15.75 12Z"/></svg></span>';
  var ICON_MOON = '<span class="theme-toggle-icon moon"><svg class="hi" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.7519 15.0021C20.597 15.484 19.3296 15.7501 18 15.7501C12.6152 15.7501 8.25 11.3849 8.25 6.00011C8.25 4.67052 8.51614 3.40308 8.99806 2.24817C5.47566 3.71798 3 7.19493 3 11.2501C3 16.6349 7.36522 21.0001 12.75 21.0001C16.8052 21.0001 20.2821 18.5245 21.7519 15.0021Z"/></svg></span>';

  function toggleInner() {
    return '<span class="theme-toggle-track" aria-hidden="true">' +
      ICON_SUN + '<span class="theme-toggle-thumb"></span>' + ICON_MOON +
      '</span>';
  }

  function toggleHtml() {
    return '<button type="button" class="theme-toggle" data-theme-toggle aria-label="Toggle color theme">' +
      toggleInner() + '</button>';
  }

  function insertToggle(parent, where) {
    if (!parent || parent.querySelector('[data-theme-toggle]')) return;
    parent.insertAdjacentHTML(where || 'afterbegin', toggleHtml());
  }

  function mountThemeToggles() {
    var siteHeader = document.querySelector('.site-header');
    if (siteHeader && !siteHeader.querySelector('[data-theme-toggle]')) {
      var actions = siteHeader.querySelector('.header-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'header-actions';
        var login = siteHeader.querySelector('#open-login');
        if (login) {
          login.replaceWith(actions);
          actions.appendChild(login);
        } else {
          siteHeader.appendChild(actions);
        }
      }
      actions.insertAdjacentHTML('afterbegin', toggleHtml());
    }

    insertToggle(document.querySelector('#landing-page .nav-cta-group, header.hero .nav-cta-group'), 'afterbegin');
    insertToggle(document.querySelector('#landing-page .nav_bar, header.hero .nav_bar'), 'beforeend');

    var dashTop = document.querySelector('#dashboard-app .topbar');
    if (dashTop && !dashTop.querySelector('[data-theme-toggle]')) {
      dashTop.insertAdjacentHTML('beforeend', toggleHtml());
    }

    insertToggle(document.querySelector('#portal-app .topbar-right'), 'afterbegin');

    var loginCard = document.querySelector('#login-screen .login-card');
    if (loginCard && !loginCard.querySelector('[data-theme-toggle]')) {
      var wrap = document.createElement('div');
      wrap.className = 'theme-toggle-wrap';
      wrap.innerHTML = toggleHtml();
      loginCard.insertBefore(wrap, loginCard.firstChild);
    }

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      if (!btn.querySelector('svg')) btn.innerHTML = toggleInner();
      if (btn.dataset.wiredTheme) return;
      btn.dataset.wiredTheme = '1';
      btn.addEventListener('click', toggleTheme);
    });

    apply(document.documentElement.getAttribute('data-theme') || preferred());
    if (typeof window.applyHeroIcons === 'function') window.applyHeroIcons(document);
  }

  window.mountThemeToggles = mountThemeToggles;
  window.setNasmeTheme = apply;
  apply(preferred());

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountThemeToggles);
  else mountThemeToggles();

export { mountThemeToggles, apply as setNasmeTheme };
