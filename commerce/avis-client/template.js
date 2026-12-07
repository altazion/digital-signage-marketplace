Slide.start(function (s) {
  s.text(".citation", s.get("citation"));
  s.text(".auteur", s.get("auteur"));
  var origin = s.get("origine");
  s.text(".origine", origin ? "· " + origin : "");
  var n = Math.max(1, Math.min(5, Math.round(s.get("note", 5))));
  document.querySelector(".stars").setAttribute("aria-label", n + " sur 5");
  s.text(".stars .on", "★★★★★".slice(0, n));
  s.text(".stars .off", "★★★★★".slice(n));
  var url = s.mediaUrl("visuel");
  s.image(".visuel", url);
  if (!url) document.querySelector(".art").classList.add("empty");
});
