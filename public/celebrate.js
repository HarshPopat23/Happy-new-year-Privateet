const $ = (id) => document.getElementById(id);
const steps = [
  [
    "The rule",
    "What are we checking?",
    "For this example, the project needs a README.md file at its root. The rule only asks whether the file exists. It says nothing about how helpful the instructions are.",
  ],
  [
    "Passed",
    "The file is there.",
    "The plugin finds README.md and confirms it is a regular file. That satisfies the requirement, even if the file is empty.",
  ],
  [
    "Failed",
    "The file is missing.",
    "The plugin can list the project folder and confirms there is no README.md. Create the file and rerun the check.",
  ],
  [
    "Needs review",
    "The folder is off limits.",
    "The plugin lacks permission to inspect the folder. It records Needs Review in this example. Someone with access can check whether the file exists.",
  ],
  [
    "Run again",
    "What changed?",
    "With permission restored, the plugin finds README.md. The result changes to Passed even though nobody edited the project. What changed was the evidence available to the check.",
  ],
];
let seen = new Set();
steps.forEach(([label, title, desc], i) => {
  let b = document.createElement("button");
  b.textContent = label;
  $("tabs").append(b);
  b.onclick = () => {
    for (let el of $("tabs").children)
      el.setAttribute("aria-pressed", el === b);
    $("story").innerHTML = "<h3>" + title + "</h3><p>" + desc + "</p>";
    if (seen.size === steps.length - 1 && !seen.has(i)) celebrate();
    seen.add(i);
  };
});
const notes = [
  [
    "Dear maintainers,",
    "Thanks for asking how a fix behaves on another machine. I now think about the person copying a command into PowerShell as well as the person running it in Bash.",
  ],
  [
    "Dear reviewers,",
    "When you point out where an example could mislead someone and explain why, I learn something I can take into my next PR.",
  ],
  [
    "Dear writers,",
    "A working example can save a newcomer an entire evening. Thank you for testing the commands and explaining what the output means.",
  ],
  [
    "Dear newcomers,",
    "That first question you almost didn’t post might be the one that makes a tutorial clearer for everyone. I hope you ask it.",
  ],
  [
    "Dear contributors,",
    "Every test case, bug report and small fix gives the next person a better place to start. I’m glad we get to build this together.",
  ],
];
let n = 0;
function showNote() {
  let [a, b] = notes[n];
  $("letter").innerHTML = "<h3>" + a + "</h3><p>" + b + "</p>";
}
showNote();
$("next").onclick = () => {
  n = (n + 1) % notes.length;
  showNote();
};
let stopped = matchMedia("(prefers-reduced-motion: reduce)").matches,
  ctx,
  enabled = true;
const sky = $("sky"),
  c = sky.getContext("2d"),
  rand = Math.random;
let w,
  h,
  stars = [],
  particles = [],
  last = 0;
function size() {
  w = sky.width = innerWidth;
  h = sky.height = innerHeight;
  stars = Array.from({ length: Math.min(160, w / 6) }, () => [
    rand() * w,
    rand() * h,
    rand() * 6,
    rand() * 1.6 + 0.3,
  ]);
}
size();
addEventListener("resize", size);
function burst(x, y, count = 45) {
  if (stopped) return;
  let color = ["#ffcc70", "#ffe7bb", "#78edf2", "#fff4e1"][
    Math.floor(rand() * 4)
  ];
  for (let i = 0; i < count; i++) {
    let a = rand() * 6.283,
      v = rand() * Math.sqrt(count) * 0.55 + 0.35;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 1,
      color,
    });
  }
  particles = particles.slice(-850);
}
let lanterns = [];
function paint(t) {
  if (stopped) return;
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#fff4cd";
  for (let s of stars) {
    c.globalAlpha = 0.48 + 0.38 * Math.sin(t * 0.0018 + s[2]);
    s[1] -= 0.12 * s[3];
    if (s[1] < 0) s[1] = h;
    c.beginPath();
    c.arc(s[0], s[1], s[3], 0, 7);
    c.fill();
  }
  if (t - last > 4200 && scrollY < h * 0.6 && !$("wish").open) {
    burst((rand() < 0.5 ? 0.12 : 0.88) * w, (0.13 + rand() * 0.26) * h, 88);
    last = t;
  }
  for (let p of particles) {
    c.globalAlpha = p.life;
    c.strokeStyle = p.color;
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(p.x, p.y);
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.976;
    p.vy = p.vy * 0.976 + 0.038;
    c.lineTo(p.x + p.vx, p.y + p.vy);
    c.stroke();
    p.life -= 0.014;
  }
  particles = particles.filter((p) => p.life > 0);
  c.globalAlpha = 1;
  for (let l of lanterns) {
    l.y -= l.v;
    c.save();
    c.translate(l.x + Math.sin(t * 0.0015 + l.v) * 18, l.y);
    c.scale(l.v, l.v);
    c.shadowBlur = 21;
    c.shadowColor = "#ffa51a";
    let light = c.createLinearGradient(0, -17, 0, 12);
    light.addColorStop(0, "#fa6e30");
    light.addColorStop(1, "#fff6a1");
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(-8, 10);
    c.quadraticCurveTo(-20, -22, 0, -18);
    c.quadraticCurveTo(20, -22, 8, 10);
    c.fill();
    c.fillStyle = "#9e5027";
    c.fillRect(-8, 10, 16, 2);
    c.restore();
  }
  lanterns = lanterns.filter((l) => l.y > -40);
  requestAnimationFrame(paint);
}
function motion() {
  document.body.classList.toggle("paused", stopped);
  $("motion").innerHTML =
    '<svg viewBox="0 0 24 24" style="fill:currentColor"><path d="' +
    (stopped ? "M7 4L20 12L7 20Z" : "M6 5H9V19H6ZM15 5H18V19H15Z") +
    '"/></svg>';
  $("motion").setAttribute(
    "aria-label",
    stopped ? "Play animations" : "Pause animations",
  );
  if (stopped) c.clearRect(0, 0, w, h);
}
motion();
if (!stopped) requestAnimationFrame(paint);
$("motion").onclick = () => {
  stopped = !stopped;
  motion();
  if (!stopped) requestAnimationFrame(paint);
};
async function chime() {
  if (!enabled) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;

  // Browsers may suspend audio until a real user interaction.
  try {
    ctx ??= new Audio();
    if (ctx.state !== "running") await ctx.resume();
    if (!enabled || ctx.state !== "running") return;

    let o = ctx.createOscillator(),
      g = ctx.createGain(),
      now = ctx.currentTime;
    o.frequency.value = 850 + rand() * 350;
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(now + 0.8);
  } catch {
    // Audio is optional; a blocked context must not interrupt the celebration.
  }
}
$("sound").onclick = () => {
  enabled = !enabled;
  $("waves").setAttribute(
    "d",
    enabled ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 10L21 15M21 10L16 15",
  );
  $("sound").setAttribute(
    "aria-label",
    enabled ? "Mute sounds" : "Enable celebration sounds",
  );
};
document.addEventListener("click", (e) => {
  if (e.detail) burst(e.clientX, e.clientY);
  if (e.isTrusted) chime();
});
function celebrate() {
  for (let i = 0; i < 9; i++)
    setTimeout(
      () =>
        burst(
          w * (i % 2 ? 0.83 : 0.17) + rand() * 60 - 30,
          h * (0.15 + rand() * 0.65),
          125,
        ),
      i * 205,
    );
}
$("tabs").firstChild.click();
const d = $("wish"),
  bg = new Image();
