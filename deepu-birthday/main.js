if (FRIEND_NAME) {
  document.getElementById("name").textContent = FRIEND_NAME;
  document.title = WISH + ", " + FRIEND_NAME;
}
// Flowers grow from the stem (6.2s), then repeat the seamless 11s loop
const videos = [...document.querySelectorAll("video.bloom, #peonies")];
const source = document.getElementById("peonies");
const play = v => v.play().catch(() => addEventListener("pointerdown", () => v.play(), { once: true }));
videos.forEach(v => v.addEventListener("ended", () => { v.currentTime = 6.2; play(v); }));
// a blob plays more reliably than the long inline data link
fetch(source.getAttribute("src")).then(r => r.blob()).then(URL.createObjectURL)
  .catch(() => source.getAttribute("src"))
  .then(url => videos.forEach(v => { v.src = url; play(v); }));
// grow again each time the birthday message is opened
new IntersectionObserver(e => {
  if (e[0].isIntersecting) document.querySelectorAll("#wish video").forEach(v => { v.currentTime = 0; play(v); });
}, { threshold: .3 }).observe(document.getElementById("wish"));
// double-click or double-tap for full screen
addEventListener("dblclick", e => e.target.id === "art" ? 0 : document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
// Text sharpens from a soft blur as it comes into view
const seen = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle("in", e.isIntersecting)), { threshold: .1 });
document.querySelectorAll(".reveal").forEach(el => seen.observe(el));
document.getElementById("ticker").textContent = words.join("  •  ");
