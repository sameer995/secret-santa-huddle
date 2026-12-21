/* Secret Santa Huddle 2026 — page logic */
const $ = id => document.getElementById(id);

/* ------------------------------------------------------------------
   Music channel (one background track at a time)
------------------------------------------------------------------ */
let music = null, musicName = "", musicStarted = false, hhhAudio = null;
const beginState = { active: false };
function stopMusic(){
  if (music){ music.stop(); music = null; }
  if (hhhAudio){ hhhAudio.pause(); }
  musicName = ""; syncSoundUI();
}
function startMusic(name, fn){ stopMusic(); music = fn(); musicName = name; syncSoundUI(); }
function syncSoundUI(){
  document.querySelectorAll("[data-begin]").forEach(b => {
    const on = beginState.active; b.classList.toggle("on", on);
    b.textContent = on ? "⏭ Skip intro" : "🎺 Let the game begin";
  });
}

/* ---------- custom songs (js/config.js → music, or picked on the day) ---------- */
const pickedSongs = {};
function playTrack(name, key, fallback, loop){
  ac(); stopMusic();
  const url = pickedSongs[key]?.url || ((window.HUDDLE_CONFIG || {}).music || {})[key];
  if (!url){ startMusic(name, fallback); return; }
  const a = new Audio(url); a.loop = !!loop; a.muted = muted; mediaEls.add(a);
  music = { stop(){ a.pause(); mediaEls.delete(a); } }; musicName = name; syncSoundUI();
  a.onended = () => { if (musicName === name){ music = null; musicName = ""; syncSoundUI(); } };
  a.play().catch(() => { mediaEls.delete(a); if (musicName === name){ music = fallback(); syncSoundUI(); } });
}
document.querySelectorAll("[data-songpick]").forEach(inp => inp.addEventListener("change", () => {
  const f = inp.files[0]; if (!f) return; const key = inp.dataset.songpick;
  if (pickedSongs[key]) URL.revokeObjectURL(pickedSongs[key].url);
  pickedSongs[key] = { url: URL.createObjectURL(f), name: f.name };
  document.querySelectorAll(`[data-songname="${key}"]`).forEach(el => { el.textContent = f.name; });
}));

/* ---------- global mute (all pages, all sounds) ---------- */
let muted = false;
const mediaEls = new Set();
const level = () => muted ? 0 : .85;
const _ac = ac;
ac = function(){ const r = _ac(); master.gain.value = level(); return r; };
function applyMute(){
  if (AC && master) master.gain.setTargetAtTime(level(), AC.currentTime, .03);
  mediaEls.forEach(a => { a.muted = muted; });
  if (hhhAudio) hhhAudio.muted = muted;
  if (muted) try { speechSynthesis.cancel(); } catch(e){}
  const b = $("muteBtn"); b.textContent = muted ? "🔇" : "🔊"; b.classList.toggle("off", muted);
  b.setAttribute("aria-label", muted ? "Unmute all sound" : "Mute all sound");
}
function toggleMute(){ muted = !muted; applyMute(); }
$("muteBtn").addEventListener("pointerdown", e => e.stopPropagation());
$("muteBtn").onclick = e => { e.stopPropagation(); toggleMute(); };
applyMute();
function startCarol(){
  ac(); startMusic("carol", songWelcome); musicStarted = true;
  $("soundHint").classList.add("hide");
}
function toggleCarol(){ musicName === "carol" ? stopMusic() : startCarol(); }
function playHHH(){
  ac(); stopMusic();
  if (!hhhAudio){ hhhAudio = new Audio("audio/hhh.mp3"); hhhAudio.loop = true; }
  hhhAudio.currentTime = 0; hhhAudio.muted = muted;
  hhhAudio.play().then(() => { musicName = "hhh"; syncSoundUI(); })
    .catch(() => { hhhAudio = null; startMusic("party", songParty); });
}

/* ------------------------------------------------------------------
   Welcome scene: moonlit village that the smart grid lights up,
   parallax hills, aurora, snow, mouse sparkles
------------------------------------------------------------------ */
const cv = $("scene"), cx = cv.getContext("2d");
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BULBS = ["#ff4d5e", "#ffd774", "#43dd8a", "#7aa8ff", "#ff7ad9"];
let W, H, view = "welcome", stars = [], flakes = [], houses = [], trees = [], smoke = [], sparks = [], pulses = [];
let mx = 0, my = 0, tmx = 0, tmy = 0, powerAt = 0, powered = 0, idleAt = 0, firstLayout = true;
const wave = (x, base, amp, f, ph) => base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.3 + ph * 1.7) * amp * .35;
const frontY = x => wave(x, H * .86, H * .022, .0045, .6);
const midY = x => wave(x, H * .72, H * .03, .006, 2.1);
const farY = x => wave(x, H * .63, H * .035, .0032, 1.2) - Math.abs(Math.sin(x * .0055 + 1)) * H * .07;

