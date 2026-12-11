/* NASME GYM app.js — loads full logic from last good commit, uses Render API */
(function () {
  var SRC = 'https://cdn.jsdelivr.net/gh/Deviant08/NASME-fitness-gym-frontend@8fddf7e/app.js';
  var API_RENDER = 'https://nasme-fitness-gym-backend.onrender.com/api';
  var API_RAILWAY = 'https://nasme-fitness-gym-backend-production.up.railway.app/api';

  function boot(code) {
    code = String(code).split(API_RAILWAY).join(API_RENDER);
    // Ensure both possible add-member button ids are wired after init
    var extra = "\n;(function(){var a=document.getElementById('add-member-btn');var b=document.getElementById('btn-add-member');var open=typeof openMemberForm==='function'?function(){openMemberForm(null)}:null;if(open){if(a&&!a._nasme){a._nasme=1;a.addEventListener('click',open);}if(b&&!b._nasme){b._nasme=1;b.addEventListener('click',open);}}})();\n";
    try {
      (0, eval)(code + extra);
    } catch (err) {
      console.error('NASME app.js boot failed', err);
    }
  }

  fetch(SRC, { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('Failed to load app core ' + r.status);
      return r.text();
    })
    .then(boot)
    .catch(function (err) {
      console.error(err);
      document.addEventListener('DOMContentLoaded', function () {
        var t = document.getElementById('toast');
        if (t) {
          t.textContent = 'App failed to load. Check network.';
          t.className = 'toast toast-error show';
        }
      });
    });
})();
