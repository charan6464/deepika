// Soft background music (the file itself is already turned down)
const music = new Audio("assets/song.mp3");
music.loop = true;
const note = document.getElementById("music-note");
const events = ["pointerdown", "touchend", "click", "keydown"];
const startMusic = () => music.play().then(() => {
  note.hidden = true;
  events.forEach(e => removeEventListener(e, startMusic));
}).catch(() => { note.hidden = false; });   // browser wants one tap first
events.forEach(e => addEventListener(e, startMusic));
startMusic();
// quiet while the page is in the background
let resume = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { resume = !music.paused; music.pause(); }
  else if (resume) music.play().catch(() => {});
});