function layout(){
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = Array.from({ length: Math.min(260, W / 5 | 0) }, (_, i) => ({ x: rnd(i) * W, y: rnd(i + 99) * H * .62, r: rnd(i + 7) * 1.3 + .3, ph: rnd(i + 3) * 6, s: .6 + rnd(i + 5) * 2 }));
  flakes = Array.from({ length: Math.min(260, W / 5 | 0) }, () => flake(true));
  const n = Math.max(4, Math.min(11, Math.floor(W / 150))), span = W * .9;
  const wasLit = powered;
  houses = Array.from({ length: n }, (_, i) => {
    const w = 38 + rnd(i * 3 + 1) * 30, x = W * .05 + (i + .5) * span / n - w / 2 + (rnd(i * 5) - .5) * 30;
    const y = Math.max(frontY(x), frontY(x + w)) + 2;
    return { x, y, w, h: w * (.62 + rnd(i * 7) * .3), rh: w * (.42 + rnd(i * 11) * .2), col: ["#1c2550", "#24214d", "#1a2b55", "#2a2350"][i % 4],
      lit: i < wasLit, ph: rnd(i) * 6, lastSmoke: 0 };
  });
  houses.forEach((h, i) => { h.px = h.x + h.w + 9; h.pt = h.y - h.h - 10; });
  trees = houses.slice(0, -1).map((h, i) => { const x = (h.px + houses[i + 1].x) / 2 + 4; return { x, y: frontY(x) + 4, s: 26 + rnd(i * 13) * 22, i }; });
  $("houseCount").textContent = n; $("litCount").textContent = Math.min(wasLit, n);
  if (firstLayout){ powerAt = performance.now() / 1000 + 2.2; firstLayout = false; }
}
function flake(any){ const z = Math.random(); return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: .6 + z * 2.6, v: .3 + z * 1.1, ph: Math.random() * 6, a: .35 + z * .55, z }; }
const sub = () => ({ x: W * .012, y: frontY(W * .012) - 2 });
const pole = i => i < 0 ? { x: sub().x + 26, y: sub().y - 40 } : { x: houses[i].px, y: houses[i].pt };
function wirePt(i, t){ const a = pole(i - 1), b = pole(i), mx2 = (a.x + b.x) / 2, my2 = Math.max(a.y, b.y) + 22;
  return [(1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx2 + t * t * b.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my2 + t * t * b.y]; }

function fillLayer(fn, ox, c1, c2, top){
  const g = cx.createLinearGradient(0, top, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
  cx.fillStyle = g; cx.beginPath(); cx.moveTo(-80, H);
  for (let x = -80; x <= W + 80; x += 12) cx.lineTo(x + ox, fn(x)); cx.lineTo(W + 80, H); cx.closePath(); cx.fill();
}
function pine(x, y, s, col, snow){
  cx.fillStyle = col;
  for (let k = 0; k < 3; k++){ const w = s * (.55 - k * .12), yy = y - s * k * .3; cx.beginPath(); cx.moveTo(x - w, yy); cx.lineTo(x, yy - s * .5); cx.lineTo(x + w, yy); cx.closePath(); cx.fill(); }
  if (snow){ cx.fillStyle = "rgba(240,246,255,.85)"; cx.beginPath(); cx.moveTo(x - s * .12, y - s * .96); cx.lineTo(x, y - s * 1.1); cx.lineTo(x + s * .12, y - s * .96); cx.fill(); }
}
function drawHouse(h, t){
  const { x, y, w, h: hh, rh } = h;
  if (h.lit){ const g = cx.createRadialGradient(x + w / 2, y, 2, x + w / 2, y, w * 1.7); g.addColorStop(0, "rgba(255,196,110,.38)"); g.addColorStop(1, "rgba(255,196,110,0)"); cx.fillStyle = g; cx.fillRect(x - w * 1.2, y - w * 1.6, w * 3.4, w * 2.4); }
  cx.fillStyle = "#2a2140"; cx.fillRect(x + w * .66, y - hh - rh * .62, w * .13, rh * .6);
  cx.fillStyle = h.col; cx.fillRect(x, y - hh, w, hh + 8);
  cx.fillStyle = "#5c1b2c"; cx.beginPath(); cx.moveTo(x - 6, y - hh + 1); cx.lineTo(x + w / 2, y - hh - rh); cx.lineTo(x + w + 6, y - hh + 1); cx.closePath(); cx.fill();
  cx.strokeStyle = "#f3f7ff"; cx.lineWidth = 5; cx.lineJoin = "round"; cx.lineCap = "round";
  cx.beginPath(); cx.moveTo(x - 6, y - hh + 1); cx.lineTo(x + w / 2, y - hh - rh); cx.lineTo(x + w + 6, y - hh + 1); cx.stroke();
  const ww = w * .22, wh = hh * .3, wy = y - hh * .72, glow = .82 + .18 * Math.sin(t * 3 + h.ph);
  [x + w * .14, x + w * .64].forEach(wx => {
    if (h.lit){ cx.shadowColor = "#ffb347"; cx.shadowBlur = 16; cx.fillStyle = `rgba(255,214,128,${glow})`; } else cx.fillStyle = "#0c1431";
    cx.fillRect(wx, wy, ww, wh); cx.shadowBlur = 0;
    cx.strokeStyle = h.lit ? "rgba(120,60,20,.55)" : "rgba(60,80,130,.5)"; cx.lineWidth = 1.2;
    cx.beginPath(); cx.moveTo(wx + ww / 2, wy); cx.lineTo(wx + ww / 2, wy + wh); cx.moveTo(wx, wy + wh / 2); cx.lineTo(wx + ww, wy + wh / 2); cx.stroke();
  });
  cx.fillStyle = "#3a2232"; cx.fillRect(x + w * .4, y - hh * .5, w * .2, hh * .5 + 6);
  if (h.lit){ cx.strokeStyle = "#2f8f55"; cx.lineWidth = 2.6; cx.beginPath(); cx.arc(x + w * .5, y - hh * .32, w * .055, 0, 7); cx.stroke(); cx.fillStyle = "#ff4d5e"; cx.beginPath(); cx.arc(x + w * .5, y - hh * .32 + w * .05, 1.6, 0, 7); cx.fill(); }
  if (h.lit && t - h.lastSmoke > .45){ h.lastSmoke = t; smoke.push({ x: x + w * .725, y: y - hh - rh * .62, r: 3, a: .35, vx: .25 + Math.random() * .25 }); }
}

function frame(ms){
  requestAnimationFrame(frame);
  if (view !== "welcome") return;
  const t = ms / 1000;
  mx += (tmx - mx) * .05; my += (tmy - my) * .05;
  welcome.style.setProperty("--mx", mx.toFixed(3)); welcome.style.setProperty("--my", my.toFixed(3));
  cx.clearRect(0, 0, W, H);

  // aurora ribbons
  cx.globalCompositeOperation = "lighter";
  [["rgba(70,255,190,", .11, 0], ["rgba(150,110,255,", .09, 2.4]].forEach(([c, a, ph]) => {
    const g = cx.createLinearGradient(0, H * .06, 0, H * .42); g.addColorStop(0, c + "0)"); g.addColorStop(.5, c + a + ")"); g.addColorStop(1, c + "0)");
    cx.fillStyle = g; cx.beginPath();
    for (let x = -40; x <= W + 40; x += 16){ const y = H * .16 + Math.sin(x * .004 + t * .25 + ph) * H * .06 + Math.sin(x * .011 - t * .4 + ph) * H * .02; x < 0 ? cx.moveTo(x, y) : cx.lineTo(x, y); }
    for (let x = W + 40; x >= -40; x -= 16){ const y = H * .3 + Math.sin(x * .005 + t * .3 + ph) * H * .05; cx.lineTo(x, y); }
    cx.closePath(); cx.fill();
  });
  cx.globalCompositeOperation = "source-over";

  // stars + an occasional shooting star
  cx.fillStyle = "#fff";
  stars.forEach(s => { cx.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * s.s + s.ph)); cx.beginPath(); cx.arc(s.x - mx * 4, s.y - my * 3, s.r, 0, 7); cx.fill(); });
  const sp = (t % 9) / 9; if (sp < .12){ const k = sp / .12, sx = W * (.75 - k * .4), sy = H * (.05 + k * .18);
    const g = cx.createLinearGradient(sx, sy, sx + 140, sy - 60); g.addColorStop(0, `rgba(255,255,255,${1 - k})`); g.addColorStop(1, "rgba(255,255,255,0)");
    cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(sx + 140, sy - 60); cx.stroke(); }
  cx.globalAlpha = 1;

  // back snow
  flakes.forEach(f => { if (f.z > .45) return; f.y += f.v; f.x += Math.sin(t + f.ph) * .3; if (f.y > H) Object.assign(f, flake(false), { z: f.z });
    cx.globalAlpha = f.a * .7; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); });
  cx.globalAlpha = 1;

  // hills (parallax)
  fillLayer(farY, -mx * 10, "#1d2a63", "#121b45", H * .5);
  const oMid = -mx * 18; fillLayer(midY, oMid, "#18245a", "#0f1840", H * .6);
  for (let x = -60; x < W + 60; x += 34){ const s = 18 + rnd(x) * 26; pine(x + oMid, midY(x) + 6, s, "#0c1536", rnd(x + 1) > .5); }
  const oF = -mx * 28; cx.save(); cx.translate(oF, 0);
  fillLayer(frontY, 0, "#f2f6ff", "#aebde6", H * .8);

  // substation + power lines with fairy lights
  const S = sub(), on = t > powerAt;
  cx.fillStyle = "#26305c"; cx.fillRect(S.x, S.y - 30, 30, 30); cx.fillStyle = "#3b477d"; cx.fillRect(S.x + 4, S.y - 26, 22, 4);
  cx.strokeStyle = "#5d6aa6"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(S.x + 26, S.y - 30); cx.lineTo(S.x + 26, S.y - 42); cx.stroke();
  cx.font = "bold 16px sans-serif"; cx.textAlign = "center"; cx.fillStyle = on ? `rgba(255,215,116,${.6 + .4 * Math.sin(t * 6)})` : "#56618f"; cx.fillText("⚡", S.x + 15, S.y - 9);
  houses.forEach((h, i) => {
    cx.strokeStyle = "#4b557f"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(h.px, h.pt - 4); cx.lineTo(h.px, frontY(h.px) + 4); cx.stroke();
    const a = pole(i - 1), b = pole(i); cx.strokeStyle = "rgba(40,50,90,.9)"; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(a.x, a.y);
    cx.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) + 22, b.x, b.y); cx.stroke();
    const nb = Math.max(3, Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 17));
    for (let k = 1; k < nb; k++){ const [bx, by] = wirePt(i, k / nb), c = BULBS[(k + i) % BULBS.length], lit = h.lit && Math.sin(t * 3 + k * 1.7 + i) > -.3;
      cx.fillStyle = lit ? c : "#2b3360"; if (lit){ cx.shadowColor = c; cx.shadowBlur = 10; }
      cx.beginPath(); cx.ellipse(bx, by + 4, 2.4, 3.3, 0, 0, 7); cx.fill(); cx.shadowBlur = 0; }
  });

  // the grid powers the village one home at a time
  if (on && powered < houses.length && !pulses.length) pulses.push({ i: powered, t: 0, s: 2.1, boot: true });
  if (powered >= houses.length && t > idleAt){ idleAt = t + .7; pulses.push({ i: Math.random() * houses.length | 0, t: 0, s: 1.4 }); }
  pulses = pulses.filter(p => {
    p.t += p.s / 60;
    if (p.t >= 1){ if (p.boot){ houses[p.i].lit = true; powered = p.i + 1; $("litCount").textContent = powered;
        if (powered === houses.length){ $("wlGrid").classList.add("done"); idleAt = t + 1; } }
      return false; }
    const [x, y] = wirePt(p.i, p.t); cx.fillStyle = "#fff6c8"; cx.shadowColor = "#ffd774"; cx.shadowBlur = 16; cx.beginPath(); cx.arc(x, y, 3, 0, 7); cx.fill(); cx.shadowBlur = 0;
    return true;
  });

  trees.forEach(tr => { pine(tr.x, tr.y, tr.s, "#14363a", true); if (houses[tr.i].lit)
    for (let k = 0; k < 6; k++){ const yy = tr.y - tr.s * (.15 + k * .13), xx = tr.x + Math.sin(k * 2.1) * tr.s * (.4 - k * .05); const c = BULBS[(k + tr.i) % 5];
      cx.globalAlpha = .6 + .4 * Math.sin(t * 4 + k); cx.fillStyle = c; cx.shadowColor = c; cx.shadowBlur = 8; cx.beginPath(); cx.arc(xx, yy, 1.8, 0, 7); cx.fill(); }
    cx.globalAlpha = 1; cx.shadowBlur = 0; });
  houses.forEach(h => drawHouse(h, t));
  smoke = smoke.filter(p => { p.y -= .45; p.x += p.vx; p.r += .06; p.a -= .0035; if (p.a <= 0) return false;
    cx.fillStyle = `rgba(210,220,245,${p.a})`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); return true; });
  cx.restore();

  // front snow + mouse sparkles
  cx.fillStyle = "#fff";
  flakes.forEach(f => { if (f.z <= .45) return; f.y += f.v; f.x += Math.sin(t + f.ph) * .5 - mx * .3; if (f.y > H) Object.assign(f, flake(false), { z: f.z });
    cx.globalAlpha = f.a; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); });
  sparks = sparks.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += .03; p.life -= .02; if (p.life <= 0) return false;
    cx.globalAlpha = p.life; cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 8; cx.beginPath();
    for (let k = 0; k < 8; k++){ const r = k % 2 ? p.r * .4 : p.r, a = k * Math.PI / 4 + p.life * 3; cx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); }
    cx.closePath(); cx.fill(); cx.shadowBlur = 0; return true; });
  cx.globalAlpha = 1;
}
layout(); addEventListener("resize", layout); requestAnimationFrame(frame);
$("wlSecret").dataset.text = $("wlSecret").textContent;

