// 52 languages, one entry each
const words = ["I love you","Te quiero","Je t’aime","Ich liebe dich","Ti amo","Eu te amo","我爱你","愛してる","사랑해","मुझे तुमसे प्यार है",
"நான் உன்னை காதலிக்கிறேன்","నేను నిన్ను ప్రేమిస్తున్నాను","ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ","ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു","माझं तुझ्यावर प्रेम आहे","আমি তোমাকে ভালোবাসি","હું તને પ્રેમ કરું છું","ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ","مجھے تم سے محبت ہے","म तिमीलाई माया गर्छु",
"මම ඔයාට ආදරෙයි","أحبك","אני אוהב אותך","دوستت دارم","Seni seviyorum","Я тебя люблю","Я тебе кохаю","Kocham cię","Miluji tě","Ľúbim ťa",
"Ljubim te","Volim te","Обичам те","Σ’ αγαπώ","Te iubesc","Szeretlek","Ik hou van jou","Jag älskar dig","Jeg elsker deg","Jeg elsker dig",
"Rakastan sinua","Ma armastan sind","Es tevi mīlu","Aš tave myliu","Ég elska þig","ฉันรักคุณ","Anh yêu em","Aku cinta kamu","Mahal kita","Nakupenda",
"Aloha wau iā ʻoe","T’estimo"];


// language of each entry above, in the same order
const LANGS = ["English","Spanish","French","German","Italian","Portuguese","Chinese","Japanese","Korean","Hindi",
"Tamil","Telugu","Kannada","Malayalam","Marathi","Bengali","Gujarati","Punjabi","Urdu","Nepali",
"Sinhala","Arabic","Hebrew","Persian","Turkish","Russian","Ukrainian","Polish","Czech","Slovak",
"Slovene","Croatian","Bulgarian","Greek","Romanian","Hungarian","Dutch","Swedish","Norwegian","Danish",
"Finnish","Estonian","Latvian","Lithuanian","Icelandic","Thai","Vietnamese","Indonesian","Filipino","Swahili",
"Hawaiian","Catalan"];

const canvas = document.getElementById("art"), ctx = canvas.getContext("2d");
const hint = document.getElementById("hint"), caption = document.getElementById("caption");
const PW = 1080, PH = 1680, S = PW / 900, FORM = 4.8;             // seconds for the name to become her picture
const OUTLINE = [[900,0],[640,20],[470,110],[370,240],[300,370],[255,500],[160,545],[0,570],[0,1400],[900,1400]];
const FACE = { x: 775 * S, y: 450 * S, rx: 250 * S, ry: 300 * S };
const make = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const font = size => `bold ${size}px Arial, sans-serif`;

let W = 0, H = 0, dpr = 1, base = 1;
let items = [], grayLayer, colorLayer, grayArt, colorArt, grayPaint, colorPaint;
let sharpGray, sharpColor, pixels;

// ---- the portrait photo, cut out from its bright background ----
function prepare(img, bw) {
  const mask = make(PW, PH), m = mask.getContext("2d");
  m.filter = "blur(14px)"; m.beginPath();
  OUTLINE.forEach(([x, y], i) => i ? m.lineTo(x * S, y * S) : m.moveTo(x * S, y * S));
  m.closePath(); m.fill();
  const layer = gray => {
    const c = make(PW, PH), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(gray ? bw : img, 0, 0, PW, PH);
    if (!gray) {
      const d = g.getImageData(0, 0, PW, PH), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const l = .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2];
        for (let k = 0; k < 3; k++) p[i + k] = l + (p[i + k] - l) * 1.45 - 14;
      }
      g.putImageData(d, 0, 0);
    }
    g.globalCompositeOperation = "destination-in"; g.drawImage(mask, 0, 0);
    for (const [x0, y0, x1, y1] of [[0,0,60,0],[PW,0,PW-60,0],[0,0,0,60],[0,PH,0,PH-260]]) {
      const e = g.createLinearGradient(x0, y0, x1, y1);
      e.addColorStop(0, "transparent"); e.addColorStop(1, "#000");
      g.fillStyle = e; g.fillRect(0, 0, PW, PH);
    }
    return c;
  };
  grayLayer = layer(true); colorLayer = layer(false);
  pixels = colorLayer.getContext("2d").getImageData(0, 0, PW, PH).data;
}

