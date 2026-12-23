// "Memories" opens the video over the page; the background song keeps playing
const player = document.getElementById("player"), memory = document.getElementById("memory");
const opener = document.getElementById("open-memories"), closer = document.getElementById("close-memories");
// a blob plays more reliably than a long inline data link
if (memory.src.startsWith("data:")) fetch(memory.src).then(r => r.blob()).then(b => memory.src = URL.createObjectURL(b));
opener.addEventListener("click", () => {
  player.hidden = false;
  document.body.style.overflow = "hidden";
  memory.currentTime = 0;
  memory.play().catch(() => memory.controls = true);
  closer.focus();
});
function closeMemories() {
  player.hidden = true;
  memory.pause();
  document.body.style.overflow = "";
  opener.focus();
}
closer.addEventListener("click", closeMemories);
player.addEventListener("click", e => { if (e.target === player) closeMemories(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !player.hidden) closeMemories(); });
