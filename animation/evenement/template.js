Slide.start(function (s) {
  s.text(".surtitre", s.get("surtitre"));
  s.text(".titre", s.get("titre"));
  s.text(".sousTitre", s.get("sousTitre"));
  s.image(".deco", s.mediaUrl("image"));
  var target = s.localDate(s.get("echeance"));
  if (!target && s.demo) target = new Date(Date.now() + ((3 * 24 + 14) * 60 + 17) * 60000);
  var units = s.get("unites", "dhm"), box = document.querySelector(".countdown");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var left = target ? Math.floor((target - Date.now()) / 60000) : -1;
    if (left < 0) { box.hidden = true; s.text(".after", target ? s.get("texteApres") : ""); return; }
    s.text(".after", "");
    var parts = [[Math.floor(left / 1440), "jours"]];
    if (units !== "d") parts.push([Math.floor(left % 1440 / 60), "heures"]);
    if (units === "dhm") parts.push([left % 60, "minutes"]);
    box.textContent = "";
    parts.forEach(function (p) {
      var cell = document.createElement("div"), b = document.createElement("b"), l = document.createElement("span");
      b.textContent = pad(p[0]); l.textContent = p[1];
      cell.appendChild(b); cell.appendChild(l); box.appendChild(cell);
    });
    box.hidden = false;
  }
  tick();
  setInterval(tick, 1000);
});
