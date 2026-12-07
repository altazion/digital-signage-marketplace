Slide.start(function (s) {
  var root = document.documentElement;
  s.text(".titre", s.get("titre"));
  s.text(".texte", s.get("texte"));
  s.text(".pied", s.get("pied"));
  root.setAttribute("data-align", s.get("alignement", "gauche"));
  var sizes = { M: 7, L: 9, XL: 11 }, size = sizes[s.get("taille", "L")] || 9;
  root.style.setProperty("--size", (s.portrait() ? size * .9 : size) + "vmin");
  var url = s.mediaUrl("image");
  s.image(".bg", url);
  if (url) {
    root.classList.add("has-image");
    document.querySelector(".veil").style.opacity = Math.max(0, Math.min(80, s.get("voile", 40))) / 100;
  }
});