/* ------------------------------------------------------------------
   Welcome interactions
------------------------------------------------------------------ */
const welcome = $("welcome");
welcome.addEventListener("pointermove", e => {
  tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1;
  if (Math.random() < .5) sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 1.4, vy: (Math.random() - .7) * 1.4,
    r: 2 + Math.random() * 3, life: 1, c: ["#fff6c8", "#ffd774", "#ffffff", "#ffb3c6"][Math.random() * 4 | 0] });
});
welcome.addEventListener("pointerdown", e => { if (!e.target.closest("button") && !musicStarted) startCarol(); });
$("soundHint").onclick = startCarol;
$("enterBtn").onclick = goNagios;
/* the welcome page doesn't scroll or swipe — only "Enter the Huddle" moves on */
welcome.addEventListener("wheel", e => e.preventDefault(), { passive: false });
welcome.addEventListener("touchmove", e => e.preventDefault(), { passive: false });

/* ------------------------------------------------------------------
   Transition into Nagios
------------------------------------------------------------------ */
let silenced = false, quietUntil = 0;
function goNagios(){
  if (view === "nagios") return;
  ac(); view = "nagios"; stopMusic();
  welcome.classList.add("gone"); document.body.classList.remove("welcome-on"); scrollTo(0, 0);
  incidents.forEach(x => { if (x.status === "CRITICAL") x.started = Date.now(); }); render();
  showAlertScreen();
}
/* Red alert screen — duration & siren come from js/config.js (alert.seconds, alert.siren) */
function showAlertScreen(){
  const AL = (window.HUDDLE_CONFIG || {}).alert || {};
  const secs = Math.max(1, +AL.seconds || 3), ms = secs * 1000;
  const f = $("alertFlash"), crit = incidents.filter(x => x.status === "CRITICAL");
  const n = crit.length || incidents.length;
  $("afTitle").textContent = $("afTitle").dataset.text = `${n} CRITICAL ALERT${n === 1 ? "" : "S"}`;
  $("afChips").innerHTML = (crit.length ? crit : incidents).map((x, i) => `<span style="animation-delay:${.3 + i * .18}s">${x.service}</span>`).join("");
  const ts = new Date().toTimeString().slice(0, 8), log = $("afLog");
  const lines = (crit.length ? crit : incidents).map(x => `[${ts}] SERVICE ALERT: PSERP_secret_santa;${x.service};CRITICAL;HARD;3/3`)
    .concat(`[${ts}] NOTIFICATION: paging all responders… 🎅`);
  log.textContent = "";
  clearTimeout(showAlertScreen.t1); clearTimeout(showAlertScreen.t2); (showAlertScreen.logT || []).forEach(clearTimeout);
  showAlertScreen.logT = lines.map((l, i) => setTimeout(() => { log.textContent += l + "\n"; }, 200 + i * Math.max(150, (ms - 700) / lines.length)));
  f.style.setProperty("--af-dur", secs + "s");
  f.classList.remove("show", "fade"); void f.offsetWidth; f.classList.add("show");
  if (AL.siren !== false) siren(secs + .2);
  quietUntil = Date.now() + ms + 800;
  showAlertScreen.t1 = setTimeout(() => f.classList.add("fade"), ms - 400);
  showAlertScreen.t2 = setTimeout(() => f.classList.remove("show", "fade"), ms + 100);
}
function goWelcome(){
  view = "welcome"; welcome.classList.remove("gone"); document.body.classList.add("welcome-on");
  if (musicStarted) startCarol();
}
setInterval(() => {
  if (view === "nagios" && !silenced && Date.now() > quietUntil && !$("celebration").classList.contains("show")
      && incidents.some(x => x.status === "CRITICAL")) nagiosBeep();
}, 3500);