bg.src = "harbor.webp";
function openCard(name) {
  $("greeting").textContent = "Happy New Year, " + (name || "Privateer") + "!";
  $("message").textContent = name
    ? "Thank you for making my year a little brighter. I hope 2027 brings you good friends, time for your ideas and plenty of reasons to celebrate."
    : "To everyone who answered a question, reviewed a change or shared a first contribution, thank you for making me feel welcome. May we give the next newcomer that same feeling in 2027.";
  $("from").textContent = name
    ? "With gratitude from a fellow contributor"
    : "With gratitude, Harsh Popat";
  $("status").textContent = "";
  $("lantern").hidden = stopped;
  d.showModal();
  celebrate();
}
$("replay").onclick = $("openWish").onclick = () => openCard("");
$("closeWish").onclick = () => d.close();
$("personal").onsubmit = (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input");
  if (input.value.trim()) openCard(input.value.trim());
  else {
    input.value = "";
    input.reportValidity();
  }
};
$("download").onclick = async () => {
  try {
    await bg.decode();
  } catch {
    $("status").textContent =
      "The artwork could not load. Please refresh and try again.";
    return;
  }
  let a = document.createElement("canvas");
  a.width = 1600;
  a.height = 900;
  let g = a.getContext("2d");
  g.drawImage(bg, 0, 0, 1600, 900);
  g.fillStyle = "#00163199";
  g.fillRect(0, 0, 1600, 900);
  g.textAlign = "center";
  g.fillStyle = "#ffdf9c";
  g.font = "92px Georgia";
  g.fillText("2027", 800, 220);
  g.font = "68px Georgia";
  g.fillText($("greeting").textContent, 800, 327, 990);
  g.fillStyle = "#fff";
  g.font = "32px Georgia";
  let y = 405,
    l = "";
  for (let x of $("message").textContent.split(" ")) {
    if (g.measureText(l + x).width > 820) {
      g.fillText(l.trim(), 800, y);
      l = "";
      y += 45;
    }
    l += x + " ";
  }
  g.fillText(l.trim(), 800, y);
  g.font = "italic 35px Georgia";
  g.fillStyle = "#ffe4af";
  g.fillText($("from").textContent, 800, y + 77);
  let link = document.createElement("a");
  link.href = a.toDataURL();
  link.download = "Privateer-2027.png";
  link.click();
};
$("share").onclick = async () => {
  let text = ["greeting", "message", "from"]
    .map((id) => $(id).textContent)
    .join("\n\n");
  text += "\n\n" + location.origin + location.pathname;
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      $("status").textContent = "Wish copied.";
    }
  } catch (e) {
    if (e.name !== "AbortError")
      $("status").textContent = "Select the greeting above to copy it.";
  }
};
$("lantern").onclick = () => {
  d.close();
  if (stopped) return;
  lanterns = Array.from({ length: 13 }, () => ({
    x: rand() * w,
    y: h + rand() * 150,
    v: 0.7 + rand() * 0.9,
  }));
};
