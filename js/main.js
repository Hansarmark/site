/* Hansarmark — © 2026 Hansarmark — MIT
   Glitch du titre (hérité de Kryptik), puis démarrage de la traduction.
   Le titre est brouillé à partir du texte déjà traduit : on attend donc
   que I18N ait fini de charger la langue (I18N.onChange). */
(function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var run = 0;

  function scramble(el, text, ms) {
    var id = ++run;
    if (calm) { el.textContent = text; return; }
    var chars = Array.from(text), noise = "#%&@$01<>/|+*?!", t0 = performance.now();
    (function frame(now) {
      if (id !== run) return;
      var p = Math.min(1, (now - t0) / ms), done = p * chars.length;
      el.textContent = chars.map(function (c, i) {
        return (i < done || /\s/.test(c)) ? c : noise[Math.floor(Math.random() * noise.length)];
      }).join("");
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }

  var h1 = document.querySelector("h1[data-scramble]");
  if (h1) {
    var source = h1.textContent;
    var current = function () { return h1.dataset.i18n ? I18N.t(h1.dataset.i18n) : source; };
    h1.addEventListener("click", function () { scramble(h1, current(), 700); });
    I18N.onChange(function () {
      var txt = current();
      h1.setAttribute("aria-label", txt);
      scramble(h1, txt, 900);
    });
  }

  I18N.init();
})();