/* ------------------------------------------------------------------
   Nagios console
------------------------------------------------------------------ */
const initial = [
  { id: 1, service: "Fun Game Service", info: "CRITICAL: Fun Game not started yet! Team, please join the game." },
  { id: 2, service: "Gift Distribution", info: "CRITICAL: Gifts are waiting for their lucky owners!" },
  { id: 3, service: "Snacks & Refreshments", info: "CRITICAL: Snacks counter is closed. Employee energy levels at risk!" }
];
let incidents = initial.map(x => ({ ...x, status: "CRITICAL", started: Date.now() }));
let celebrationShown = false;
const elapsed = ms => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : m ? `${m}m ${s % 60}s` : `${s}s`; };

function render(){
  const n = st => incidents.filter(x => x.status === st).length;
  const crit = n("CRITICAL"), ack = n("ACKNOWLEDGED"), res = n("RESOLVED"), total = incidents.length;
  $("criticalCount").textContent = crit; $("warningCount").textContent = ack; $("resolvedCount").textContent = res;
  $("allTab").textContent = total; $("criticalTab").textContent = crit; $("warningTab").textContent = ack; $("resolvedTab").textContent = res;
  $("critBar").style.width = crit / total * 100 + "%"; $("ackBar").style.width = ack / total * 100 + "%"; $("okBar").style.width = res / total * 100 + "%";
  $("rows").innerHTML = incidents.map(x => {
    const rc = x.status === "RESOLVED" ? "resolved-row" : x.status === "ACKNOWLEDGED" ? "ack-row" : "critical-row";
    const pc = x.status === "RESOLVED" ? "p-ok" : x.status === "ACKNOWLEDGED" ? "p-ack" : "p-crit";
    const info = x.status === "ACKNOWLEDGED" ? "ACKNOWLEDGED: Activity in progress — awaiting completion."
               : x.status === "RESOLVED" ? "OK: Alert resolved successfully. Christmas cheer restored!" : x.info;
    return `<tr class="${rc}"><td class="host">PSERP_secret_santa</td><td class="svc">${x.service}</td>
      <td><span class="pill ${pc}">${x.status === "RESOLVED" ? "OK" : x.status}</span></td>
      <td class="dur">${elapsed(Date.now() - x.started)}</td><td>${info}</td>
      <td><div class="actions">
        <button class="act act-ack" data-ack="${x.id}" ${x.status !== "CRITICAL" ? "disabled" : ""}>Acknowledge</button>
        <button class="act act-res" data-res="${x.id}" ${x.status === "RESOLVED" ? "disabled" : ""}>${x.status === "RESOLVED" ? "Check OK ✓" : "Force check"}</button>
      </div></td></tr>`;
  }).join("");
  $("allClear").hidden = crit + ack !== 0;
  $("banner").textContent = crit + ack ? `${crit} critical · ${ack} acknowledged · ${res} resolved — Santa is tracking progress`
                                       : "All alerts resolved — every system on the grid is green";
  if (crit + ack === 0 && !celebrationShown){ celebrationShown = true; showCelebration(); }
}
$("rows").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  if (b.dataset.ack) acknowledge(+b.dataset.ack); else if (b.dataset.res) forceCheck(+b.dataset.res);
});
function acknowledge(id){
  const x = incidents.find(i => i.id === id); if (!x || x.status !== "CRITICAL") return;
  x.status = "ACKNOWLEDGED"; chime(["E5", "B5"], .14);
  render();
}
function forceCheck(id){
  const x = incidents.find(i => i.id === id); if (!x || x.status === "RESOLVED") return;
  x.status = "RESOLVED"; chime(["C5", "E5", "G5", "C6"], .09);
  if (id === 2 && musicName === "gifts") stopMusic();
  render();
}
function resetEvent(){
  incidents = initial.map(x => ({ ...x, status: "CRITICAL", started: Date.now() }));
  celebrationShown = false; closeCelebration(); silenced = false; syncSilence(); render();
}
function syncSilence(){ const b = $("silenceBtn"); b.textContent = silenced ? "🔔 Alarms off — re-arm" : "🔕 Silence alarms"; b.classList.toggle("on", silenced); }
$("silenceBtn").onclick = () => { silenced = !silenced; syncSilence(); };
$("backBtn").onclick = goWelcome;
$("resetBtn").onclick = resetEvent;
function tick(){ $("clock").textContent = new Date().toLocaleString(); render(); }
tick(); setInterval(tick, 1000);

/* ------------------------------------------------------------------
   Celebration
------------------------------------------------------------------ */
let burstTimer = null;
function showCelebration(){
  const layer = $("celebration"); layer.classList.add("show");
  drumroll(1.2); setTimeout(() => { if (layer.classList.contains("show")) playTrack("celebrate", "celebration", songCelebrate, true); }, 1900);
  let u = 97; const ut = setInterval(() => { u = Math.min(100, u + .061); $("uptime").textContent = u.toFixed(3); if (u >= 100) clearInterval(ut); }, 30);
  const cols = ["#ff4d5e", "#ffcf6b", "#2fe3c3", "#7aa8ff", "#ff7ad9", "#ffffff"];
  for (let i = 0; i < 140; i++){
    const c = document.createElement("i"); c.className = "confetti"; c.style.left = Math.random() * 100 + "vw";
    c.style.background = cols[i % cols.length]; c.style.animationDuration = 2.6 + Math.random() * 3.4 + "s";
    c.style.animationDelay = Math.random() * 1.6 + "s"; layer.appendChild(c); setTimeout(() => c.remove(), 8000);
  }
  clearInterval(burstTimer);
  burstTimer = setInterval(() => {
    if (!layer.classList.contains("show")) return;
    const x = 8 + Math.random() * 84, y = 8 + Math.random() * 70, col = cols[Math.random() * 5 | 0];
    for (let k = 0; k < 18; k++){
      const s = document.createElement("i"), a = k / 18 * Math.PI * 2, d = 60 + Math.random() * 70;
      s.className = "spark-burst"; s.style.left = x + "%"; s.style.top = y + "%"; s.style.background = col;
      s.style.boxShadow = `0 0 8px ${col}`; s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
      layer.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
  }, 450);
}
function closeCelebration(){
  $("celebration").classList.remove("show"); clearInterval(burstTimer);
  if (musicName === "celebrate") stopMusic();
}
$("closeCel").onclick = closeCelebration;

/* ------------------------------------------------------------------
   Santa, tune game, timer
------------------------------------------------------------------ */
function santaEntry(){
  ac(); const s = $("santaShow"); s.classList.remove("show"); void s.offsetWidth; s.classList.add("show");
  sleighBells(4); if (!muted) setTimeout(hohoho, 1300); clearTimeout(santaEntry.t); santaEntry.t = setTimeout(() => s.classList.remove("show"), 8000);
}
$("santaShow").onclick = () => $("santaShow").classList.remove("show");
let timerEnd = 0, timerInt = null;
function startTimer(sec){
  ac(); timerEnd = Date.now() + sec * 1000; const el = $("gameTimer"); el.classList.add("show"); el.classList.remove("low"); clearInterval(timerInt);
  let prev = -1;
  const up = () => {
    const left = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
    $("timerDigits").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    el.classList.toggle("low", left <= 10);
    if (left <= 10 && left > 0 && left !== prev) tone(sfxBus, 880, AC.currentTime, .08, "beep");
    prev = left;
    if (left === 0){ clearInterval(timerInt); buzzer(); setTimeout(() => el.classList.remove("show", "low"), 5000); }
  };
  up(); timerInt = setInterval(up, 250);
}
function stopTimer(){ clearInterval(timerInt); $("gameTimer").classList.remove("show", "low"); }

/* ------------------------------------------------------------------
   Keyboard shortcuts (press ? to see them)
------------------------------------------------------------------ */
addEventListener("keydown", e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key;
  if (k === "?"){ $("help").classList.toggle("show"); return; }
  if (view === "welcome" && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(k) && !e.target.closest("button")){ e.preventDefault(); return; }
  if ($("riddleModal").classList.contains("show") && !$("rrWatch").hidden){
    if (/^[1-9]$/.test(k)){ toggleTeam(+k - 1); return; }
    if (k === "a" || k === "A"){ startAll(); return; }
    if (k === "r" || k === "R"){ resetAll(); return; }
  }
  if ($("tuneModal").classList.contains("show")){
    if (k === " "){ e.preventDefault(); playClip(); return; }
    if (k === "Enter"){ e.preventDefault(); gotIt(); return; }
    if (k === "ArrowRight"){ nextTune(1); return; }
    if (k === "ArrowLeft"){ nextTune(-1); return; }
  }
  if (k === "Escape" && document.querySelector(".modal.show")){ document.querySelectorAll(".modal.show").forEach(m => closeModal(m.id)); return; }
  switch (k.toLowerCase()){
    case "m": toggleMute(); break;
    case "c": toggleCarol(); break;
    case "s": silenced = !silenced; syncSilence(); break;
    case "h": playHHH(); break;
    case "d": drumroll(2.4); break;
    case "g": e.shiftKey ? stopTimer() : startTimer(120); break;
    case "x": santaEntry(); break;
    case "b": goWelcome(); break;
    case "escape": stopMusic(); ["help", "santaShow"].forEach(id => $(id).classList.remove("show")); break;
  }
});
$("help").onclick = () => $("help").classList.remove("show");

