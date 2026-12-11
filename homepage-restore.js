/* NASME homepage-restore — load last good restore, then inject logos */
(function () {
  var SRC = 'https://cdn.jsdelivr.net/gh/Deviant08/NASME-fitness-gym-frontend@25dde53/homepage-restore.js';

  function applySiteLogos(root) {
    var scope = root || document;
    var headerDark = 'Assets/Header%20dark.png';
    var headerLight = 'Assets/Header%20light.png';
    var fullDark = 'Assets/Dark%20version.png';
    var fullLight = 'Assets/Light%20version.png';
    function pairHeader() {
      return '<span class="brand-logo" aria-label="NASME GYM">' +
        '<img class="logo-on-dark" src="' + headerDark + '" alt="NASME GYM" />' +
        '<img class="logo-on-light" src="' + headerLight + '" alt="NASME GYM" />' +
        '</span>';
    }
    function pairFull() {
      return '<span class="brand-logo" aria-label="NASME GYM">' +
        '<img class="logo-on-dark" src="' + fullDark + '" alt="NASME GYM" />' +
        '<img class="logo-on-light" src="' + fullLight + '" alt="NASME GYM" />' +
        '</span>';
    }
    scope.querySelectorAll('.nav_uno').forEach(function (el) {
      el.classList.add('has-logo-img');
      if (el.querySelector('.brand-logo')) return;
      var img = el.querySelector('.logo_img');
      if (img) img.remove();
      el.insertAdjacentHTML('afterbegin', pairHeader());
    });
    scope.querySelectorAll('.sidebar-logo').forEach(function (el) {
      if (el.querySelector('.brand-logo')) return;
      var text = el.querySelector('.logo-text');
      if (text) text.outerHTML = pairHeader();
    });
    scope.querySelectorAll('.lpl-brand, .footer-brand').forEach(function (el) {
      if (el.querySelector('img')) return;
      el.classList.add('brand-logo');
      el.innerHTML = pairFull();
    });
  }

  function afterRestore() {
    applySiteLogos(document);
    // Re-apply after landing inject settles
    setTimeout(function () { applySiteLogos(document); }, 400);
    setTimeout(function () { applySiteLogos(document); }, 1200);
  }

  fetch(SRC, { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('homepage-restore core missing');
      return r.text();
    })
    .then(function (code) {
      (0, eval)(code);
      afterRestore();
    })
    .catch(function (err) {
      console.error(err);
      afterRestore();
    });

  window.applySiteLogos = applySiteLogos;
})();
