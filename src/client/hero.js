// The canvas uses a 960 × 700 coordinate system. Cache the backdrop on resize.
export function mountHero(root, onStep, signal, initialStage) {
  const canvas = root.querySelector("canvas"),
    note = root.querySelector(".note"),
    count = root.querySelector("#count");
  const ticks = [...root.querySelectorAll(".ticks button")];
  const steps = ticks.map((button) => ({
    name: button.getAttribute("aria-label"),
    status: button.dataset.status,
    icon: button.querySelector("template").innerHTML,
  }));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let stage = initialStage ?? (motion.matches ? 2 : 0),
    tm = 500,
    last = 0,
    frame;
  let ctx,
    bg,
    ratio,
    points = [],
    mobile = false;
  function path(t) {
    return [
      (mobile ? 198 : innerWidth < 1024 ? 215 : 183) +
        (mobile
          ? 585
          : innerWidth < 1024
            ? 559
            : innerWidth < 1350
              ? 590
              : 629) *
          t +
        17 * Math.sin(4 * Math.PI * t),
      536 - 285 * t + 24 * Math.sin(4 * Math.PI * t),
    ];
  }
  function line(c, pts, color, w, blur = 0) {
    c.beginPath();
    pts.forEach(([x, y]) => c.lineTo(x, y));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.shadowBlur = blur;
    c.shadowColor = color;
    c.stroke();
    c.shadowBlur = 0;
  }
  function aura(c, x, y, w, h, rgb, a) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function oval(c, x, y, r, k, color, fill = false, w = 1) {
    c.beginPath();
    c.ellipse(x, y, r, r * k, 0, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else {
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  function resize() {
    let cv = canvas;
    mobile = innerWidth < 768;
    ratio = Math.min(2.3, (cv.clientWidth / 960) * devicePixelRatio * 1.3);
    cv.width = 960 * ratio;
    cv.height = 700 * ratio;
    ctx = cv.getContext("2d");
    ctx.scale(ratio, ratio);
    bg = document.createElement("canvas");
    bg.width = cv.width;
    bg.height = cv.height;
    let c = bg.getContext("2d");
    c.scale(ratio, ratio);
    aura(c, 600, 366, 470, 255, "76,150,201", 0.14);
    let seed = 34,
      rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < 520; j++) {
      let x = rand() * 960,
        y = rand() * 670;
      oval(
        c,
        x,
        y,
        0.35 + rand() ** 4 * 1.5,
        1,
        "rgba(33,106,154," +
          rand() * 0.55 * Math.sin((y / 670) * Math.PI) +
          ")",
        true,
      );
    }
    for (let j = -54; j <= 55; j++) {
      let p = [];
      for (let x = 0; x <= 965; x += 5) {
        let t = x / 960;
        let y =
          555 -
          279 * t +
          Math.sin(t * 9 + j * 0.023) * 54 +
          Math.sin(t * 14 + j * 0.043) * 18 +
          j * (2.8 + 1.65 * Math.sin(t * 8 + 1.2));
        p.push([x, y]);
      }
      line(
        c,
        p,
        "rgba(76,150,201," +
          (0.05 + 0.28 * Math.pow(1 - Math.abs(j) / 56, 2)) +
          ")",
        j % 8 === 0 ? 1.4 : 0.68,
      );
    }
    points = Array.from({ length: 8 }, (_, i) => path(i / 7));
    let route = Array.from({ length: 501 }, (_, i) => path(i / 500));
    line(c, route, "#216a9a", 5, 6);
    line(c, route, "#80b8e3", 2);
    points.forEach(([x, y], i) => {
      let r = 29 - i * 1.25;
      aura(c, x, y, 80, 50, "76,150,201", 0.35);
      oval(c, x, y, r + 8, 0.39, "#76caff72");
      for (let j = 8; j >= 0; j--) {
        oval(
          c,
          x,
          y + j,
          r,
          0.39,
          j === 8 ? "#67c3ff" : j < 2 ? "#196095" : "#073662",
          true,
        );
      }
      oval(c, x, y, r, 0.39, "#95daff", false, 1.8);
      oval(c, x, y, r * 0.66, 0.39, "#052342", true);
      oval(c, x, y, r * 0.46, 0.39, "#4797e7", true);
      oval(c, x, y, 4, 0.8, "white", true);
    });
    draw(0);
  }
  function draw(dt) {
    if (!ctx) return;
    tm += dt;
    if (tm > 2950) {
      tm = 1;
      stage = (stage + 1) % 8;
    }
    let c = ctx;
    c.clearRect(0, 0, 960, 700);
    c.drawImage(bg, 0, 0, 960, 700);
    let k = Math.max(0, (tm - 2080) / 870),
      u = k * k * (3 - 2 * k),
      progress = (stage + u) / 7,
      [x, y] = points[stage],
      fade = Math.min(1, tm / 335, 1 - k * 2 + 0.16);
    fade = Math.max(0, fade);
    if (tm === 0) fade = 1;
    c.globalAlpha = stage === 7 ? 1 - u : 1;
    let end = Math.min(1, progress),
      trail = Array.from({ length: 160 }, (_, i) => path((i * end) / 159));
    line(c, trail, "#e7b300", 5, 6);
    line(c, trail, "#ffc607", 2.4);
    for (let j = 0; j <= stage; j++) {
      let [a, b] = points[j];
      oval(c, a, b, 14 - j * 0.72, 0.45, "#ffc607", true);
      oval(c, a, b - 1, 5, 0.7, "#fff9cf", true);
    }
    let [hx, hy] = path(end);
    aura(c, hx, hy, 54, 43, "255,182,16", 0.83);
    oval(c, hx, hy, 7, 1, "#fff", true);
    c.globalAlpha = fade;
    let yTop = y - 125,
      cardX = Math.max(
        mobile ? 380 : 395,
        Math.min(mobile ? 620 : innerWidth < 1100 ? 604 : 680, x),
      );
    let glow = c.createLinearGradient(0, yTop, 0, y);
    glow.addColorStop(0, "#ffc80000");
    glow.addColorStop(1, "#ffc23488");
    c.fillStyle = glow;
    c.fillRect(x - 9, yTop, 18, 125);
    line(
      c,
      [
        [x, y],
        [x, y - 89],
        [cardX, yTop],
      ],
      "#d59d00",
      2.4,
      2,
    );
    for (let j = 0; j < 2; j++) {
      let q = (tm / 1800 + j * 0.5) % 1;
      oval(
        c,
        x,
        y,
        28 + q * 48,
        0.39,
        "rgba(214,153,0," + (1 - q) * 0.9 + ")",
        false,
        1.8,
      );
    }
    c.globalAlpha = 1;
    let n = note;
    n.style.left = cardX / 9.6 + "%";
    n.style.top = yTop / 7 + "%";
    n.style.opacity = fade;
    n.style.transform =
      "translate(-50%,calc(-100% + " + (1 - fade) * 8 + "px))";
    if (Number(n.dataset.idx) !== stage) {
      n.dataset.idx = stage;
      n.innerHTML =
        "<small>0" +
        (stage + 1) +
        " / " +
        steps[stage].name +
        "</small><b>" +
        steps[stage].icon +
        "</b>" +
        steps[stage].status;
      count.textContent = "0" + (stage + 1) + " / 08";
      ticks.forEach((b, i) => b.classList.toggle("on", stage === i));
    }
  }
  function jump(i) {
    stage = (i + steps.length) % steps.length;
    onStep(stage);
    tm = 480;
    draw(0);
  }
  function loop(t) {
    if (root.getBoundingClientRect().bottom > 0) draw(Math.min(60, t - last));
    last = t;
    frame = requestAnimationFrame(loop);
  }
  function animate() {
    cancelAnimationFrame(frame);
    if (!motion.matches) frame = requestAnimationFrame(loop);
  }
  ticks.forEach((button, i) => (button.onclick = () => jump(i)));
  root
    .querySelectorAll(".phoneStep")
    .forEach(
      (button, i) => (button.onclick = () => jump(stage + (i ? 1 : -1))),
    );
  root.querySelector(".control").onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    jump(stage + (e.key === "ArrowLeft" ? -1 : 1));
    if (e.target.closest(".ticks")) ticks[stage].focus();
  };
  window.addEventListener("resize", resize, { signal });
  motion.addEventListener("change", animate, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame), {
    once: true,
  });
  resize();
  animate();
  return () => stage;
}
