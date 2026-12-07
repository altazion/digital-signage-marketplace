Slide.start(function (s) {
  s.text(".titre", s.get("titre"));
  s.text(".nom", s.get("nom"));
  s.image(".visuel", s.mediaUrl("visuel"));
  var ref = s.get("prixReference"), promo = s.get("prixRemise");
  var valid = typeof ref === "number" && typeof promo === "number" && promo < ref && ref > 0;
  s.price(document.querySelector(".ref"), valid ? ref : null);
  s.price(document.querySelector(".promo"), promo);
  s.text(".stamp", valid && s.get("afficherPourcentage", true) ? "-" + Math.round((1 - promo / ref) * 100) + "%" : "");
  var end = s.localDate(s.get("finOffre"));
  s.text(".fin", end ? "Jusqu'au " + end.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" }) : "");
  s.text(".mention", s.get("mention"));
});