/* ------------------------------------------------------------------
   Fun games: riddle rules popup + guess-the-song popup
------------------------------------------------------------------ */
const CFG = window.HUDDLE_CONFIG || { riddle: { rules: [] }, tunes: [] };
/* times can be typed as seconds ("75") or m:ss ("1:15") */
function parseTime(v){
  if (v === undefined || v === null || String(v).trim() === "") return NaN;
  const p = String(v).trim().split(":").map(Number);
  if (p.some(isNaN)) return NaN;
  return p.reduce((acc, n) => acc * 60 + n, 0);
}
const fmtTime = sec => isNaN(sec) ? "" : `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
const timeOK = v => String(v ?? "").trim() === "" || !isNaN(parseTime(v));
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
function openModal(id){ $(id).classList.add("show"); }
function closeModal(id){ $(id).classList.remove("show"); if (id === "tuneModal"){ stopTune(); showSetup(false); } }
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => closeModal(b.dataset.close)));
document.querySelectorAll(".modal").forEach(m => m.addEventListener("pointerdown", e => { if (e.target === m) closeModal(m.id); }));

// Game 1 — Riddle Rumble: rules, "Let the game begin", team stopwatches
const RID = CFG.riddle || {};
$("riddleTitle").textContent = RID.title || "Riddle Rumble";
$("riddleCardTitle").textContent = RID.title || "Riddle Rumble";
let rules = (RID.rules || []).slice();
try { const r = JSON.parse(localStorage.getItem("ssRules") || "null"); if (Array.isArray(r) && r.length) rules = r; } catch(e){}
function renderRules(){ $("riddleRules").innerHTML = rules.map(r => `<li>${esc(r)}</li>`).join(""); }
function editRules(on){
  $("rulesEditor").hidden = !on; $("riddleRules").hidden = on; $("editRules").hidden = on; $("goRow").hidden = on;
  if (on){ $("rulesText").value = rules.join("\n"); $("rulesText").focus(); }
}
$("editRules").onclick = () => editRules(true);
$("cancelRules").onclick = () => editRules(false);
$("saveRules").onclick = () => {
  const list = $("rulesText").value.split("\n").map(x => x.trim()).filter(Boolean);
  if (list.length){ rules = list; try { localStorage.setItem("ssRules", JSON.stringify(rules)); } catch(e){} }
  renderRules(); editRules(false);
};
$("resetRules").onclick = () => { $("rulesText").value = (RID.rules || []).join("\n"); try { localStorage.removeItem("ssRules"); } catch(e){} rules = (RID.rules || []).slice(); };
renderRules();
function showTab(id){
  if (id !== "rrRules" && !$("rulesEditor").hidden) editRules(false);
  ["rrRules", "rrWatch"].forEach(t => { $(t).hidden = t !== id; });
  document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === id));
}
document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => showTab(b.dataset.tab));
$("openRiddle").onclick = () => { ac(); chime(["E5", "G5"], .12); showTab("rrRules"); renderTeams(); openModal("riddleModal"); };

/* "Let the game begin": sound plays once with the full-screen moment,
   then the stopwatches open with a big "Start all timers" button */
function beginGame(){
  if (beginState.active){ finishBegin(); return; }
  ac(); stopMusic();
  beginState.active = true; beginState.t0 = Date.now(); beginState.soundDone = false;
  const o = $("beginShow"); o.classList.remove("show"); void o.offsetWidth; o.classList.add("show");
  $("bigStart").hidden = true;
  const url = pickedSongs.gameBegin?.url || ((window.HUDDLE_CONFIG || {}).music || {}).gameBegin;
  const from = parseTime(beginRange.from) || 0, to = parseTime(beginRange.to);
  const fallback = () => { drumroll(2.2); beginState.fb = setTimeout(soundEnded, 3800); };
  if (url){
    const a = new Audio(from ? `${url}#t=${from}` : url); a.muted = muted; mediaEls.add(a); beginState.audio = a;
    a.onended = soundEnded;
    a.play().then(() => { if (to > from) beginState.cut = setTimeout(() => { a.pause(); soundEnded(); }, (to - from) * 1000); }).catch(() => { mediaEls.delete(a); beginState.audio = null; if (beginState.active) fallback(); });
  } else fallback();
  syncSoundUI();
}
function soundEnded(){
  if (!beginState.active) return;
  beginState.soundDone = true;
  const wait = Math.max(0, 3200 - (Date.now() - beginState.t0));   // let the animation finish
  clearTimeout(beginState.end); beginState.end = setTimeout(finishBegin, wait);
}
function finishBegin(){
  if (!beginState.active) return;
  beginState.active = false; clearTimeout(beginState.fb); clearTimeout(beginState.end); clearTimeout(beginState.cut);
  if (beginState.audio){ beginState.audio.pause(); mediaEls.delete(beginState.audio); beginState.audio = null; }
  $("beginShow").classList.remove("show");
  if (!$("riddleModal").classList.contains("show")){ renderTeams(); openModal("riddleModal"); }
  showTab("rrWatch"); $("bigStart").hidden = false; $("bigStart").focus();
  syncSoundUI();
}
const MUSIC_CFG = (window.HUDDLE_CONFIG || {}).music || {};
const beginRange = { from: MUSIC_CFG.gameBeginFrom ?? "", to: MUSIC_CFG.gameBeginTo ?? "" };
try { Object.assign(beginRange, JSON.parse(localStorage.getItem("ssBeginRange") || "{}")); } catch(e){}
$("beginFrom").value = beginRange.from; $("beginTo").value = beginRange.to;
["beginFrom", "beginTo"].forEach(id => $(id).addEventListener("input", e => {
  beginRange[id === "beginFrom" ? "from" : "to"] = e.target.value; e.target.classList.toggle("bad", !timeOK(e.target.value));
  try { localStorage.setItem("ssBeginRange", JSON.stringify(beginRange)); } catch(err){}
}));
$("bigStart").onclick = () => { $("bigStart").hidden = true; startAll(); };
document.querySelectorAll("[data-begin]").forEach(b => b.addEventListener("click", beginGame));
$("beginShow").onclick = finishBegin;