// ---- every "I love you" gets its own place, wide enough to fill the screen ----
function layout() {
  items = [];
  let n = 5, i = 0;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const ex = Math.max(0, (W / base - PW) / 2) + 80, ey = Math.max(0, (H / base - PH) / 2) + 80;
  const measure = make(1, 1).getContext("2d");
  const add = (x, y, size) => {
    const id = (i++ * 7) % words.length;
    measure.font = font(size);
    const w = measure.measureText(words[id]).width;
    const cx = Math.round(x + w / 2), cy = Math.round(y + size / 2);
    const inPhoto = cx >= 0 && cx < PW && cy >= 0 && cy < PH;
    const p = inPhoto ? (cy * PW + cx) * 4 : 0;
    const rgb = inPhoto && pixels[p + 3] > 90 ? [pixels[p], pixels[p + 1], pixels[p + 2]] : null;
    items.push({ x, y, w, size, id, cx, cy, rgb });
    return w;
  };
  const sizes = [14, 18, 24, 34, 46];
  for (let y = -ey; y < PH + ey; ) {
    const size = sizes[Math.floor(next() * sizes.length)];
    for (let x = -ex - next() * 90; x < PW + ex; ) {
      const dx = (x + size * 2 - FACE.x) / FACE.rx, dy = (y + size / 2 - FACE.y) / FACE.ry;
      if (dx * dx + dy * dy < 1) {            // small lettering on the face
        const rows = Math.max(1, Math.round(size / 12));
        let widest = 0;
        for (let r = 0; r < rows; r++) widest = Math.max(widest, add(x, y + r * size / rows, size / rows * .98));
        x += widest + 3;
      } else x += add(x, y, size) + size * .2;
    }
    y += size * .96;
  }
}

function lettering(target, scale, ox, oy, list) {
  const g = target.getContext("2d");
  g.setTransform(scale, 0, 0, scale, ox * scale, oy * scale);
  g.textBaseline = "top"; g.fillStyle = "#fff";
  for (const it of list) { g.font = font(it.size); g.fillText(words[it.id], it.x, it.y); }
  return g;
}

function paintLayers() {
  const inPhoto = items.filter(it => it.x < PW && it.x + it.w > 0 && it.y < PH && it.y + it.size > 0);
  const art = source => {
    const letters = make(PW * 2, PH * 2), g = lettering(letters, 2, 0, 0, inPhoto);
    g.globalCompositeOperation = "source-in"; g.drawImage(source, 0, 0, PW, PH);
    const out = make(PW * 2, PH * 2), o = out.getContext("2d");
    o.globalAlpha = .62; o.drawImage(source, 0, 0, out.width, out.height);
    o.globalAlpha = 1; o.drawImage(letters, 0, 0);
    o.globalCompositeOperation = "lighter"; o.globalAlpha = .22; o.drawImage(letters, 0, 0);
    return out;
  };
  grayArt = art(grayLayer); colorArt = art(colorLayer);
  grayPaint = ctx.createPattern(grayLayer, "no-repeat"); colorPaint = ctx.createPattern(colorLayer, "no-repeat");
}

// ---- camera ----
const cam = { x: PW / 2, y: PH / 2, z: 1 };
let flight = null, focus = null, goal = null;
let phase = "name", morph = 0, floating = 0, bits = [], nameArt, sprites;
// zoom at which one message fills most of the screen
const closeZoom = it => Math.min(W * .76 / (it.w * base), H * .3 / (it.size * base));
const home = { x: PW / 2, y: PH / 2, z: 1 };
const maxZoom = () => 90;
const ease = k => k * k * k * (k * (k * 6 - 15) + 10);

function flyTo(to, seconds) {
  goal = null; flight = { from: { ...cam }, to, t: 0, seconds };
  hint.classList.add("gone");
}
// move smoothly so the chosen spot glides to the middle while the zoom grows
function between(from, to, k) {
  const z = from.z * Math.pow(to.z / from.z, k);
  const a = 1 / from.z, b = 1 / to.z, m = Math.abs(a - b) < 1e-6 ? 1 - k : (1 / z - b) / (a - b);
  return { x: to.x + (from.x - to.x) * m, y: to.y + (from.y - to.y) * m, z };
}
const nearest = p => {
  let best = null, score = Infinity;
  for (const it of items) {
    if (!it.rgb) continue;              // only words that are part of the picture
    const dx = Math.max(it.x - p.x, 0, p.x - it.x - it.w), dy = Math.max(it.y - p.y, 0, p.y - it.y - it.size);
    const d = dx * dx + dy * dy;
    if (d < score) { score = d; best = it; }
  }
  return best;
};
const world = s => ({ x: cam.x + (s.x - W / 2) / (base * cam.z), y: cam.y + (s.y - H / 2) / (base * cam.z) });

