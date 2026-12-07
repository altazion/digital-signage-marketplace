/* Socle commun des templates Altazion (copié dans chaque package par _tools/sync_shared.py : ne pas modifier la copie).
 *
 * Contrat de rendu v1 (Core-Business, SignageSlideTemplateContract) : Commerce insère dans le head
 * <script type="application/json" id="altazion-signage-slide">{"v":1,"slideId","orientation","durationSeconds","values"}</script>.
 * Sans ce bloc (ouverture locale du fichier, génération de la vignette), on lit les valeurs de démonstration du bloc
 * #demo-values de la page.
 */
(function () {
  "use strict";

  function readJson(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  var ctx = readJson("altazion-signage-slide");
  var demo = !ctx;
  if (!ctx) {
    ctx = { v: 1, slideId: null, durationSeconds: 10, values: readJson("demo-values") || {} };
    var q = /[?&]orientation=(landscape|portrait)/.exec(location.search);
    ctx.orientation = q ? q[1] : (innerHeight > innerWidth ? "portrait" : "landscape");
  }
  var values = ctx.values || {};
  var root = document.documentElement;

  function has(key) {
    var v = values[key];
    return v !== undefined && v !== null && !(typeof v === "string" && v.trim() === "");
  }
  function get(key, fallback) { return has(key) ? values[key] : fallback; }

  /* Image ou média : URL directe, référence { kind: "url", url }, ou référence résolue portant une url. */
  function mediaUrl(key) {
    var v = values[key];
    if (!v) return null;
    if (typeof v === "string") return v;
    if (typeof v === "object" && typeof v.url === "string" && v.url) return v.url;
    return null;
  }

  /* Texte : toujours en textContent, jamais en HTML. Élément masqué si la valeur est vide. */
  function text(selector, value) {
    var els = document.querySelectorAll(selector);
    for (var i = 0; i < els.length; i++) {
      var empty = value === undefined || value === null || String(value).trim() === "";
      els[i].textContent = empty ? "" : String(value);
      els[i].hidden = empty;
    }
  }

  function image(selector, url) {
    var els = document.querySelectorAll(selector);
    for (var i = 0; i < els.length; i++) {
      if (url) { els[i].src = url; els[i].hidden = false; } else { els[i].removeAttribute("src"); els[i].hidden = true; }
    }
  }

  /* Prix en euros, format français : 129 -> 129,00 € avec centimes en exposant. */
  function price(el, amount) {
    if (typeof amount !== "number" || !isFinite(amount)) { el.hidden = true; return; }
    var parts = amount.toFixed(2).split(".");
    el.textContent = "";
    el.appendChild(document.createTextNode(parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ")));
    var sup = document.createElement("sup");
    sup.textContent = "," + parts[1] + " €";
    el.appendChild(sup);
    el.hidden = false;
  }

  /* Date-heure locale du magasin « yyyy-MM-ddTHH:mm » (contrat v1, sans offset). */
  function localDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value || "");
    return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : null;
  }

  function color(value) { return typeof value === "string" && /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : null; }

  /* Habillage commun : orientation, fond, zone sûre, surcharges de la charte, logo ou nom de l'enseigne. */
  function applyFrame() {
    root.setAttribute("data-orientation", ctx.orientation === "portrait" ? "portrait" : "landscape");
    root.setAttribute("data-fond", get("fond", root.getAttribute("data-fond") || "clair"));
    root.setAttribute("data-zone", get("zoneSure", "standard"));
    var map = { "charte.primaryColor": "--charte-primary", "charte.accentColor": "--charte-accent",
      "charte.lightBackground": "--charte-bg-light", "charte.darkBackground": "--charte-bg-dark" };
    for (var k in map) { var c = color(values[k]); if (c) root.style.setProperty(map[k], c); }
    var logoOverride = mediaUrl("charte.lightLogo");
    if (logoOverride) {
      var css = 'url("' + logoOverride.replace(/["\\\n\r]/g, "") + '")';
      root.style.setProperty("--charte-logo-light", css);
      root.style.setProperty("--charte-logo-dark", css);
    }
    var logoVar = getComputedStyle(root).getPropertyValue("--tpl-logo").trim();
    var hasLogo = logoVar !== "" && logoVar !== "none";
    var brands = document.querySelectorAll(".brand");
    for (var i = 0; i < brands.length; i++) {
      var logo = brands[i].querySelector(".logo"), name = brands[i].querySelector(".name");
      if (logo) logo.hidden = !hasLogo;
      if (name) { name.textContent = hasLogo ? "" : get("enseigne", ""); name.hidden = hasLogo || !has("enseigne"); }
      brands[i].hidden = !hasLogo && !has("enseigne");
    }
  }

  window.Slide = {
    ctx: ctx, values: values, demo: demo,
    has: has, get: get, mediaUrl: mediaUrl, text: text, image: image, price: price, localDate: localDate,
    portrait: function () { return ctx.orientation === "portrait"; },
    start: function (render) {
      function run() { applyFrame(); render(window.Slide); }
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
    }
  };
})();
