/* theme-init.js — classic script, not a module.
   Synchronous in <head>, before CSS, so the first paint matches the saved theme. */
(function () {
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('nasme-theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
  } catch (e) {
    theme = 'dark';
  }
  document.documentElement.setAttribute('data-theme', theme);
})();