function tap(s) {
  if (phase === "name") { phase = "forming"; morph = 0; hint.classList.add("gone"); return; }
  if (phase === "forming") return;
  const it = nearest(world(s));
  // tap the message you are reading to go back
  if (focus === it && cam.z > closeZoom(it) * .8 || focus && cam.z > closeZoom(focus) * .8) {
    flyTo(home, 3); return;
  }
  focus = it;
  flyTo({ x: it.x + it.w / 2, y: it.y + it.size / 2, z: closeZoom(it) }, 3.4);
}
function zoomBy(s, f) {
  if (phase !== "portrait") return;
  flight = null;
  const g = goal || { ...cam };
  const wx = g.x + (s.x - W / 2) / (base * g.z), wy = g.y + (s.y - H / 2) / (base * g.z);
  g.z = clamp(g.z * f, 1, maxZoom());
  g.x = wx - (s.x - W / 2) / (base * g.z); g.y = wy - (s.y - H / 2) / (base * g.z);
  if (g.z === 1) { g.x = home.x; g.y = home.y; }
  goal = g; focus = g.z === 1 ? null : nearest(g);
  hint.classList.add("gone");
}
function pan(dx, dy) {
  if (phase !== "portrait") return;
  flight = null;
  const g = goal || { ...cam };
  g.x = clamp(g.x - dx / (base * g.z), 0, PW); g.y = clamp(g.y - dy / (base * g.z), 0, PH);
  goal = g; if (g.z > 1.05) focus = nearest(g);
}

// ---- touch and mouse ----
const fingers = new Map();
let travel = 0, pinch = 0;
const local = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
canvas.addEventListener("pointerdown", e => {
  canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, local(e));
  if (fingers.size === 1) travel = 0;
  pinch = 0;
});
canvas.addEventListener("pointermove", e => {
  const p = local(e), before = fingers.get(e.pointerId);
  if (!before) return;
  fingers.set(e.pointerId, p);
  travel += Math.hypot(p.x - before.x, p.y - before.y);
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch) zoomBy({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d / pinch);
    pinch = d; travel = 99;
  } else if (travel > 8) pan(p.x - before.x, p.y - before.y);
});
canvas.addEventListener("pointerup", e => {
  if (fingers.size === 1 && travel <= 8) tap(local(e));
  fingers.delete(e.pointerId); pinch = 0;
});
canvas.addEventListener("pointercancel", e => { fingers.delete(e.pointerId); pinch = 0; });
canvas.addEventListener("wheel", e => {
  if (phase !== "portrait" || !e.ctrlKey && cam.z <= 1.02 && !(goal && goal.z > 1.02)) return;          // plain scrolling still moves the page
  e.preventDefault(); zoomBy(local(e), Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .002)));
}, { passive: false });
canvas.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap({ x: W / 2, y: H / 2 }); }
  if (e.key === "Escape") flyTo(home, 2.2);
});

