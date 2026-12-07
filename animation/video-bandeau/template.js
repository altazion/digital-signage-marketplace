Slide.start(function (s) {
  var root = document.documentElement, video = document.querySelector("video");
  var src = (s.portrait() && s.mediaUrl("videoPortrait")) || s.mediaUrl("videoPaysage");
  s.image(".poster", s.mediaUrl("affiche"));
  if (src) {
    video.muted = !s.get("son", false);
    video.src = src;
    video.play().catch(function () { video.muted = true; video.play().catch(function () {}); });
  } else video.hidden = true;
  s.text(".bandeau", s.get("bandeau"));
  s.text(".secondaire", s.get("bandeauSecondaire"));
  document.querySelector(".bar").hidden = !s.has("bandeau");
  root.setAttribute("data-position", s.get("position", "bas"));
  var bar = document.querySelector(".progress"), duration = (s.ctx.durationSeconds || 30) * 1000, t0 = Date.now();
  (function step() { bar.style.width = Math.min(100, (Date.now() - t0) / duration * 100) + "%"; if (Date.now() - t0 < duration) requestAnimationFrame(step); })();
});
