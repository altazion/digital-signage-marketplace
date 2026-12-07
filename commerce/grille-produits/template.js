Slide.start(function (s) {
  s.text(".titre", s.get("titre"));
  var items = [];
  for (var i = 1; i <= 6; i++) if (s.has("p" + i + ".nom")) items.push(i);
  var grid = document.querySelector(".grid"), tpl = document.getElementById("card");
  var cols = s.portrait() ? 2 : (items.length <= 4 ? Math.max(items.length, 1) : 3);
  grid.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
  grid.style.gridTemplateRows = "repeat(" + Math.max(1, Math.ceil(items.length / cols)) + ", minmax(0, 1fr))";
  var showPrice = s.get("afficherPrix", true);
  items.forEach(function (i) {
    var card = tpl.content.firstElementChild.cloneNode(true);
    grid.appendChild(card);
    card.querySelector(".nm").textContent = s.get("p" + i + ".nom");
    var url = s.mediaUrl("p" + i + ".visuel"), img = card.querySelector("img");
    if (url) img.src = url; else img.hidden = true;
    s.price(card.querySelector(".price"), showPrice ? s.get("p" + i + ".prix") : null);
    var badge = card.querySelector(".badge"), b = s.get("p" + i + ".pastille", "");
    badge.textContent = b; badge.hidden = !b;
  });
});
