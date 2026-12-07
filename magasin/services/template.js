Slide.start(function (s) {
  s.text(".titre", s.get("titre"));
  s.text(".sousTitre", s.get("sousTitre"));
  var icons = {
    retrait: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    livraison: '<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    cadeau: '<path d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9C9 3 5 6 8 9M12 9c3-6 7-3 4 0"/>',
    paiement: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    atelier: '<path d="M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3l8-8a4 4 0 0 0-2-2z"/>',
    reprise: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>',
    retouche: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8 9l12 9M8 15l12-9"/>'
  };
  var list = document.querySelector(".list");
  for (var i = 1; i <= 4; i++) {
    if (!s.has("s" + i + ".libelle")) continue;
    var item = document.createElement("div"), ic = document.createElement("i"), p = document.createElement("p"), b = document.createElement("b"), d = document.createElement("span");
    item.className = "item";
    ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' + (icons[s.get("s" + i + ".picto")] || icons.retrait) + "</svg>";
    p.style.margin = "0";
    b.textContent = s.get("s" + i + ".libelle");
    d.textContent = s.get("s" + i + ".detail", "");
    p.appendChild(b); if (d.textContent) p.appendChild(d);
    item.appendChild(ic); item.appendChild(p); list.appendChild(item);
  }
});
