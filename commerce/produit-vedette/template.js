Slide.start(function (s) {
  s.text(".accroche", s.get("accroche"));
  s.text(".nom", s.get("nom"));
  s.text(".texte", s.get("texte"));
  s.image(".visuel", s.mediaUrl("visuel"));
  s.price(document.querySelector(".price"), s.get("prix"));
  s.text(".mention", s.get("mentionPrix"));
  var labels = { nouveau: "Nouveau", exclusivite: "Exclusivité", coupdecoeur: "Coup de cœur" };
  var badge = s.get("pastille", "aucune");
  s.text(".badge", badge === "libre" ? s.get("pastilleLibre") : labels[badge]);
});
