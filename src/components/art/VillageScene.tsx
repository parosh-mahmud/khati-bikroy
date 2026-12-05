/**
 * Original sepia village landscape — huts, date palms, river, boat, birds.
 * Used behind the hero, editorial banners and the footer.
 */
type Props = { className?: string; tone?: "warm" | "pale" };

function Palm({ x, h, s = 1 }: { x: number; h: number; s?: number }) {
  const top = 300 - h;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M0 300 C4 ${top + 60} -6 ${top + 30} 2 ${top}`} stroke="currentColor" strokeWidth={5 * s} fill="none" strokeLinecap="round" />
      {[-60, -25, 15, 50, 90, 130].map((a) => (
        <path
          key={a}
          d={`M2 ${top} q${28 * s} -12 ${46 * s} 10`}
          transform={`rotate(${a} 2 ${top})`}
          stroke="currentColor"
          strokeWidth={3 * s}
          fill="none"
          strokeLinecap="round"
        />
      ))}
      <circle cx="2" cy={top + 6} r={4 * s} fill="currentColor" />
    </g>
  );
}

function Hut({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-46 0 L0 -40 L46 0 Z" fill="currentColor" opacity="0.55" />
      <path d="M-40 0 h80 v34 h-80Z" fill="currentColor" opacity="0.28" />
      <rect x="-8" y="10" width="16" height="24" fill="currentColor" opacity="0.6" />
      <path d="M-46 0 L0 -40 L46 0" stroke="currentColor" strokeWidth="2" fill="none" />
    </g>
  );
}

export function VillageScene({ className, tone = "warm" }: Props) {
  const ink = tone === "warm" ? "#8A5A2B" : "#B79A72";
  return (
    <svg viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" style={{ color: ink }}>
      {/* sun */}
      <circle cx="930" cy="90" r="46" fill="#F2B01E" opacity="0.35" />
      {/* far fields */}
      <path d="M0 230 C200 200 380 215 600 205 C820 195 1000 215 1200 200 V320 H0Z" fill="currentColor" opacity="0.12" />
      {/* birds */}
      {[
        [700, 70],
        [740, 52],
        [770, 80],
        [300, 60],
        [330, 44],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} q8 -8 16 0 q8 -8 16 0`} stroke="currentColor" strokeWidth="2" fill="none" />
      ))}
      <Palm x={90} h={190} />
      <Palm x={150} h={150} s={0.8} />
      <Hut x={270} y={236} s={1.1} />
      <Palm x={420} h={120} s={0.7} />
      <Hut x={820} y={232} s={0.9} />
      <Palm x={1000} h={200} />
      <Palm x={1080} h={160} s={0.85} />
      <Palm x={1150} h={120} s={0.7} />
      {/* river */}
      <path d="M0 268 C240 256 420 276 640 266 C860 256 1020 274 1200 262 V320 H0Z" fill="currentColor" opacity="0.18" />
      <path d="M120 290 h60 M520 284 h90 M900 294 h70" stroke="currentColor" strokeWidth="2" opacity="0.35" />
      {/* boat */}
      <g transform="translate(590 268)">
        <path d="M-50 0 q50 22 100 0 q-50 6 -100 0Z" fill="currentColor" opacity="0.7" />
        <path d="M-10 -2 v-36" stroke="currentColor" strokeWidth="2" />
        <path d="M-10 -38 l26 26 h-26Z" fill="currentColor" opacity="0.4" />
      </g>
    </svg>
  );
}