const TEAM_COLS = ["#ff5d73", "#ffcf6b", "#2fe3c3", "#7aa8ff", "#c08bff", "#ff9f45", "#5cf2a6", "#ff7ad9", "#8fd3ff", "#e6ff6b", "#ffb3c6", "#b7a6ff"];
const MAX_TEAMS = Math.max(1, Math.min(20, +RID.maxTeams || 12));
const PEN = (+RID.penaltySeconds || 10) * 1000;
let teamN = Math.max(1, Math.min(MAX_TEAMS, +RID.teamCount || (RID.teams || []).length || 5));
let teamNames = Array.from({ length: teamN }, (_, i) => (RID.teams || [])[i] || `Team ${i + 1}`);
try {
  const o = JSON.parse(localStorage.getItem("ssTeams") || "null");
  if (o && Array.isArray(o.names) && o.names.length){
    teamNames = o.names.slice(0, o.n || o.names.length).slice(0, MAX_TEAMS).map((n, i) => n || `Team ${i + 1}`);
    teamN = teamNames.length;
  }
} catch(e){}
const saveTeams = () => { try { localStorage.setItem("ssTeams", JSON.stringify({ n: teamN, names: teamNames })); } catch(e){} };
const newWatch = () => ({ acc: 0, start: 0, running: false });
const sw = Array.from({ length: teamN }, newWatch);
function addTeam(){
  if (teamN >= MAX_TEAMS) return;
  let n = teamN + 1; while (teamNames.includes(`Team ${n}`)) n++;
  teamNames.push(`Team ${n}`); sw.push(newWatch()); teamN++; saveTeams(); renderTeams();
  const inp = document.querySelector(`#team${teamN - 1} .rr-name`); if (inp){ inp.focus(); inp.select(); }
}
function removeTeam(k){
  if (teamN <= 1) return;
  teamNames.splice(k, 1); sw.splice(k, 1); teamN--; saveTeams(); renderTeams();
}
const teamMs = k => sw[k].acc + (sw[k].running ? performance.now() - sw[k].start : 0);
const fmtMs = ms => { const t = Math.floor(ms / 100), m = Math.floor(t / 600), sec = Math.floor(t / 10) % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}<small>.${t % 10}</small>`; };

function renderTeams(){
  $("teamCount").innerHTML = `<button data-step="-1" aria-label="Remove last team" ${teamN <= 1 ? "disabled" : ""}>−</button>
    <b class="seg-n">${teamN}</b>
    <button data-step="1" class="add" aria-label="Add a team" ${teamN >= MAX_TEAMS ? "disabled" : ""}>+ Add team</button>`;
  $("teams").style.setProperty("--n", teamN <= 5 ? teamN : Math.min(6, Math.ceil(teamN / 2)));
  $("teams").innerHTML = teamNames.slice(0, teamN).map((name, k) => `
    <div class="rr-team" id="team${k}" style="--c:${TEAM_COLS[k % TEAM_COLS.length]}">
      <div class="rr-ring"></div>
      <div class="rr-top"><kbd>${k + 1}</kbd><input class="rr-name" data-k="${k}" value="${esc(name)}" aria-label="Team ${k + 1} name" maxlength="24"><button class="rr-del" data-act="del" data-k="${k}" aria-label="Remove ${esc(name)}" title="Remove team" ${teamN <= 1 ? "hidden" : ""}>✕</button></div>
      <div class="rr-time" id="sw${k}">${fmtMs(teamMs(k))}</div>
      <div class="rr-rank" id="rk${k}"></div>
      <div class="rr-btns">
        <button class="rr-go" data-act="toggle" data-k="${k}"></button>
        <button data-act="pen" data-k="${k}" title="Hint penalty">+${PEN / 1000}s</button>
        <button data-act="reset" data-k="${k}" aria-label="Reset ${esc(name)}">↺</button>
      </div>
    </div>`).join("");
  syncTeams();
}
function syncTeams(){
  const done = sw.slice(0, teamN).map((s, k) => ({ k, ms: teamMs(k), s })).filter(x => !x.s.running && x.ms > 0).sort((a, b) => a.ms - b.ms);
  for (let k = 0; k < teamN; k++){
    const card = $(`team${k}`); if (!card) continue;
    const s = sw[k], btn = card.querySelector(".rr-go"), place = done.findIndex(x => x.k === k);
    card.classList.toggle("running", s.running); card.classList.toggle("first", place === 0 && done.length > 0);
    card.classList.toggle("stopped", !s.running && teamMs(k) > 0);
    btn.textContent = s.running ? "❚❚ Stop" : teamMs(k) > 0 ? "▶ Resume" : "▶ Start";
    $(`rk${k}`).innerHTML = place < 0 ? (s.running ? "<span class='live'>● running</span>" : "") : (["🥇 Fastest", "🥈 2nd", "🥉 3rd"][place] || `${place + 1}th`);
    $(`sw${k}`).innerHTML = fmtMs(teamMs(k));
  }
}
function toggleTeam(k){
  if (k >= teamN) return; ac(); const s = sw[k];
  if (s.running){ s.acc += performance.now() - s.start; s.running = false; chime(["G5", "D6"], .1); }
  else { s.start = performance.now(); s.running = true; tone(sfxBus, 880, AC.currentTime, .06, "beep"); }
  syncTeams(); tickTeams();
}
function startAll(){ $("bigStart").hidden = true; ac(); for (let k = 0; k < teamN; k++) if (!sw[k].running){ sw[k].start = performance.now(); sw[k].running = true; } drumroll(.5); syncTeams(); tickTeams(); }
function stopAll(){ for (let k = 0; k < teamN; k++) if (sw[k].running){ sw[k].acc += performance.now() - sw[k].start; sw[k].running = false; } syncTeams(); }
function resetAll(){ sw.forEach(s => { s.acc = 0; s.running = false; }); syncTeams(); }
function tickTeams(){
  if (!sw.some(s => s.running)) return;
  for (let k = 0; k < teamN; k++) if (sw[k].running){ const el = $(`sw${k}`); if (el) el.innerHTML = fmtMs(teamMs(k)); }
  requestAnimationFrame(tickTeams);
}
$("teams").addEventListener("click", e => {
  const b = e.target.closest("button[data-act]"); if (!b) return; const k = +b.dataset.k, s = sw[k];
  if (b.dataset.act === "toggle") toggleTeam(k);
  else if (b.dataset.act === "pen"){ s.acc += PEN; const c = $(`team${k}`); c.classList.remove("pen"); void c.offsetWidth; c.classList.add("pen"); ac(); buzzer(); syncTeams(); }
  else if (b.dataset.act === "reset"){ s.acc = 0; s.running = false; syncTeams(); }
  else if (b.dataset.act === "del") removeTeam(k);
});
$("teams").addEventListener("input", e => { if (e.target.dataset.k){ teamNames[+e.target.dataset.k] = e.target.value; saveTeams(); } });
$("teams").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
$("teamCount").addEventListener("click", e => { const b = e.target.closest("button[data-step]"); if (!b) return; b.dataset.step === "1" ? addTeam() : removeTeam(teamN - 1); });
$("startAll").onclick = startAll; $("stopAll").onclick = stopAll; $("resetAll").onclick = resetAll;
renderTeams();

// Game 2 — guess the song
const DEFAULT_TUNES = (CFG.tunes || []).map(t => ({ clipStart: 0, clipSeconds: 10, ...t }));
let tunes = DEFAULT_TUNES.map(t => ({ ...t }));
try {
  const saved = JSON.parse(localStorage.getItem("ssTunesV2") || "null");
  if (Array.isArray(saved) && saved.length) tunes = saved;
  else (JSON.parse(localStorage.getItem("ssTunes") || "[]")).forEach((o, i) => {          // older saved names
    if (tunes[i] && o){ ["title", "movie", "clipStart", "clipSeconds"].forEach(k => { if (o[k] !== undefined && o[k] !== "") tunes[i][k] = o[k]; }); }
  });
} catch(e){}
const saveTunes = () => { try { localStorage.setItem("ssTunesV2", JSON.stringify(tunes)); } catch(e){} };
let localFiles = [];                          // per song: { song, tune, poster : {url,name} } picked on the day
function addSong(){
  tunes.push({ title: `Song ${tunes.length + 1}`, movie: "", song: "", tune: "", poster: "", clipStart: "0:00", clipSeconds: 8, songFrom: "0:00", songTo: "" });
  saveTunes(); renderSetup();
  const inp = document.querySelector(`#setupRows .srow:last-child input[data-k="title"]`); if (inp){ inp.focus(); inp.select(); }
}
function removeSong(i){
  if (tunes.length <= 1) return;
  tunes.splice(i, 1); localFiles.splice(i, 1);
  if (ti >= tunes.length) ti = tunes.length - 1;
  saveTunes(); renderSetup();
}
let ti = 0, revealed = false, tPlayer = null, clipTimer = null;

