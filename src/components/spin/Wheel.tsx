import { PRIZES, WHEEL, type Landing } from "@/lib/spin/config";

const COLOURS = [
  ["#f3c46b", "#1d0b02"], ["#ffffff", "#7a1820"], ["#14573f", "#ffffff"], ["#fbe3d2", "#7a1820"],
  ["#d9272e", "#ffffff"], ["#ffffff", "#7a1820"], ["#0e3b2b", "#ffffff"], ["#f6d999", "#1d0b02"],
];
const label = (landing: Landing) => {
  if (landing === "again") return ["Spin", "again"];
  if (landing === "off") return ["20% off", "a laptop"];
  const p = PRIZES[landing];
  return p.data ? [p.big, "data"] : [p.big, p.small];
};
/** Rounded, so the server and the browser draw exactly the same numbers. */
const at = (deg: number, r: number) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r].map((n) => n.toFixed(1));

/** The prize wheel, with a mitten pointing at the winner. `angle` turns the disc. */
export function Wheel({ angle, ms }: { angle: number; ms: number }) {
  return (
    <svg aria-label="Prize wheel: 1 GB, 500 MB or 200 MB of data, 20% off a laptop, free delivery, or spin again" className="sp-wheel" role="img" viewBox="-184 -204 368 400">
      <defs>
        <radialGradient cx=".3" cy=".2" id="sp-shine" r="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#3a0509" stopOpacity=".2" />
        </radialGradient>
      </defs>
      <circle cy="9" fill="rgba(30,3,8,.4)" r="177" />
      <circle fill="#5e1118" r="175" />
      <circle fill="none" r="174" stroke="#b93a45" strokeWidth="3" />
      {Array.from({ length: 16 }, (_, i) => {
        const [x, y] = at(i * 22.5 + 11.25, 163);
        return <circle className={i % 2 ? "sp-b1" : "sp-b0"} cx={x} cy={y} key={i} r="4.8" />;
      })}
      <g style={{ transform: `rotate(${angle}deg)`, transition: ms ? `transform ${ms}ms cubic-bezier(.12,.72,.08,1)` : "none" }}>
        {WHEEL.map((landing, i) => {
          const [fill, ink] = COLOURS[i];
          const [big, small] = label(landing);
          const [x1, y1] = at(i * 45 - 22.5, 150);
          const [x2, y2] = at(i * 45 + 22.5, 150);
          return (
            <g key={i}>
              <path d={`M0 0L${x1} ${y1}A150 150 0 0 1 ${x2} ${y2}Z`} fill={fill} />
              <g fill={ink} textAnchor="middle" transform={`rotate(${i * 45})`}>
                <text fontSize="19" fontWeight="800" y="-112">{big}</text>
                <text fontSize="13.5" fontWeight="600" y="-92">{small}</text>
              </g>
            </g>
          );
        })}
        <circle fill="none" r="150" stroke="#5e1118" strokeWidth="3" />
      </g>
      <circle fill="url(#sp-shine)" r="150" />
      <circle fill="#5e1118" r="36" />
      <circle fill="#fff" r="30" />
      <text fill="#7a1820" fontSize="18" fontWeight="800" textAnchor="middle" y="7">Rev</text>
      <g transform="translate(0 -170)">
        <g className="sp-hand">
          <ellipse cx="17" cy="-4" fill="#14573f" rx="8" ry="13" transform="rotate(-24 17 -4)" />
          <path d="M-15 -16H15V6C15 18 8 28 0 35C-8 28 -15 18 -15 6Z" fill="#14573f" />
          <path d="M-9 -10V8C-9 14 -6 19 -3 22" fill="none" stroke="#2c7a5b" strokeLinecap="round" strokeWidth="5" />
          <rect fill="#fff" height="15" rx="7.5" width="38" x="-19" y="-29" />
        </g>
      </g>
    </svg>
  );
}

/** The landing page's snowman, waving when someone wins. */
export function WheelSnowman() {
  return (
    <svg aria-hidden className="sp-man" viewBox="0 0 220 330">
      <defs>
        <radialGradient cx=".35" cy=".3" id="sp-snow" r=".8">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".55" stopColor="#f7f0f1" />
          <stop offset="1" stopColor="#c4abb6" />
        </radialGradient>
      </defs>
      <ellipse cx="112" cy="318" fill="rgba(60,14,28,.3)" rx="88" ry="10" />
      <g className="sp-arm">
        <path d="M150 176Q184 156 192 124" fill="none" stroke="#5b3222" strokeLinecap="round" strokeWidth="8" />
        <path d="M178 122l24 8-4 12-24-8z" fill="#fff" />
        <path d="M182 122C174 98 184 78 198 82C212 86 214 108 206 130Z" fill="#14573f" />
        <ellipse cx="180" cy="108" fill="#14573f" rx="7" ry="12" transform="rotate(-30 180 108)" />
      </g>
      <path d="M66 180Q36 184 24 208" fill="none" stroke="#5b3222" strokeLinecap="round" strokeWidth="8" />
      <circle cx="20" cy="216" fill="#14573f" r="14" />
      <path d="M18 196l18 10-6 10-18-10z" fill="#fff" />
      <circle cx="110" cy="254" fill="url(#sp-snow)" r="66" />
      <circle cx="110" cy="172" fill="url(#sp-snow)" r="48" />
      <circle cx="110" cy="102" fill="url(#sp-snow)" r="37" />
      <path d="M76 132Q110 154 146 130L148 144Q112 168 74 146Z" fill="#f3c46b" />
      <path d="M122 146l22-4 6 54-22 3z" fill="#dca54a" />
      <path d="M127 182l22-3 1 7-22 3z" fill="#7a1820" />
      <g fill="#7a1820">
        <circle cx="104" cy="176" r="5" />
        <circle cx="104" cy="198" r="5" />
        <circle cx="104" cy="238" r="5.5" />
      </g>
      <circle cx="97" cy="96" fill="#1b1214" r="4.6" />
      <circle cx="120" cy="96" fill="#1b1214" r="4.6" />
      <path d="M106 104L72 110Q74 116 106 113Z" fill="#f08a2c" />
      <path d="M96 119Q110 130 126 117" fill="none" stroke="#1b1214" strokeLinecap="round" strokeWidth="3.5" />
      <circle cx="131" cy="110" fill="#f3a9a4" opacity=".7" r="6" />
      <path d="M76 76C78 36 112 20 140 34C160 44 166 66 166 82C156 70 148 68 144 76Z" fill="#d9272e" />
      <path d="M72 70Q110 54 148 72Q154 84 146 88Q110 74 76 86Q68 80 72 70Z" fill="#fff" />
      <circle cx="166" cy="86" fill="#fff" r="11" />
    </svg>
  );
}
