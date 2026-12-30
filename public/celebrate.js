const $ = (id) => document.getElementById(id),
  canvas = $("sky"),
  ctx = canvas.getContext("2d"),
  rand = Math.random;
let w,
  h,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  open = false,
  t = 0,
  last = 0,
  next = 130,
  particles = [],
  lanterns = [];
const colors = ["#ffd57a", "#ff9681", "#61efe8", "#ffedba", "#bbacff"];
const stars = Array.from({ length: 120 }, () => [rand(), rand(), rand() * 7]);
function resize() {
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
}
resize();
window.addEventListener("resize", resize);
function burst(x, y, size = 1) {
  if (paused) return;
  const color = colors[Math.floor(rand() * colors.length)];
  for (let i = 0; i < 80; i++) {
    let angle = rand() * 6.283,
      v = (i < 55 ? 2.6 + rand() * 0.5 : rand() * 2.5) * size;
    particles.push({
      x,
      y,
      dx: v * Math.cos(angle),
      dy: v * Math.sin(angle),
      life: 42 + rand() * 35,
      color: i % 5 ? color : "#fff8d1",
    });
  }
  particles = particles.slice(-1100);
}
function frame(now) {
  if (paused) return;
  let tick = Math.min(2, (now - last) / 16.67);
  last = now;
  t += tick;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffefb5";
  for (let [x, y, s] of stars) {
    ctx.globalAlpha = 0.4 + 0.35 * Math.sin(s + t * 0.044);
    ctx.beginPath();
    ctx.arc(
      x * w,
      ((y - t * 0.00009 + 10000) % 1) * h * 0.75,
      0.3 + s * 0.16,
      0,
      6.29,
    );
    ctx.fill();
  }
  for (let i = 0; i < 48; i++) {
    let x = stars[i][0],
      y = stars[i][1];
    ctx.globalAlpha = 0.45 * Math.max(0, Math.sin(t * 0.05 + x * 44));
    ctx.fillRect(
      w * x + Math.sin(t * 0.022 + i) * 9,
      h * (1 - (w > h ? 0.18 : 0.084) * y),
      4 + y * 12,
      1.3,
    );
  }
  if (t > next) {
    next = t + (open ? 82 : 190) + rand() * 65;
    burst(
      (rand() > 0.5 ? 0.8 : 0.06) * w + rand() * 0.13 * w,
      h * (0.12 + rand() * 0.24),
      Math.min(1.5, w / 800 + 0.24),
    );
  }
  ctx.lineWidth = 1.6;
  for (let p of particles) {
    ctx.globalAlpha = Math.min(1, p.life / 40) * 0.94;
    ctx.strokeStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    p.x += p.dx * tick;
    p.y += p.dy * tick;
    p.dx *= 0.982 ** tick;
    p.dy = p.dy * 0.982 ** tick + 0.024 * tick;
    p.life -= tick;
    ctx.lineTo(p.x + p.dx * 1.7, p.y + p.dy * 1.7);
    ctx.stroke();
  }
  particles = particles.filter((p) => p.life > 0);
  ctx.globalAlpha = 1;
  for (let l of lanterns) {
    l.y -= tick * l.v;
    ctx.save();
    ctx.translate(l.x + Math.sin(t * 0.024 + l.v) * 18, l.y);
    ctx.scale(l.v, l.v);
    ctx.shadowBlur = 21;
    ctx.shadowColor = "#ffa51a";
    let light = ctx.createLinearGradient(0, -17, 0, 12);
    light.addColorStop(0, "#fa6e30");
    light.addColorStop(1, "#fff6a1");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.quadraticCurveTo(-20, -22, 0, -18);
    ctx.quadraticCurveTo(20, -22, 8, 10);
    ctx.fill();
    ctx.fillStyle = "#9e5027";
    ctx.fillRect(-8, 10, 16, 2);
    ctx.restore();
  }
  lanterns = lanterns.filter((l) => l.y > -40);
  requestAnimationFrame(frame);
}
function status() {
  const b = $("motion");
  b.title = paused ? "Play animations" : "Pause animations";
  b.setAttribute("aria-label", b.title);
  b.innerHTML =
    '<svg viewBox="0 0 24 24">' +
    (paused
      ? '<path d="M7 4v16l12-8Z"/>'
      : '<path stroke-width="3" d="M8 5v14M16 5v14"/>') +
    "</svg>";
  document.body.classList.toggle("paused", paused);
  $("hint").textContent = paused
    ? "Animations paused"
    : "Tap anywhere to launch fireworks";
  if (!paused) requestAnimationFrame(frame);
  else ctx.clearRect(0, 0, w, h);
}
status();
$("motion").onclick = () => {
  paused = !paused;
  status();
};
document.querySelector("main").onclick = (e) => {
  if (!e.target.closest("nav")) burst(e.clientX, e.clientY, 0.7);
};
function show() {
  if (!paused)
    document.querySelector("section").animate(
      [
        { opacity: 0, transform: "translateY(24px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 700 },
    );
  for (let i = 0; i < 8; i++)
    setTimeout(
      () =>
        burst(
          (i % 2 ? 0.77 : 0.07) * w + rand() * 0.16 * w,
          (0.14 + rand() * 0.45) * h,
          1.6,
        ),
      i * 215,
    );
  if (paused) $("hint").textContent = "Happy New Year from Harsh Popat!";
}
$("openWish").onclick = () => {
  if (open) {
    $("letter").showModal();
    return;
  }
  open = true;
  $("title").textContent = "Happy New Year!";
  $("label").textContent = "To the Privateer community";
  $("from").hidden = $("extras").hidden = false;
  $("openWish").querySelector("span").textContent = "Read my letter";
  show();
};
$("replay").onclick = show;
document
  .querySelectorAll(".x")
  .forEach((b) => (b.onclick = () => b.parentNode.close()));
$("send").onclick = () => {
  $("letter").close();
  $("hint").textContent = "Here’s to a bright 2027, Privateer crew!";
  if (!paused)
    for (let i = 0; i < 13; i++)
      lanterns.push({
        x: rand() * w,
        y: h + rand() * 180,
        v: 0.7 + rand() * 0.85,
      });
};
const input = document.querySelector("input");
$("share").onclick = () => {
  input.value = location.href;
  $("copy").textContent = "Copy link";
  $("sharing").showModal();
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(input.value);
    $("copy").textContent = "Copied!";
  } catch {
    input.select();
    $("copy").textContent = "Select and copy the link above";
  }
};
