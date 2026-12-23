type Flake = { x: number; y: number; r: number; s: number };
type Drag = { x: number; p: number; lx: number; lt: number };

/**
 * The Rev Gallery ring. The videos sit on a circle and one spring value `p` turns it; tilt, depth, dimming, the blurred
 * backdrop and the drift of the snow all follow `p`. Arrows, a tap on a side video, or a drag turn it. Returns a clean-up.
 */
export function galleryRing(root: HTMLElement, { snow: snowing }: { snow: boolean }) {
  const ring = root.querySelector<HTMLElement>(".ld-ring")!,
    title = root.querySelector<HTMLElement>(".ld-title")!,
    cv = root.querySelector<HTMLCanvasElement>(".ld-gsnow")!,
    g = cv.getContext("2d")!;
  const cards = [...root.querySelectorAll<HTMLElement>(".ld-card")],
    amb = [...root.querySelectorAll<HTMLElement>(".ld-amb2 img")],
    part = (c: HTMLElement, i: number) => c.children[i] as HTMLElement;
  const n = cards.length,
    names = cards.map((c) => c.dataset.title ?? ""),
    calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let p = 0,
    v = 0,
    to = 0,
    raf = 0,
    last = 0,
    seen = false,
    W = 1,
    H = 1,
    flakes: Flake[] = [],
    drag: Drag | null = null,
    moved = false,
    shown = 0;
  const near = (i: number) => {
    let d = (((i - p) % n) + n) % n;
    return d > n / 2 ? d - n : d;
  };
  const place = () => {
    const X = Math.min(W * 0.33, 500);
    cards.forEach((c, i) => {
      const d = near(i),
        a = (d * 2 * Math.PI) / n,
        s = Math.sin(a) / Math.sin((2 * Math.PI) / n),
        z = Math.cos(a) - 1;
      c.style.transform = `translateX(${s * X}px) translateZ(${z * 250}px) rotateY(${-s * 36}deg) rotateZ(${Math.max(-5, Math.min(5, v * 0.9))}deg)`;
      c.style.opacity = String(Math.max(0, Math.min(1, (z + 1.92) / 0.4)));
      c.style.zIndex = String(Math.round(z * 10) + 40);
      part(c, 0).style.transform = `translateX(${Math.max(-7, Math.min(7, -d * 7))}%)`;
      part(c, 1).style.opacity = String(Math.min(0.5, Math.abs(d) * 0.5));
      part(c, 3).style.opacity = String(Math.max(0, 1 - Math.abs(d) * 1.6));
      amb[i].style.opacity = String(Math.max(0, 1 - Math.abs(d)));
    });
  };
  const name = () => {
    const i = ((to % n) + n) % n;
    if (i === shown) return;
    shown = i;
    title.replaceChildren(
      ...names[i].split(" ").map((w, k) => {
        const s = document.createElement("span");
        s.textContent = w + " ";
        s.style.setProperty("--w", String(k));
        return s;
      }),
    );
    title.classList.remove("go");
    void title.offsetWidth;
    title.classList.add("go");
    const sh = part(cards[i], 2);
    sh.classList.remove("go");
    void sh.offsetWidth;
    sh.classList.add("go");
  };
  const snow = (dt: number) => {
    g.clearRect(0, 0, W, H);
    g.lineCap = "round";
    const push = -v * 420;
    for (const f of flakes) {
      const vx = push * f.r * 0.45 + Math.sin((f.s += dt)) * 10,
        vy = 20 + f.r * 14;
      f.x += vx * dt;
      f.y += vy * dt;
      if (f.y > H + 6) {
        f.y = -6;
        f.x = Math.random() * W;
      }
      if (f.x < -20) f.x += W + 40;
      if (f.x > W + 20) f.x -= W + 40;
      g.globalAlpha = 0.9 - Math.min(0.4, Math.abs(v) * 0.09);
      g.strokeStyle = "#fff";
      g.lineWidth = f.r * 1.7;
      g.beginPath();
      g.moveTo(f.x, f.y);
      g.lineTo(f.x - vx * 0.035 + 0.1, f.y - vy * 0.02);
      g.stroke();
    }
  };
  const step = (t: number) => {
    raf = 0;
    const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
    last = t;
    if (!drag)
      for (let k = 0; k < 2; k++) {
        v += ((to - p) * 62 - v * 11.5) * (dt / 2);
        p += v * (dt / 2);
      }
    else v *= 0.9;
    place();
    snow(dt);
    run();
  };
  const run = () => {
    if (seen && !raf && !calm) raf = requestAnimationFrame(step);
  };
  const turn = (d: number) => {
    to += d;
    name();
    if (calm) {
      p = to;
      place();
    }
  };
  const fit = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth || 1;
    H = cv.clientHeight || 1;
    cv.width = W * r;
    cv.height = H * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    flakes = Array.from({ length: snowing ? Math.min(80, W / 14) : 0 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.8 + Math.random() * 2,
      s: Math.random() * 6,
    }));
    place();
  };
  const click = (e: MouseEvent) => {
    const t = e.target as Element,
      b = t.closest<HTMLElement>("[data-go]"),
      c = t.closest<HTMLElement>(".ld-card");
    if (b) return turn(+b.dataset.go!);
    if (!c) return;
    const d = Math.round(
      (() => {
        const o = p;
        p = to;
        const x = near(+c.dataset.i!);
        p = o;
        return x;
      })(),
    );
    if (moved || d) e.preventDefault();
    if (!moved && d) turn(d);
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    moved = false;
    drag = { x: e.clientX, p, lx: e.clientX, lt: e.timeStamp };
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6 && !moved) {
      moved = true;
      ring.classList.add("drag");
    }
    if (moved) {
      p = drag.p - dx / Math.min(W * 0.6, 620);
      v = Math.max(-5, Math.min(5, (-(e.clientX - drag.lx) / 620 / Math.max(8, e.timeStamp - drag.lt)) * 1000));
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      if (calm) place();
    }
  };
  const up = () => {
    if (!drag) return;
    const from = Math.round(drag.p),
      was = moved;
    drag = null;
    ring.classList.remove("drag");
    if (!was) return;
    const go = p - from + v * 0.12;
    to = from + (Math.abs(go) > 0.18 ? Math.sign(go) * Math.max(1, Math.round(Math.abs(go))) : 0);
    name();
    if (calm) {
      p = to;
      place();
    }
  };
  const stop = (e: Event) => e.preventDefault();
  root.addEventListener("click", click);
  ring.addEventListener("pointerdown", down);
  ring.addEventListener("dragstart", stop);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  const ro = new ResizeObserver(fit),
    io = new IntersectionObserver((e) => {
      seen = e[0].isIntersecting;
      last = performance.now();
      run();
    });
  ro.observe(cv);
  io.observe(ring);
  fit();
  return () => {
    cancelAnimationFrame(raf);
    seen = false;
    ro.disconnect();
    io.disconnect();
    root.removeEventListener("click", click);
    ring.removeEventListener("pointerdown", down);
    ring.removeEventListener("dragstart", stop);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}
