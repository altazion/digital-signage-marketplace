Slide.start(function (s) {
  s.text(".titre", s.get("titre"));
  s.text(".texte", s.get("texte"));
  s.text(".libelle", s.get("libelle"));
  document.documentElement.setAttribute("data-position", s.get("position", "droite"));
  var link = s.get("url", "");
  if (link && s.get("suivi", true)) {
    try {
      var u = new URL(link);
      if (!u.searchParams.has("utm_source")) u.searchParams.set("utm_source", "signage");
      if (!u.searchParams.has("utm_medium")) u.searchParams.set("utm_medium", "ecran");
      link = u.toString();
    } catch (e) { /* URL validée à la saisie : on garde la valeur telle quelle */ }
  }
  s.text(".url", s.get("afficherUrl", true) ? link.replace(/^https?:\/\//, "") : "");
  var box = document.querySelector(".qr");
  if (!link) { document.querySelector(".code").hidden = true; return; }
  var qr = qrcode(0, "M");
  qr.addData(link);
  qr.make();
  var n = qr.getModuleCount(), path = "";
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) path += "M" + x + " " + y + "h1v1h-1z";
  var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  svg.setAttribute("viewBox", "0 0 " + n + " " + n);
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "QR code");
  p.setAttribute("d", path);
  p.setAttribute("fill", "#111");
  svg.appendChild(p);
  box.appendChild(svg);
});
