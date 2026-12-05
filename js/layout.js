/* Hansarmark — © 2026 Hansarmark — MIT
   Éléments communs à toutes les pages : barre haute + menu burger (mobile),
   barre latérale (bureau) et pied de page. Les pages ne contiennent que
   <div id="site-nav"></div> et <footer id="site-footer"></footer>.
   Chargé avant main.js : I18N.init() traduit ensuite ce qui est injecté ici. */
(function () {
  "use strict";
  var root = document.documentElement.getAttribute("data-root") || "";
  var page = document.body.getAttribute("data-page") || "";
  function cur(name) { return page === name ? ' aria-current="page"' : ""; }

  var brand =
    '<a class="brand" href="' + root + 'index.html">' +
      '<img class="logo" src="' + root + 'favicon.svg" width="44" height="44" alt="">' +
      '<span><span class="brand-name">Hansarmark</span>' +
      '<small data-i18n="collectivisation · opensource">collectivisation · opensource</small></span>' +
    "</a>";

  var html =
    '<header class="topbar">' + brand +
      '<button type="button" class="burger" aria-controls="sidebar" aria-expanded="false" ' +
        'aria-label="Menu" data-i18n-aria-label="Menu"><span></span><span></span><span></span></button>' +
    "</header>" +
    '<aside class="sidebar" id="sidebar">' + brand +
      `<nav aria-label="Navigation principale" data-i18n-aria-label="Navigation principale">
        <a href="${root}index.html"${cur("home")} data-i18n="Accueil">Accueil</a>
        <a href="${root}outils/"${cur("outils")} data-i18n="Outils">Outils</a>
        <a href="${root}organisation.html"${cur("organisation")} data-i18n="L'organisation">L'organisation</a>
        <a href="${root}feuille-de-route.html"${cur("feuille-de-route")} data-i18n="Feuille de route">Feuille de route</a>
        <a href="${root}contribuer.html"${cur("contribuer")} data-i18n="Contribuer">Contribuer</a>
      </nav>
      <p class="side-note" data-i18n="Des outils qui tournent chez toi, pas chez nous. 100 % statique, 100 % libre.">Des outils qui tournent chez toi, pas chez nous. 100 % statique, 100 % libre.</p>
      <label class="lang"><span data-i18n="Langue">Langue</span>
        <select id="lang"><option value="fr">Français</option></select>
      </label>` +
    "</aside>" +
    '<div class="scrim" id="scrim"></div>';

  var ph = document.getElementById("site-nav");
  if (ph) { ph.insertAdjacentHTML("beforebegin", html); ph.remove(); }

  var foot = document.getElementById("site-footer");
  if (foot) {
    foot.className = "site-footer";
    foot.innerHTML =
      '<p>© ' + new Date().getFullYear() + ' Hansarmark · ' +
      '<a href="https://opensource.org/license/mit" rel="noopener" data-i18n="Licence MIT">Licence MIT</a> · ' +
      '<span data-i18n="Site statique, sans cookie, sans traceur.">Site statique, sans cookie, sans traceur.</span></p>';
  }

  /* Menu burger */
  var btn = document.querySelector(".burger");
  var scrim = document.getElementById("scrim");
  var desktop = matchMedia("(min-width: 900px)");
  function setOpen(open) {
    document.body.classList.toggle("nav-open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (btn) {
    btn.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("nav-open"));
    });
  }
  if (scrim) scrim.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
      setOpen(false);
      if (btn) btn.focus();
    }
  });
  document.querySelectorAll(".sidebar nav a").forEach(function (a) {
    a.addEventListener("click", function () { setOpen(false); });
  });
  var onResize = function () { if (desktop.matches) setOpen(false); };
  if (desktop.addEventListener) desktop.addEventListener("change", onResize);
  else if (desktop.addListener) desktop.addListener(onResize);
})();