// ---- "Deepu" made of love messages ----
function prepareName() {
  const name = FRIEND_NAME || "You";
  nameArt = make(W * dpr, H * dpr);
  const g = nameArt.getContext("2d", { willReadFrequently: true });
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.font = "200px Italiana, Georgia, serif";
  const size = Math.min(200 * W * .82 / g.measureText(name).width, H * .42);
  g.font = `${size}px Italiana, Georgia, serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = g.strokeStyle = "#ffb9cf"; g.lineWidth = size * .022; g.lineJoin = "round";
  g.strokeText(name, W / 2, H / 2); g.fillText(name, W / 2, H / 2);

  const data = g.getImageData(0, 0, nameArt.width, nameArt.height).data;
  const spots = [], step = Math.max(3, size / 62);
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step)
    if (data[(Math.floor(y * dpr) * nameArt.width + Math.floor(x * dpr)) * 4 + 3] > 120) spots.push({ x, y });

  // fill the letters of the name with tiny messages, keeping its shape crisp
  const lines = make(nameArt.width, nameArt.height), l = lines.getContext("2d");
  const small = Math.max(6, size / 26);
  l.setTransform(dpr, 0, 0, dpr, 0, 0); l.font = font(small); l.textBaseline = "top"; l.fillStyle = "#fff";
  for (let y = 0, i = 0; y < H; y += small) for (let x = -(y * 7) % 90; x < W; ) {
    const w = words[(i++ * 7) % words.length]; l.fillText(w, x, y); x += l.measureText(w).width + 3;
  }
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "source-in"; l.drawImage(nameArt, 0, 0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const solid = make(nameArt.width, nameArt.height); solid.getContext("2d").drawImage(nameArt, 0, 0);
  g.clearRect(0, 0, nameArt.width, nameArt.height);
  g.globalAlpha = .62; g.drawImage(solid, 0, 0);
  g.globalAlpha = 1; g.drawImage(lines, 0, 0);
  g.globalCompositeOperation = "lighter"; g.drawImage(lines, 0, 0);

  // one small picture per message, drawn once, so thousands can move smoothly
  sprites = ["#ffd9e6", "#ffe3b0", "#e7d5ff"].map(color => words.map(word => {
    const c = make(1, 1), x = c.getContext("2d");
    x.font = font(20); c.width = Math.ceil(x.measureText(word).width) + 4; c.height = 30;
    x.font = font(20); x.fillStyle = color; x.textBaseline = "middle"; x.fillText(word, 2, 15);
    return c;
  }));

  const own = items.filter(it => it.rgb);
  const count = Math.min(2400, own.length);
  let n = 11;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  bits = [];
  for (let i = 0; i < count; i++) {
    const it = own[Math.floor(i * own.length / count)], from = spots[i % spots.length];
    const to = { x: W / 2 + (it.cx - home.x) * base, y: H / 2 + (it.cy - home.y) * base };
    const bend = (rnd() - .5) * .7;
    bits.push({ from, to, id: it.id, color: i % 3, size: Math.max(3.2, it.size * base),
      mx: (from.x + to.x) / 2 - (to.y - from.y) * bend, my: (from.y + to.y) / 2 + (to.x - from.x) * bend,
      delay: .26 * (from.x / W) + .12 * rnd(), seed: rnd() * 6.28 });
  }
}

function drawName(t) {
  const p = phase === "name" ? 0 : clamp(morph / FORM);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // her name, breathing softly, until the words lift away from it
  const breathe = 1 + .012 * Math.sin(t * 1.5) * (1 - p);
  floating = phase === "name" ? floating + .016 : floating;
  ctx.globalAlpha = (1 - smooth(p / .3)) * (p ? 1 : smooth(floating / 1.2));
  ctx.drawImage(nameArt, W * (1 - breathe) / 2, H * (1 - breathe) / 2, W * breathe, H * breathe);
  const art = smooth((p - .68) / .32);
  ctx.globalAlpha = art;
  ctx.drawImage(grayArt, W / 2 - home.x * base, H / 2 - home.y * base, PW * base, PH * base);
  const fade = smooth(p / .2) * (1 - smooth((p - .74) / .26));
  for (const b of bits) {
    const k = ease(clamp((p - b.delay) / (1 - b.delay - .06))), u = 1 - k;
    const wave = u * (1 - p) * 1.6;
    const x = u * u * b.from.x + 2 * u * k * b.mx + k * k * b.to.x + Math.sin(t * 1.7 + b.seed) * wave;
    const y = u * u * b.from.y + 2 * u * k * b.my + k * k * b.to.y + Math.cos(t * 1.4 + b.seed) * wave;
    const sprite = sprites[b.color][b.id], h = 5 + (b.size - 5) * k;
    ctx.globalAlpha = fade * (.72 + .28 * Math.sin(t * 2.2 + b.seed));
    ctx.drawImage(sprite, x - sprite.width * h / 40, y - h * .75, sprite.width * h / 20, h * 1.5);
  }
}

function draw(now) {
  const t = now / 1000;
  if (phase !== "portrait") {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    drawName(t); caption.style.opacity = 0; return;
  }
  const rest = clamp(1 - (cam.z - 1) / .5) * smooth(floating / 2);   // gentle floating only when zoomed out
  const scale = base * cam.z * (1 + .015 * Math.sin(t * .6) * rest);
  const ox = W / 2 - cam.x * scale + Math.sin(t * .55) * 7 * rest;
  const oy = H / 2 - cam.y * scale + Math.sin(t * .8) * 6 * rest;
  const sharp = smooth((cam.z - 2.4) / 3.6);        // switch to live, razor-sharp lettering
  const colour = smooth((cam.z - 1.15) / 1.4);
  const reading = focus ? smooth(Math.log(cam.z / (closeZoom(focus) * .4)) / Math.log(2.5)) : 0;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  const soft = 1 - smooth((sharp - .4) / .6);
  if (soft > 0) {
    ctx.globalAlpha = soft; ctx.drawImage(grayArt, ox, oy, PW * scale, PH * scale);
    ctx.globalAlpha = soft * colour; ctx.drawImage(colorArt, ox, oy, PW * scale, PH * scale);
  }
  if (sharp > 0) {
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    ctx.textBaseline = "top";
    const left = -ox / scale, top = -oy / scale, right = left + W / scale, bottom = top + H / scale;
    for (const it of items) {
      if (it.x > right || it.x + it.w < left || it.y > bottom || it.y + it.size < top) continue;
      const mine = it === focus, others = mine ? 1 : 1 - .82 * reading;
      ctx.font = font(it.size);
      // the photo pattern is see-through outside her, so nothing shows left or right
      ctx.globalAlpha = sharp * others; ctx.fillStyle = colorPaint; ctx.fillText(words[it.id], it.x, it.y);
      if (it.rgb) {
        ctx.globalAlpha = sharp * others * .22; ctx.fillStyle = "#e9d7e6"; ctx.fillText(words[it.id], it.x, it.y);
        ctx.globalAlpha = sharp * others * .25; ctx.fillStyle = "#fff"; ctx.fillText(words[it.id], it.x, it.y);
      }
    }
    if (focus && reading > 0) {
      // the chosen message lights up, tinted with that part of the photo
      const tint = (focus.rgb || [255, 160, 200]).map(v => Math.round(clamp(v, 0, 255) * .4 + 153));
      ctx.globalAlpha = reading; ctx.fillStyle = `rgb(${tint})`;
      ctx.shadowColor = "#ff8fc8"; ctx.shadowBlur = 18 * dpr * reading;
      ctx.font = font(focus.size); ctx.fillText(words[focus.id], focus.x, focus.y);
      ctx.shadowBlur = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = "center"; ctx.fillStyle = "#f7f1f3"; ctx.font = "26px Italiana, Georgia, serif";
      ctx.fillText(LANGS[focus.id], ox + (focus.x + focus.w / 2) * scale, oy + (focus.y + focus.size * 1.5) * scale + 14);
      ctx.textAlign = "start";
    }
  }
  const quiet = cam.z < 1.3;
  caption.style.opacity = quiet ? 1 : 0;
}

let visible = false, last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (!visible) return;
  if (phase === "forming") {
    morph += dt;
    if (morph >= FORM) {
      phase = "portrait"; floating = 0;
      hint.textContent = "tap any word to dive in · tap again to return"; hint.classList.remove("gone");
    }
  } else if (phase === "portrait") floating += dt;
  if (flight) {
    flight.t = Math.min(1, flight.t + dt / flight.seconds);
    Object.assign(cam, between(flight.from, flight.to, ease(flight.t)));
    if (flight.t === 1) { if (flight.to === home) focus = null; flight = null; }
  } else if (goal) {
    const k = 1 - Math.exp(-dt * 6.5);
    cam.z *= Math.pow(goal.z / cam.z, k); cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k;
    if (Math.abs(goal.z / cam.z - 1) < .001 && Math.hypot(goal.x - cam.x, goal.y - cam.y) * base * cam.z < .5) {
      Object.assign(cam, goal); if (goal.z === 1) focus = null; goal = null;
    }
  }
  canvas.style.touchAction = cam.z > 1.05 ? "none" : "pan-y";
  draw(now);
}

function build() {
  dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 2 : 1.5);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  base = Math.min(W / PW, H / PH);
  layout(); paintLayers();
  Object.assign(cam, home); focus = null; flight = null; goal = null;
  prepareName();
}

caption.textContent = WISH + (FRIEND_NAME ? ", " + FRIEND_NAME : "") + " ♥";
const load = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.src = src; });
Promise.all([load(PHOTO), load(PHOTO_BW), document.fonts.load("26px Italiana")]).then(([img, bw]) => {
  prepare(img, bw); build();
  let timer;
  addEventListener("resize", () => {
    clearTimeout(timer);
    // phones resize while scrolling; only rebuild for a real change
    timer = setTimeout(() => { if (canvas.clientWidth !== W || Math.abs(canvas.clientHeight - H) > 120) build(); }, 250);
  });
  new IntersectionObserver(e => {
    const now = e[0].intersectionRatio > .6;
    if (now && !visible) visible = true;
    else if (!e[0].isIntersecting && visible) {
      visible = false; phase = "name"; floating = 0; Object.assign(cam, home); focus = flight = goal = null;
      hint.textContent = "tap to see the magic"; hint.classList.remove("gone");
    }
  }, { threshold: [0, .6] }).observe(canvas);
  requestAnimationFrame(frame);
});
