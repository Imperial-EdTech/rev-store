type Ctx = CanvasRenderingContext2D;
type Pt = number[];
type Stop = [number, string];
type Star = { x: number; y: number; vx: number; vy: number; r: number; a: number; c: string; w: number };
type Bit = { x: number; y: number; vx: number; vy: number; r: number; life: number };
type Flake = { x: number; y: number; r: number; v: number; a: number; w: number; o: number };
type Parts = {
  root: HTMLElement;
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  img: HTMLImageElement;
  rays: HTMLElement;
  night: boolean;
};
export type SnowScene = { play: () => void; night: (on: boolean) => void; stop: () => void };

/**
 * The hero: a snowman hops in and pulls the snow off a laptop in three goes, the screen wakes up, then it snows over
 * and starts again. Drawn on two canvases, one behind the laptop photo and one in front. Everything is a function of
 * one clock, in a fixed 860 by 620 space that is scaled to fit. Visitors can also rub the snow off themselves.
 * With reduced motion it shows one still picture of the finished scene. It stops while it is off screen.
 */
export function snowScene({ root, back, front, img, rays, night }: Parts): SnowScene {
  const DAY = {
    glow: "255,196,170,.34",
    far: ["#a9525a", "#8c343d"],
    tree: "#4b0d14",
    lit: "rgba(255,190,176,.13)",
    near: [
      [0, "#fdf6f4"],
      [1, "#f4f2f1"],
    ] as Stop[],
    ball: ["#ffffff", "#f7f0f1", "#cdb6c0"],
    heap: ["#ffffff", "#fbf5f4", "#f7f2f1"],
    lump: "186,150,164",
    shine: "255,255,255",
    edge: ["rgba(176,140,154,1)", "rgba(190,160,172,.9)", "rgba(200,175,185,0)"],
    lip: ["#ffffff", "rgba(246,240,240,0)"],
    shadow: "70,20,32",
    flake: "#ffffff",
    bit: "#ffffff",
    spill: 0.16,
  };
  const NIGHT = {
    glow: "214,120,120,.24",
    far: ["#451620", "#260b12"],
    tree: "#13060a",
    lit: "rgba(255,170,170,.07)",
    near: [
      [0, "#b9a9b8"],
      [0.34, "#85727f"],
      [1, "#0a0a0b"],
    ] as Stop[],
    ball: ["#f6eff5", "#cdbfcb", "#79657a"],
    heap: ["#e6dce5", "#c0b0bf", "#857280"],
    lump: "98,74,98",
    shine: "246,238,246",
    edge: ["rgba(92,70,92,1)", "rgba(92,70,92,.9)", "rgba(92,70,92,0)"],
    lip: ["rgba(150,130,146,.55)", "rgba(90,72,86,0)"],
    shadow: "8,2,8",
    flake: "#e9dfe8",
    bit: "#e6dce5",
    spill: 0.5,
  };
  let P = night ? NIGHT : DAY;
  const SW = 860,
    SH = 620,
    L = { x: 130, y: 140, w: 520, k: 520 / 900 };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const b = back.getContext("2d")!,
    f = front.getContext("2d")!;
  const cover = document.createElement("canvas"),
    shade = document.createElement("canvas");
  const c = cover.getContext("2d")!,
    d = shade.getContext("2d")!;
  let W = 0,
    H = 0,
    s = 1,
    ox = 0,
    oy = 0,
    dpr = 1,
    raf = 0,
    clock = -1,
    last = 0,
    stars: Star[] = [],
    fell: false | 1 | 2 = false,
    bits: Bit[] = [],
    flakes: Flake[] = [],
    pile = 0,
    seen = true,
    dead = false;
  // How finely the canvases are drawn. A device that can't keep up gets a softer picture, so the movement stays smooth.
  let sharp = 1.75,
    slow = 0,
    timed = 0;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const io = (v: number) => {
    v = clamp(v);
    return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  };
  const mix = (a: number, z: number, v: number) => a + (z - a) * v;
  const heap = new Path2D(
    "M58 548C70 500 96 480 100 430C96 372 116 330 122 284C120 226 146 190 190 182C214 142 268 128 312 140C350 104 420 104 452 144C500 158 510 214 508 250C552 262 572 296 580 326C634 334 668 366 676 404C712 420 720 466 726 492C742 516 752 532 764 548C640 600 180 602 58 548Z",
  );
  // Three pulls: where the mitten lands, then the curve it drags the snow along.
  const pulls = [
    [
      [176, 214],
      [330, 176],
      [520, 210],
    ],
    [
      [170, 340],
      [350, 316],
      [600, 372],
    ],
    [
      [196, 462],
      [380, 474],
      [668, 474],
    ],
  ];
  const HOP = 1.25,
    REACH = 0.45,
    DRAG = 0.72,
    STEP = REACH + DRAG,
    DONE = HOP + 0.3 + STEP * 3,
    OUT = DONE + 10.5,
    FALL = OUT + 0.75,
    LOOP = OUT + 1.9,
    STILL = DONE + 6;
  const bez = (p: Pt[], v: number) => [0, 1].map((i) => (1 - v) * (1 - v) * p[0][i] + 2 * (1 - v) * v * p[1][i] + v * v * p[2][i]);

  function ball(g: Ctx, x: number, y: number, r: number) {
    const q = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.1, x, y, r * 1.05);
    q.addColorStop(0, P.ball[0]);
    q.addColorStop(0.55, P.ball[1]);
    q.addColorStop(1, P.ball[2]);
    g.fillStyle = q;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  function pine(g: Ctx, x: number, y: number, h: number, col: string) {
    for (let i = 0; i < 3; i++) {
      const w = h * (0.2 + i * 0.1),
        top = y - h + i * h * 0.24,
        bot = top + h * 0.46;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x, top);
      g.quadraticCurveTo(x + w * 0.35, bot - h * 0.1, x + w, bot);
      g.quadraticCurveTo(x, bot + h * 0.07, x - w, bot);
      g.quadraticCurveTo(x - w * 0.35, bot - h * 0.1, x, top);
      g.fill();
      g.fillStyle = P.lit;
      g.beginPath();
      g.moveTo(x, top);
      g.quadraticCurveTo(x - w * 0.35, bot - h * 0.1, x - w, bot);
      g.quadraticCurveTo(x - w * 0.4, bot + h * 0.04, x - w * 0.15, bot + h * 0.03);
      g.closePath();
      g.fill();
    }
  }
  function hill(g: Ctx, pts: Pt[], stops: Stop[]) {
    const y0 = Math.min(...pts.map((p) => p[1])),
      q = g.createLinearGradient(0, y0, 0, H);
    stops.forEach(([a, k]) => q.addColorStop(a, k));
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const m = (pts[i - 1][0] + pts[i][0]) / 2;
      g.bezierCurveTo(m, pts[i - 1][1], m, pts[i][1], pts[i][0], pts[i][1]);
    }
    g.lineTo(W, H);
    g.fill();
  }
  const X = (x: number) => ox + x * s,
    Y = (y: number) => oy + y * s;

  function backdrop() {
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.clearRect(0, 0, W, H);
    const gl = b.createRadialGradient(X(330), Y(270), 0, X(330), Y(270), 520 * s);
    gl.addColorStop(0, `rgba(${P.glow})`);
    gl.addColorStop(1, "rgba(120,40,50,0)");
    b.fillStyle = gl;
    b.fillRect(0, 0, W, H);
    if (P === NIGHT) {
      b.fillStyle = "#fff";
      for (let i = 0; i < 70; i++) {
        b.globalAlpha = 0.15 + ((i * 37) % 50) / 100;
        b.beginPath();
        b.arc((i * 193.7) % W, (i * 71.3) % Math.max(60, Y(330)), 0.6 + (i % 3) * 0.4, 0, 7);
        b.fill();
      }
      b.globalAlpha = 1;
      // On phones and tablets the words are above the scene, so the moon goes to the clear top corner.
      const mx = W < 820 ? W - 52 : X(250),
        my = W < 820 ? 62 : Y(72),
        mr = 34 * Math.max(s, 0.6),
        hg = b.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4);
      hg.addColorStop(0, "rgba(255,226,196,.3)");
      hg.addColorStop(1, "rgba(255,226,196,0)");
      b.fillStyle = hg;
      b.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
      b.fillStyle = "#fbe6cf";
      b.beginPath();
      b.arc(mx, my, mr, 0, 7);
      b.fill();
      b.fillStyle = "rgba(214,170,140,.35)";
      [
        [-0.3, -0.2, 0.22],
        [0.3, 0.25, 0.28],
        [0.2, -0.45, 0.13],
      ].forEach(([dx, dy, k]) => {
        b.beginPath();
        b.arc(mx + dx * mr, my + dy * mr, k * mr, 0, 7);
        b.fill();
      });
    }
    hill(
      b,
      [
        [0, Y(520)],
        [X(-60), Y(500)],
        [X(240), Y(392)],
        [X(560), Y(430)],
        [X(800), Y(360)],
        [Math.max(W, X(990)), Y(400)],
      ],
      [
        [0, P.far[0]],
        [1, P.far[1]],
      ],
    );
    [
      [-40, 500, 96],
      [16, 482, 128],
      [560, 436, 110],
      [618, 428, 156],
      [690, 408, 120],
      [842, 400, 180],
    ].forEach(([x, y, h]) => pine(b, X(x), Y(y), h * s, P.tree));
    hill(
      b,
      [
        [0, Y(566)],
        [X(-200), Y(570)],
        [X(60), Y(474)],
        [X(430), Y(424)],
        [X(760), Y(456)],
        [Math.max(W, X(990)), Y(440)],
      ],
      P.near,
    );
    const sh = (x: number, y: number, rx: number, ry: number, a: number) => {
      b.save();
      b.translate(X(x), Y(y));
      b.scale(rx * s, ry * s);
      const q = b.createRadialGradient(0, 0, 0, 0, 0, 1);
      q.addColorStop(0, `rgba(${P.shadow},${a})`);
      q.addColorStop(0.6, `rgba(${P.shadow},${a * 0.45})`);
      q.addColorStop(1, `rgba(${P.shadow},0)`);
      b.fillStyle = q;
      b.fillRect(-1, -1, 2, 2);
      b.restore();
    };
    sh(400, 492, 330, 62, 0.5);
  }
  function fillCover() {
    for (const [g, dark] of [
      [c, 0],
      [d, 1],
    ] as [Ctx, number][]) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, cover.width, cover.height);
      g.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
      const q = g.createLinearGradient(0, 120, 0, 580);
      if (dark) {
        q.addColorStop(0, P.edge[0]);
        q.addColorStop(0.72, P.edge[1]);
        q.addColorStop(0.9, P.edge[2]);
        g.fillStyle = q;
        g.fill(heap);
        continue;
      }
      q.addColorStop(0, P.heap[0]);
      q.addColorStop(0.6, P.heap[1]);
      q.addColorStop(1, P.heap[2]);
      g.fillStyle = q;
      g.fill(heap);
      g.save();
      g.clip(heap);
      // Soft lumps: a shaded side low on the right of each, a lit side up on the left.
      [
        [214, 262, 92],
        [398, 210, 104],
        [300, 372, 110],
        [500, 330, 86],
        [620, 440, 92],
        [180, 470, 96],
        [440, 478, 112],
      ].forEach(([x, y, R]) => {
        const m = g.createRadialGradient(x - R * 0.25, y - R * 0.35, R * 0.45, x, y, R);
        m.addColorStop(0, "rgba(255,255,255,0)");
        m.addColorStop(0.72, `rgba(${P.lump},${P === NIGHT ? 0.34 : 0.15})`);
        m.addColorStop(1, `rgba(${P.lump},0)`);
        g.fillStyle = m;
        g.beginPath();
        g.arc(x, y, R, 0, 7);
        g.fill();
        const n = g.createRadialGradient(x - R * 0.3, y - R * 0.4, 0, x - R * 0.2, y - R * 0.25, R * 0.7);
        n.addColorStop(0, `rgba(${P.shine},${P === NIGHT ? 0.55 : 0.95})`);
        n.addColorStop(1, `rgba(${P.shine},0)`);
        g.fillStyle = n;
        g.beginPath();
        g.arc(x - R * 0.2, y - R * 0.25, R * 0.7, 0, 7);
        g.fill();
      });
      g.restore();
    }
    if (P === NIGHT)
      for (const g of [c, d]) {
        const q = g.createLinearGradient(0, 490, 0, 574);
        q.addColorStop(0, "rgba(0,0,0,0)");
        q.addColorStop(1, "#000");
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = q;
        g.fillRect(-50, 480, 900, 400);
        g.globalCompositeOperation = "source-over";
      }
  }
  function wipe(x: number, y: number, r: number) {
    for (const g of [c, d]) {
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000";
      g.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + x * 0.05,
          q = r * 0.3;
        g.moveTo(x, y);
        g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, r * (0.68 + 0.14 * Math.sin(i * 2.3 + x * 0.09)), 0, 7);
      }
      g.fill();
    }
  }
  function puff(x: number, y: number, n: number, vx: number, vy: number) {
    for (let i = 0; i < n && bits.length < 260; i++)
      bits.push({
        x: x + (Math.random() - 0.5) * 70,
        y: y + (Math.random() - 0.5) * 70,
        vx: vx * (0.4 + Math.random()) + (Math.random() - 0.5) * 120,
        vy: vy * Math.random() - 60 * Math.random(),
        r: 2 + Math.random() * Math.random() * 13,
        life: 1,
      });
  }

  function snowman(x: number, hop: number, lean: number, hand: Pt, other: Pt, blink: boolean) {
    const g = f,
      base = 552 - hop;
    g.save();
    g.translate(x, 552);
    g.scale(1, 0.16);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 100);
    q.addColorStop(0, `rgba(${P.shadow},.42)`);
    q.addColorStop(1, `rgba(${P.shadow},0)`);
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, 0, 100, 0, 7);
    g.fill();
    g.restore();
    const at = (h: number, dx: number) => [x + dx + lean * h * 0.32, base - h];
    const arm = (fromX: number, fromY: number, to: Pt, thumb: number) => {
      g.strokeStyle = "#5b3222";
      g.lineWidth = 9;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(fromX, fromY);
      g.quadraticCurveTo((fromX + to[0]) / 2, Math.max(fromY, to[1]) * 0.5 + Math.min(fromY, to[1]) * 0.5 + 26, to[0], to[1]);
      g.stroke();
      const an = Math.atan2(to[1] - fromY - 26, to[0] - fromX);
      g.save();
      g.translate(to[0], to[1]);
      g.rotate(an);
      g.fillStyle = "#14573f";
      g.beginPath();
      g.ellipse(14, 0, 25, 19, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(8, thumb * 17, 9, 12, -0.4 * thumb, 0, 7);
      g.fill();
      g.fillStyle = "#2c7a5b";
      g.beginPath();
      g.ellipse(18, -6, 13, 7, 0, 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.roundRect(-17, -17, 14, 34, 7);
      g.fill();
      g.restore();
    };
    const mid = at(170, 0),
      head = at(252, 0),
      low = at(70, 0);
    arm(mid[0] + 44, mid[1] - 14, other, 1);
    ball(g, low[0], low[1], 78);
    ball(g, mid[0], mid[1], 58);
    g.fillStyle = "#7a1820";
    [
      [-14, 4],
      [-15, 28],
      [-12, 78],
    ].forEach(([dx, dy]) => {
      g.beginPath();
      g.arc(mid[0] + dx, mid[1] + dy, 6, 0, 7);
      g.fill();
    });
    ball(g, head[0], head[1], 44);
    // Scarf
    g.strokeStyle = "#f3c46b";
    g.lineWidth = 20;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(head[0] - 34, head[1] + 36);
    g.quadraticCurveTo(head[0], head[1] + 56, head[0] + 36, head[1] + 34);
    g.stroke();
    g.fillStyle = "#dca54a";
    g.beginPath();
    g.moveTo(head[0] + 14, head[1] + 42);
    g.lineTo(head[0] + 40, head[1] + 36);
    g.quadraticCurveTo(head[0] + 50 - lean * 20, head[1] + 76, head[0] + 42 - lean * 40, head[1] + 108);
    g.lineTo(head[0] + 14 - lean * 40, head[1] + 104);
    g.closePath();
    g.fill();
    g.strokeStyle = "#7a1820";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(head[0] + 17 - lean * 32, head[1] + 88);
    g.lineTo(head[0] + 45 - lean * 32, head[1] + 91);
    g.stroke();
    // Face, looking at the laptop
    g.fillStyle = "#1b1214";
    [
      [-25, -4],
      [4, -6],
    ].forEach(([dx, dy]) => {
      g.beginPath();
      g.ellipse(head[0] + dx, head[1] + dy, 5, blink ? 1 : 6.5, 0, 0, 7);
      g.fill();
    });
    g.fillStyle = "rgba(232,96,96,.3)";
    [
      [-31, 12],
      [14, 12],
    ].forEach(([dx, dy]) => {
      g.beginPath();
      g.ellipse(head[0] + dx, head[1] + dy, 8, 5, 0, 0, 7);
      g.fill();
    });
    g.strokeStyle = "#1b1214";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(head[0] - 9, head[1] + 11, 13, 0.35, 2.7);
    g.stroke();
    g.fillStyle = "#f08a2c";
    g.beginPath();
    g.moveTo(head[0] - 8, head[1] - 1);
    g.quadraticCurveTo(head[0] - 30, head[1], head[0] - 52, head[1] + 9);
    g.quadraticCurveTo(head[0] - 28, head[1] + 13, head[0] - 9, head[1] + 11);
    g.closePath();
    g.fill();
    // Cap
    const hx = head[0],
      hy = head[1];
    g.save();
    g.translate(hx, hy);
    g.rotate(0.1);
    const r = g.createLinearGradient(-30, -80, 40, -20);
    r.addColorStop(0, "#ee3239");
    r.addColorStop(1, "#b8141c");
    g.fillStyle = r;
    g.beginPath();
    g.moveTo(-40, -24);
    g.bezierCurveTo(-34, -70, -4, -92, 26, -84);
    g.bezierCurveTo(54, -78, 66, -56, 66, -34);
    g.bezierCurveTo(56, -52, 46, -54, 38, -50);
    g.quadraticCurveTo(42, -36, 42, -24);
    g.closePath();
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(-47, -35, 93, 19, 9.5);
    g.fill();
    ball(g, 66, -30, 12);
    g.restore();
    arm(mid[0] - 46, mid[1] - 12, hand, -1);
  }

  function erased(t: number) {
    // replays every wipe up to now, so a resize mid-way stays right
    pulls.forEach((p, i) => {
      const v = clamp((t - (HOP + 0.3 + STEP * i + REACH)) / DRAG);
      if (v > 0)
        for (let q = 0; q <= v; q += 0.04) {
          const e = bez(p, io(q));
          wipe(e[0], e[1], 84);
        }
    });
  }
  function keepUp(ms: number) {
    if (ms > 250) return; // Coming back to the tab, not a slow frame.
    timed++;
    if (ms > 24) slow++;
    if (timed < 24) return;
    if (slow > 12 && dpr > 0.75) {
      sharp = Math.max(0.75, dpr * 0.7);
      size();
    }
    timed = slow = 0;
  }
  function frame(now: number) {
    raf = 0;
    if (dead) return;
    keepUp(now - last);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (calm.matches) return paint(STILL, 0);
    clock += dt;
    if (clock >= LOOP) play();
    paint(clock, dt);
    if (seen) raf = requestAnimationFrame(frame);
  }
  function star(g: Ctx, x: number, y: number, r: number, a: number, turn: number) {
    if (r <= 0 || a <= 0) return;
    g.save();
    g.translate(x, y);
    g.rotate(turn || 0);
    g.globalAlpha = Math.min(1, a);
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.moveTo(0, 0);
      g.quadraticCurveTo(r * 0.12, r * 0.12, r * 0.2, r * 0.2);
      g.quadraticCurveTo(r * 0.1, r * 0.3, 0, r);
      g.quadraticCurveTo(-r * 0.1, r * 0.3, -r * 0.2, r * 0.2);
      g.quadraticCurveTo(-r * 0.12, r * 0.12, 0, 0);
    }
    g.fill();
    g.restore();
  }
  function paint(t: number, dt: number) {
    const g = f;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.save();
    g.translate(ox, oy);
    g.scale(s, s);
    // The screen is asleep until the last pull, then wakes.
    const wake = clamp((t - DONE - 0.1) / 0.5) * (1 - clamp((t - OUT) / 0.5));
    if (wake < 1) {
      const q = [
        [75, 112],
        [502, 65],
        [567, 335],
        [133, 412],
      ];
      g.fillStyle = `rgba(6,8,20,${0.82 * (1 - wake)})`;
      g.beginPath();
      q.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](L.x + x * L.k, L.y + y * L.k));
      g.fill();
    }

    const u0 = t - DONE - 0.25,
      lit = clamp(u0 / 0.5) * (1 - clamp((t - OUT) / 0.5));
    const pop = u0 > 0 && u0 < 1.6 ? 1 + 0.11 * Math.exp(-3.4 * u0) * Math.sin(u0 * 9) : 1;
    img.style.transform = `scale(${pop.toFixed(4)})`;
    if (rays) {
      rays.style.opacity = (lit * (0.55 + 0.45 * Math.exp(-u0 * 1.1))).toFixed(3);
      rays.style.transform = `translate(-50%, -50%) scale(${(0.45 + 0.55 * (1 - Math.pow(1 - clamp(u0 / 0.9), 3))).toFixed(3)}) rotate(${(t * 7).toFixed(2)}deg)`;
    }
    if (lit > 0) {
      // the screen lights the snow in front of it
      g.save();
      g.translate(330, 520);
      g.scale(1, 0.24);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, 300);
      q.addColorStop(0, `rgba(84,146,255,${P.spill * lit})`);
      q.addColorStop(1, "rgba(84,146,255,0)");
      g.fillStyle = q;
      g.beginPath();
      g.arc(0, 0, 300, 0, 7);
      g.fill();
      g.restore();
    }
    const sheen = (u0 - 1.1) / 0.8;
    if (sheen > 0 && sheen < 1) {
      g.save();
      g.beginPath();
      [
        [75, 112],
        [502, 65],
        [567, 335],
        [133, 412],
      ].forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](L.x + x * L.k, L.y + y * L.k));
      g.clip();
      const c0 = mix(80, 560, io(sheen)),
        q = g.createLinearGradient(c0 - 60, 160, c0 + 60, 200);
      q.addColorStop(0, "rgba(255,255,255,0)");
      q.addColorStop(0.5, "rgba(255,255,255,.5)");
      q.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = q;
      g.fillRect(100, 100, 500, 340);
      g.restore();
    }
    let x = 742,
      hop = 0,
      lean = 0,
      hand = [650, 420],
      other = [838, 400],
      clump: Pt | null = null;
    if (t < HOP) {
      const v = t / HOP;
      x = mix(1010, 742, 1 - Math.pow(1 - v, 2));
      hop = Math.abs(Math.sin(v * Math.PI * 3)) * 34 * (1 - v * 0.5);
      lean = -0.25 * (1 - v);
      hand = [x - 104, 392 - hop];
      other = [x + 100, 372 - hop];
    } else if (t < DONE) {
      const u = t - HOP - 0.3,
        i = u > 0 ? Math.min(2, Math.floor(u / STEP)) : 0,
        v = u - i * STEP;
      const rest = i ? pulls[i - 1][2] : [638, 392],
        bx = (h: number) => Math.max(456, Math.min(742, h + 290));
      if (u < 0) hand = [638, 392];
      else if (v < REACH) {
        const e = io(v / REACH),
          p = pulls[i][0];
        hand = [mix(rest[0], p[0], e), mix(rest[1], p[1], e) - Math.sin(e * Math.PI) * 46];
        const from = i ? bx(rest[0]) : 742;
        x = mix(from, bx(p[0]), e);
        lean = -0.34 * e;
      } else {
        const e = io((v - REACH) / DRAG),
          p = bez(pulls[i], e);
        hand = p;
        x = mix(bx(pulls[i][0][0]), bx(pulls[i][2][0]), e);
        lean = mix(-0.34, 0.16, e);
        clump = [p[0] + 36, p[1] + 16, 16 + 34 * Math.min(1, e * 1.6)];
        wipe(p[0], p[1], 84);
        if (dt) puff(p[0] + 20, p[1], 5, 260, 60);
        pile = Math.max(pile, (i + e) / 3);
      }
      other = [x + 96, 372 + lean * 60];
    } else {
      const u = t - DONE,
        back = io(u / 0.5);
      x = mix(742, 736, back);
      pile = 1;
      hand = [mix(668, 640, back), mix(474, 420, back)];
      const w = (u > 0.5 && u < 3.2) || (t > OUT - 1.6 && t < OUT) ? Math.sin((u - 0.5) * 9) : Math.sin(t * 1.4) * 0.25;
      other = [x + 84 + w * 14, mix(400, 262, back) + Math.abs(w) * 6];
      hop = u < 0.7 && u > 0.15 ? Math.sin(((u - 0.15) / 0.55) * Math.PI) * 22 : 0;
      lean = Math.sin(t * 1.4) * 0.02;
      if (t > OUT) {
        const v = clamp((t - OUT) / 1.1);
        x = mix(736, 1040, v * v * 0.4 + v * 0.6);
        hop = Math.abs(Math.sin(v * Math.PI * 3)) * 32;
        lean = 0.2 * v;
        hand = [x - 100, 400 - hop];
        pile = 1 - clamp(v * 2);
      }
    }
    // What is left on the laptop slides off once the last pull is over.
    const slip = clamp((t - DONE) / 0.55);
    const drop = t > FALL ? clamp((t - FALL) / 0.5) : 0;
    if (drop > 0) {
      if (!fell) {
        fell = 1;
        fillCover();
      }
      const y = -(1 - drop * drop) * (SH + oy / s);
      g.drawImage(shade, -1, 6 + y, cover.width / dpr / s, cover.height / dpr / s);
      g.drawImage(cover, 0, y, cover.width / dpr / s, cover.height / dpr / s);
      if (drop === 1 && fell !== 2 && dt) {
        fell = 2;
        for (let i = 0; i < 9; i++) puff(90 + i * 80, 520, 7, 0, -260);
      }
    }
    if (slip < 1) {
      g.globalAlpha = 1 - slip * slip;
      const y = slip * slip * 90;
      g.drawImage(shade, -1, 6 + y, cover.width / dpr / s, cover.height / dpr / s);
      g.drawImage(cover, 0, y, cover.width / dpr / s, cover.height / dpr / s);
      g.globalAlpha = 1;
    }
    // A little snow stays on the ground in front, so the laptop sits in it.
    const lip = (cx: number, cy: number, rx: number, ry: number) => {
      const q = g.createLinearGradient(0, cy - ry, 0, cy + ry);
      q.addColorStop(0, P.lip[0]);
      q.addColorStop(1, P.lip[1]);
      g.fillStyle = q;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, 7);
      g.fill();
    };
    lip(346, 534, 84, 12);
    snowman(x, hop, lean, hand, other, t % 3.7 > 3.55);
    if (clump) {
      ball(g, clump[0], clump[1], clump[2]);
      ball(g, clump[0] - 20, clump[1] + clump[2] * 0.6, clump[2] * 0.6);
      ball(g, clump[0] + 26, clump[1] + clump[2] * 0.5, clump[2] * 0.5);
    }
    if (pile > 0)
      [
        [704, 566, 40],
        [648, 572, 27],
        [600, 578, 17],
        [756, 574, 30],
      ].forEach(([px, py, r]) => {
        const k = clamp(pile * 1.2);
        ball(g, px, py + r * (1 - k), r * k + 0.1);
      });
    lip(690, 594, 190, 20);
    // Reveal: gold and white sparks fly off the laptop, then a few keep twinkling round it.
    if (u0 > 0.05 && !stars.length && t < OUT && dt)
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2 + Math.random() * 0.3,
          v = 330 + Math.random() * 420;
        stars.push({
          x: 380,
          y: 330,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * 0.8,
          r: 7 + Math.random() * 15,
          a: 1.25,
          c: i % 3 ? "#ffd98a" : "#ffffff",
          w: Math.random() * 3,
        });
      }
    stars.forEach((q) => {
      const k = Math.exp(-3 * dt);
      q.vx *= k;
      q.vy = q.vy * k + 40 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.a -= dt * 0.85;
      q.w += dt;
      g.fillStyle = q.c;
      star(g, q.x, q.y, q.r * Math.min(1, q.a + 0.3), q.a, q.w);
    });
    if (lit > 0)
      [
        [150, 178, 17],
        [440, 150, 21],
        [122, 330, 13],
        [520, 330, 15],
        [262, 126, 12],
        [655, 392, 14],
        [212, 512, 12],
      ].forEach(([sx, sy, r], i) => {
        const k = Math.max(0, Math.sin(t * 1.9 + i * 1.7));
        g.fillStyle = P === DAY && i > 4 ? "#e0a83f" : i % 2 ? "#ffffff" : "#ffd98a";
        star(g, sx, sy, r * k, k * lit * 0.95, t * 0.2);
      });
    bits = bits.filter((q) => (q.life -= dt * 1.1) > 0 && q.y < 600);
    g.fillStyle = P.bit;
    bits.forEach((q) => {
      q.vy += 900 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      g.globalAlpha = Math.min(1, q.life * 2);
      g.beginPath();
      g.arc(q.x, q.y, q.r, 0, 7);
      g.fill();
    });
    g.globalAlpha = 1;
    g.restore();
    flakes.forEach((q) => {
      q.y += q.v * dt;
      q.a += dt * q.w;
      if (q.y > H + 10) {
        q.y = -10;
        q.x = Math.random() * W;
      }
      g.globalAlpha = (W < 820 ? q.y < H * 0.46 : q.x < W * 0.38 && q.y < H * 0.8) ? q.o * 0.32 : q.o;
      g.beginPath();
      g.arc(q.x + Math.sin(q.a) * q.r * 5, q.y, q.r, 0, 7);
      g.fillStyle = P.flake;
      g.fill();
    });
    g.globalAlpha = 1;
  }
  function size() {
    W = root.clientWidth;
    H = root.clientHeight;
    if (W < 100 || !H) return;
    const phone = W < 820;
    dpr = Math.min(sharp, phone ? 1.5 : 1.75, devicePixelRatio || 1);
    s = phone ? Math.min(W / 806, 0.82) : Math.min(H / SH, (W * 0.57) / SW);
    ox = phone ? W / 2 - 462 * s : W - SW * s - Math.max(0, (W - 1440) / 2) - W * 0.025;
    oy = H - SH * s - (phone ? 52 : 0);
    [back, front].forEach((q) => {
      q.width = W * dpr;
      q.height = H * dpr;
    });
    [cover, shade].forEach((q) => {
      q.width = SW * s * dpr;
      q.height = SH * s * dpr;
    });
    img.style.left = X(L.x) + "px";
    img.style.top = Y(L.y) + "px";
    img.style.width = L.w * s + "px";
    if (rays) {
      rays.style.left = X(380) + "px";
      rays.style.top = Y(320) + "px";
      rays.style.width = rays.style.height = 1000 * s + "px";
    }
    const n = Math.round(Math.min(230, (W * H) / (phone ? 5200 : 4200)));
    if (flakes.length !== n)
      flakes = Array.from({ length: n }, (_, i) => {
        const z = i / n;
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.9 + z * z * 3.4,
          v: 26 + z * 78,
          a: Math.random() * 7,
          w: 0.4 + Math.random(),
          o: 0.45 + z * 0.5,
        };
      });
    redraw();
  }
  function redraw() {
    backdrop();
    fillCover();
    if (clock > 0 && clock < FALL) erased(clock);
    if (!raf) paint(calm.matches ? STILL : Math.max(0, clock), 0);
  }
  const go = () => {
    if (!raf && !dead) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  function play() {
    bits = [];
    stars = [];
    pile = 0;
    fell = false;
    fillCover();
    clock = 0;
    go();
  }
  // Anyone can clear the snow themselves: move the mouse or a finger over it.
  function rub(e: PointerEvent) {
    if (calm.matches || clock < 0 || clock > DONE) return;
    const r = root.getBoundingClientRect(),
      k = r.width / W || 1,
      x = ((e.clientX - r.left) / k - ox) / s,
      y = ((e.clientY - r.top) / k - oy) / s;
    if (x > 90 && x < 710 && y > 110 && y < 580) {
      wipe(x, y, 40);
      puff(x, y, 2, 40, -40);
    }
  }
  front.addEventListener("pointermove", rub);
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const see = new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    if (seen) go();
  });
  see.observe(root);
  const flip = () => {
    size();
    go();
  };
  calm.addEventListener("change", flip);
  size();
  const start = () => {
    if (!dead) {
      size();
      play();
    }
  };
  if (img.complete) start();
  else {
    img.addEventListener("load", start, { once: true });
    img.addEventListener("error", start, { once: true });
  }
  return {
    play,
    night: (v) => {
      P = v ? NIGHT : DAY;
      redraw();
    },
    stop() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      see.disconnect();
      front.removeEventListener("pointermove", rub);
      calm.removeEventListener("change", flip);
    },
  };
}
