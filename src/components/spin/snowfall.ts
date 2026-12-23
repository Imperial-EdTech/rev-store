/** Falling snow behind the wheel, and a burst of gold when someone wins. Still when the visitor prefers less motion. */
export function startSnowfall(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  type Bit = { x: number; y: number; vx: number; vy: number; r: number; life: number; turn: number; spin: number; colour: string };
  let W = 0, H = 0, raf = 0, last = 0, seen = true;
  let snow: { x: number; y: number; r: number; sway: number }[] = [];
  let bits: Bit[] = [];

  function draw(dt: number) {
    if (!g) return;
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#fff";
    for (const f of snow) {
      f.y += (18 + f.r * 16) * dt;
      f.sway += dt;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      g.globalAlpha = 0.35 + f.r * 0.15;
      g.beginPath();
      g.arc(f.x + Math.sin(f.sway) * 12, f.y, f.r, 0, 7);
      g.fill();
    }
    bits = bits.filter((b) => (b.life -= dt * 0.55) > 0);
    for (const b of bits) {
      b.vy += 520 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      g.save();
      g.globalAlpha = Math.min(1, b.life * 2);
      g.fillStyle = b.colour;
      g.translate(b.x, b.y);
      g.rotate(b.turn);
      g.fillRect(-b.r, -b.r / 2, b.r * 2, b.r);
      g.restore();
    }
    g.globalAlpha = 1;
  }
  function frame(t: number) {
    raf = 0;
    draw(Math.min(0.05, (t - last) / 1000));
    last = t;
    run();
  }
  function run() {
    if (seen && !raf && !calm) raf = requestAnimationFrame(frame);
  }
  function fit() {
    const sharp = Math.min(1.5, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * sharp;
    canvas.height = H * sharp;
    g?.setTransform(sharp, 0, 0, sharp, 0, 0);
    const count = Math.round(Math.min(110, W / 9));
    if (snow.length !== count) {
      snow = Array.from({ length: count }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, sway: Math.random() * 7 }));
    }
    draw(0);
    run();
  }

  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  const visible = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
  visible.observe(canvas);

  return {
    burst(from: Element) {
      if (calm) return;
      const a = from.getBoundingClientRect(), b = canvas.getBoundingClientRect();
      const x = a.left - b.left + a.width / 2, y = a.top - b.top + a.height / 2;
      for (let i = 0; i < 110; i++) {
        const way = Math.random() * 6.3, speed = 200 + Math.random() * 520;
        bits.push({
          x, y, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed - 260, r: 4 + Math.random() * 5, life: 1.3,
          turn: way, spin: Math.random() * 14 - 7, colour: ["#f3c46b", "#fff", "#d9272e", "#3fa66b"][i % 4],
        });
      }
    },
    stop() {
      cancelAnimationFrame(raf);
      seen = false;
      resize.disconnect();
      visible.disconnect();
    },
  };
}