const srcOf = (i, kind) => localFiles[i]?.[kind]?.url || tunes[i][kind] || "";
const setStatus = m => { $("tStatus").textContent = m || ""; };
let noteTimer = null;
const NOTE_COLS = ["#ffcf6b", "#2fe3c3", "#ff7ad9", "#a98bff"];
function playing(on, secs){
  const st = $("tStage"), btn = $("tPlay");
  st.classList.toggle("playing", on); btn.classList.toggle("on", on); btn.classList.remove("timed");
  if (!on) tKind = tKind === "song" ? "" : tKind;
  syncTick(on);
  if (on && secs){ btn.style.setProperty("--clip", secs + "s"); void btn.offsetWidth; btn.classList.add("timed"); }
  clearInterval(noteTimer); if (on) noteTimer = setInterval(spawnNote, 340);
}
function spawnNote(){
  const n = document.createElement("i");
  n.textContent = ["♪", "♫", "♬", "♩"][Math.random() * 4 | 0];
  n.style.left = 8 + Math.random() * 84 + "%"; n.style.fontSize = 18 + Math.random() * 24 + "px";
  n.style.color = NOTE_COLS[Math.random() * 4 | 0]; n.style.setProperty("--dx", Math.random() * 90 - 45 + "px");
  $("tNotes").appendChild(n); setTimeout(() => n.remove(), 2700);
}
function burst(){
  const box = $("tStage"), cols = ["#ffcf6b", "#2fe3c3", "#ff7ad9", "#a98bff", "#ffffff"];
  for (let k = 0; k < 50; k++){
    const c = document.createElement("b"), a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 240;
    c.className = "sg-conf"; c.style.background = cols[k % 5];
    c.style.setProperty("--dx", Math.cos(a) * d + "px"); c.style.setProperty("--dy", Math.sin(a) * d - 60 + "px");
    c.style.setProperty("--r", Math.random() * 900 - 450 + "deg");
    box.appendChild(c); setTimeout(() => c.remove(), 1400);
  }
}
function stopTune(){
  clearTimeout(clipTimer); playing(false);
  if (tPlayer){ tPlayer.stop(); tPlayer = null; }
}
function playFile(url, start = 0, secs = 0){
  const a = new Audio(start ? `${url}#t=${start}` : url); a.muted = muted; mediaEls.add(a);
  a.play().then(() => {
    playing(true, secs);
    if (secs){
      const fade = Math.min(1, secs / 4);
      clipTimer = setTimeout(() => {
        const st = performance.now(), v0 = a.volume;
        const f = setInterval(() => { const k = Math.min(1, (performance.now() - st) / (fade * 1000)); a.volume = v0 * (1 - k);
          if (k >= 1){ clearInterval(f); a.pause(); a.volume = v0; playing(false); } }, 40);
        a.addEventListener("pause", () => clearInterval(f), { once: true });
      }, (secs - fade) * 1000);
    }
  }).catch(() => { playing(false); setStatus(url.startsWith("blob:") ? "Couldn't play the picked file — try another format (mp3 works best)." : `Missing file: ${url} — add it to the repo or pick it in Set up songs.`); });
  a.onended = () => playing(false);
  return { stop(){ a.pause(); mediaEls.delete(a); } };
}
function playClip(){
  ac(); stopMusic(); stopTune(); setStatus("");
  const t = tunes[ti], tune = srcOf(ti, "tune"), song = srcOf(ti, "song"), b = BUILTIN[t.builtin];
  tKind = "clip";
  if (tune) tPlayer = playFile(tune);
  else if (song) tPlayer = playFile(song, parseTime(t.clipStart) || 0, +t.clipSeconds || 8);
  else if (b){ const h = playSong([{ seq: b.seq, voice: "box", tr: 12 }], { bpm: b.bpm, gain: .75 }); h.onend = () => playing(false); tPlayer = h; playing(true); }
  else setStatus(`No audio found for this song — add ${t.song || "a song file"} or pick it in Set up songs.`);
  $("tPlayIc").textContent = "↻"; $("tPlay").setAttribute("aria-label", "Replay tune");
}
let tKind = "";
function gotIt(){
  if (revealed){ toggleSong(); return; }
  ac(); stopMusic(); stopTune(); revealed = true; renderTune(false); burst(); chime(["C5", "E5", "G5", "C6"], .08);
}
function toggleSong(){
  ac(); stopMusic();
  if (tKind === "song" && tPlayer){ stopTune(); return; }
  stopTune(); setStatus("");
  const t = tunes[ti], song = srcOf(ti, "song"), b = BUILTIN[t.builtin];
  tKind = "song";
  const from = parseTime(t.songFrom) || 0, to = parseTime(t.songTo);
  if (song) tPlayer = playFile(song, from, to > from ? to - from : 0);
  else if (b){ tPlayer = fullSong(b); playing(true); }
  else { tKind = ""; setStatus(`No song file found — add ${t.song || "a song file"} or pick it in Set up songs.`); }
}
function syncTick(on){
  const ic = $("tTick").querySelector(".ic");
  if (!revealed){ ic.textContent = "✓"; $("tTickLbl").textContent = "Got it!"; $("tTick").classList.remove("songmode", "on"); return; }
  const songOn = on && tKind === "song";
  ic.textContent = songOn ? "■" : "♪"; $("tTickLbl").textContent = songOn ? "Stop song" : "Play song";
  $("tTick").classList.add("songmode"); $("tTick").classList.toggle("on", songOn);
}
function nextTune(d = 1){
  if (d > 0 && ti === tunes.length - 1){ chime(["G5", "C6", "E6"], .1); closeModal("tuneModal"); return; }
  const to = Math.max(0, Math.min(tunes.length - 1, ti + d)); if (to === ti) return;
  stopTune(); ti = to; revealed = false; renderTune(true);
}
function renderTune(animate){
  const t = tunes[ti], pad = n => String(n).padStart(2, "0");
  $("tNumBig").textContent = pad(ti + 1); $("tNumOf").textContent = `/ ${pad(tunes.length)}`;
  $("tDots").innerHTML = tunes.map((_, i) => `<i class="${i === ti ? "on" : i < ti ? "done" : ""}"></i>`).join("");
  $("tHint").textContent = revealed ? "It was…" : "Listen closely…";
  $("tName").innerHTML = revealed ? [...t.title].map((c, k) => `<span style="animation-delay:${k * 35}ms">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("") : "? ? ?";
  $("tMovie").textContent = revealed && t.movie ? `🎬 ${t.movie}` : "";
  $("tReveal").classList.toggle("open", revealed);
  const box = $("tPosterBox"), img = $("tPoster"), poster = srcOf(ti, "poster"), label = $("tLabel");
  box.hidden = !revealed; box.classList.remove("empty"); $("tPosterAlt").textContent = t.movie || t.title;
  label.style.backgroundImage = ""; label.textContent = "?";
  if (revealed){
    if (poster){
      img.hidden = false; img.alt = `Poster: ${t.movie || t.title}`;
      img.onload = () => { label.style.backgroundImage = `url(${JSON.stringify(poster)})`; label.textContent = ""; };
      img.onerror = () => { img.hidden = true; box.classList.add("empty"); label.textContent = "★"; };
      img.src = poster;
    } else { img.hidden = true; box.classList.add("empty"); label.textContent = "★"; }
  }
  $("tPlayIc").textContent = "▶"; $("tPlay").setAttribute("aria-label", "Play tune");
  syncTick(false);
  $("tNextLbl").textContent = ti === tunes.length - 1 ? "Finish" : "Next song";
  $("tPrev").disabled = ti === 0;
  setStatus("");
  requestAnimationFrame(fitName);
  if (animate){ const st = $("tStage"); st.classList.remove("sg-enter"); void st.offsetWidth; st.classList.add("sg-enter"); }
}
$("openTune").onclick = () => { ac(); stopMusic(); ti = 0; revealed = false; showSetup(false); renderTune(true); openModal("tuneModal"); };
$("tPlay").onclick = playClip;
$("tTick").onclick = gotIt;
$("tNext").onclick = () => nextTune(1);
$("tPrev").onclick = () => nextTune(-1);

// setup screen
function fileLabel(i, kind){
  const f = localFiles[i]?.[kind]; if (f) return `✓ ${f.name}`;
  const p = tunes[i][kind]; if (p) return `repo: ${p.split("/").pop()}`;
  return kind === "song" ? (tunes[i].builtin ? "Built-in carol" : "Pick file…") : kind === "poster" ? "Pick image…" : "Optional…";
}
function renderSetup(){
  $("setupCount").textContent = tunes.length;
  $("setupRows").innerHTML = tunes.map((t, i) => `<div class="srow">
    <b>${i + 1}</b>
    <input type="text" data-i="${i}" data-k="title" value="${esc(t.title)}" aria-label="Song ${i + 1} name">
    <input type="text" data-i="${i}" data-k="movie" value="${esc(t.movie)}" aria-label="Song ${i + 1} movie" placeholder="Movie (year)">
    <label class="pick ${localFiles[i]?.song || t.song ? "set" : ""}">${esc(fileLabel(i, "song"))}<input type="file" accept="audio/*" data-i="${i}" data-f="song"></label>
    <label class="pick ${localFiles[i]?.tune || t.tune ? "set" : ""}">${esc(fileLabel(i, "tune"))}<input type="file" accept="audio/*" data-i="${i}" data-f="tune"></label>
    <label class="pick ${localFiles[i]?.poster || t.poster ? "set" : ""}">${esc(fileLabel(i, "poster"))}<input type="file" accept="image/*" data-i="${i}" data-f="poster"></label>
    <input type="text" inputmode="numeric" class="t-in ${timeOK(t.clipStart) ? "" : "bad"}" data-i="${i}" data-k="clipStart" value="${esc(t.clipStart ?? "")}" placeholder="0:00" aria-label="Song ${i + 1} guess clip starts at (m:ss)">
    <input type="number" min="1" step="1" data-i="${i}" data-k="clipSeconds" value="${esc(t.clipSeconds)}" aria-label="Song ${i + 1} guess clip length, seconds">
    <input type="text" inputmode="numeric" class="t-in ${timeOK(t.songFrom) ? "" : "bad"}" data-i="${i}" data-k="songFrom" value="${esc(t.songFrom ?? "")}" placeholder="0:00" aria-label="Song ${i + 1} play from (m:ss)">
    <input type="text" inputmode="numeric" class="t-in ${timeOK(t.songTo) ? "" : "bad"}" data-i="${i}" data-k="songTo" value="${esc(t.songTo ?? "")}" placeholder="end" aria-label="Song ${i + 1} play to (m:ss)">
    <button class="s-del" data-del="${i}" aria-label="Remove ${esc(t.title)}" title="Remove this song" ${tunes.length <= 1 ? "disabled" : ""}>✕</button>
  </div>`).join("");
}
function showSetup(on){
  $("tSetupView").hidden = !on; $("tPlayView").hidden = on;
  if (on){ stopTune(); renderSetup(); } else renderTune();
}
$("setupRows").addEventListener("input", e => {
  const el = e.target, i = +el.dataset.i; if (!el.dataset.k) return;
  tunes[i][el.dataset.k] = el.type === "number" ? (el.value === "" ? "" : +el.value) : el.value; saveTunes();
  if (el.classList.contains("t-in")) el.classList.toggle("bad", !timeOK(el.value));
});
$("setupRows").addEventListener("change", e => {
  const el = e.target; if (!el.dataset.f || !el.files[0]) return;
  const i = +el.dataset.i, f = el.files[0];
  localFiles[i] = localFiles[i] || {};
  if (localFiles[i][el.dataset.f]) URL.revokeObjectURL(localFiles[i][el.dataset.f].url);
  localFiles[i][el.dataset.f] = { url: URL.createObjectURL(f), name: f.name };
  renderSetup();
});
$("tSetupBtn").onclick = () => showSetup(true);
$("setupDone").onclick = () => showSetup(false);
$("setupReset").onclick = () => { tunes = DEFAULT_TUNES.map(t => ({ ...t })); localFiles = []; ti = 0;
  try { localStorage.removeItem("ssTunes"); localStorage.removeItem("ssTunesV2"); } catch(e){} renderSetup(); };
$("addSong").onclick = addSong;
$("setupRows").addEventListener("click", e => { const b = e.target.closest("button[data-del]"); if (b) removeSong(+b.dataset.del); });

/* keep the song name on one line — shrink the font until it fits */
function fitName(){
  const el = $("tName"); el.style.fontSize = "";
  let fs = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth + 1 && fs > 14){ fs -= 1; el.style.fontSize = fs + "px"; }
}
addEventListener("resize", () => { if ($("tuneModal").classList.contains("show")) fitName(); });
