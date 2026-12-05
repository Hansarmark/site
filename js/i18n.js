/* Hansarmark — © 2026 Hansarmark — MIT
   Moteur de traduction (data-i18n="texte source").
   Les langues sont des fichiers locales/<code>.json
   produits par tools/po2json.py à partir de locales/<code>.po (gettext), avec
   locales/index.json qui liste les langues disponibles pour le menu. */
window.I18N = (function () {
  "use strict";
  var root = document.documentElement.getAttribute("data-root") || "";
  var dict = {}, lang = "fr", listeners = [], ticket = 0, available = { fr: "Français" };

  function t(s, v) {
    var out = Object.prototype.hasOwnProperty.call(dict, s) ? dict[s] : s;
    if (v) for (var k in v) out = out.split("{" + k + "}").join(v[k]);
    return out;
  }
  function apply(scope) {
    var r = scope || document;
    r.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    r.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) { el.placeholder = t(el.dataset.i18nPlaceholder); });
    r.querySelectorAll("[data-i18n-title]").forEach(function (el) { el.title = t(el.dataset.i18nTitle); });
    r.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel)); });
  }
  function load(l) {
    var mine = ++ticket;
    var done = Promise.resolve({});
    if (l !== "fr") {
      done = fetch(root + "locales/" + encodeURIComponent(l) + ".json")
        .then(function (r) { return r.ok ? r.json() : {}; })
        .catch(function () { return {}; });
    }
    return done.then(function (j) {
      if (mine !== ticket) return;            /* un choix plus récent a pris le relais */
      lang = l; dict = j;
      try { localStorage.setItem("hansarmark-lang", l); } catch (e) {}
      document.documentElement.lang = l;
      apply();
      listeners.forEach(function (f) { f(); });
    });
  }
  function fillMenu(sel) {
    sel.textContent = "";
    Object.keys(available).sort(function (a, b) {
      return a === "fr" ? -1 : b === "fr" ? 1 : available[a].localeCompare(available[b]);
    }).forEach(function (code) {
      var o = document.createElement("option");
      o.value = code; o.textContent = available[code];
      sel.appendChild(o);
    });
  }
  function pick() {
    var saved = null;
    try { saved = localStorage.getItem("hansarmark-lang"); } catch (e) {}
    if (saved && available[saved]) return saved;
    var prefs = navigator.languages || [navigator.language || "fr"];
    for (var i = 0; i < prefs.length; i++) {
      var p = String(prefs[i]).toLowerCase();
      for (var code in available) {
        if (p === code.toLowerCase() || p.split("-")[0] === code.toLowerCase()) return code;
      }
    }
    return "fr";
  }
  function init() {
    return fetch(root + "locales/index.json")
      .then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; })
      .then(function (idx) {
        for (var k in idx) if (typeof idx[k] === "string") available[k] = idx[k];
        var sel = document.getElementById("lang");
        var start = pick();
        if (sel) {
          fillMenu(sel);
          sel.value = start;
          sel.onchange = function () { load(sel.value); };
        }
        return load(start);
      });
  }
  return {
    t: t, apply: apply, init: init,
    lang: function () { return lang; },
    onChange: function (f) { listeners.push(f); }
  };
})();