Slide.start(function (s) {
  s.text(".titre", s.get("titre"));
  s.text(".sousTitre", s.get("sousTitre"));
  s.text(".alert", s.get("message"));
  var keys = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  var labels = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  var today = (new Date().getDay() + 6) % 7, highlight = s.get("aujourdhui", true), box = document.querySelector(".hours");
  keys.forEach(function (k, i) {
    var d = document.createElement("span"), h = document.createElement("span");
    d.className = "d"; d.textContent = labels[i];
    h.textContent = s.get(k, "Fermé");
    if (!s.has(k)) h.className = "closed";
    if (highlight && i === today) { d.classList.add("today"); h.classList.add("today"); }
    box.appendChild(d); box.appendChild(h);
  });
});
