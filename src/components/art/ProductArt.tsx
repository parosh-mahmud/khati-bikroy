/**
 * Original flat illustrations used as product / category imagery until real
 * photos are uploaded. Pure SVG, no ids, so many can live on one page.
 */
export const ART_KEYS = [
  "fish", "duck", "chicken", "milk", "egg", "bottle", "jar", "block", "mango", "packet", "sack", "cloth", "pot",
] as const;

export type ArtKey = (typeof ART_KEYS)[number];

/** Natural colour per illustration, for places without a product colour (categories). */
const ART_COLORS: Partial<Record<string, string>> = {
  fish: "#4F8FA8",
  duck: "#F2EBD9",
  chicken: "#B5532C",
  milk: "#8FA3AD",
  egg: "#D9A679",
  bottle: "#B8860B",
  block: "#A8692F",
  mango: "#E2A21B",
};

type Props = {
  art: string;
  color?: string;
  label?: string;
  className?: string;
  /** draw the soft leaf + backdrop behind the item */
  backdrop?: boolean;
};

const LEAF = "#5E8C3A";
const LEAF_DARK = "#3F6B27";

function Leaves() {
  return (
    <g opacity="0.9">
      <path d="M30 190 C60 120 110 100 150 96 C120 120 80 160 30 190Z" fill={LEAF} />
      <path d="M30 190 C80 150 120 120 150 96" stroke={LEAF_DARK} strokeWidth="2" fill="none" />
      <path d="M210 196 C190 140 150 112 112 104 C140 128 170 160 210 196Z" fill={LEAF_DARK} />
      <path d="M206 192 C180 150 146 122 116 106" stroke="#2E5219" strokeWidth="2" fill="none" />
    </g>
  );
}

function Label({ x, y, w, h, text }: { x: number; y: number; w: number; h: number; text?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#F5F8EC" />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx="4" fill="none" stroke="#2D6A3E" strokeWidth="1.5" strokeDasharray="3 3" />
      <text
        x={x + w / 2}
        y={y + h / 2 + 6}
        textAnchor="middle"
        fontSize="17"
        fill="#2D6A3E"
        style={{ fontFamily: "var(--font-galada), serif" }}
      >
        {text ?? "খাঁটি"}
      </text>
    </g>
  );
}

function Jar({ color, label }: { color: string; label?: string }) {
  return (
    <g>
      <rect x="72" y="74" width="96" height="124" rx="20" fill={color} />
      <rect x="72" y="74" width="96" height="124" rx="20" fill="#fff" opacity="0.12" />
      <rect x="82" y="84" width="10" height="100" rx="5" fill="#fff" opacity="0.35" />
      <rect x="78" y="54" width="84" height="26" rx="7" fill="#D9A93A" />
      <rect x="78" y="70" width="84" height="6" fill="#B8862A" />
      <Label x={86} y={118} w={68} h={44} text={label} />
    </g>
  );
}

function Bottle({ color, label }: { color: string; label?: string }) {
  return (
    <g>
      <path d="M104 40 h32 v22 c0 10 26 18 26 44 v84 c0 8 -6 14 -14 14 h-56 c-8 0 -14 -6 -14 -14 v-84 c0 -26 26 -34 26 -44Z" fill={color} />
      <path d="M104 40 h32 v22 c0 10 26 18 26 44 v84 c0 8 -6 14 -14 14 h-56 c-8 0 -14 -6 -14 -14 v-84 c0 -26 26 -34 26 -44Z" fill="#fff" opacity="0.12" />
      <rect x="88" y="108" width="8" height="80" rx="4" fill="#fff" opacity="0.35" />
      <rect x="100" y="26" width="40" height="18" rx="5" fill="#C4532E" />
      <Label x={86} y={128} w={68} h={44} text={label} />
    </g>
  );
}

function Block({ color }: { color: string }) {
  const dots = [
    [92, 150], [112, 162], [134, 148], [150, 166], [104, 176], [128, 178], [146, 182], [96, 132], [140, 132],
  ];
  return (
    <g>
      <path d="M58 150 L120 128 L184 150 L184 186 L120 208 L58 186Z" fill={color} />
      <path d="M58 150 L120 128 L184 150 L120 172Z" fill="#fff" opacity="0.18" />
      <path d="M120 172 L120 208 L184 186 L184 150Z" fill="#000" opacity="0.12" />
      <path d="M78 104 L130 86 L180 104 L180 132 L130 150 L78 132Z" fill={color} />
      <path d="M78 104 L130 86 L180 104 L130 122Z" fill="#fff" opacity="0.22" />
      <path d="M130 122 L130 150 L180 132 L180 104Z" fill="#000" opacity="0.12" />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y - 40} r="2.4" fill="#000" opacity="0.15" />
      ))}
    </g>
  );
}

function Mango({ color }: { color: string }) {
  return (
    <g>
      <ellipse cx="92" cy="156" rx="40" ry="32" transform="rotate(-25 92 156)" fill={color} />
      <ellipse cx="150" cy="160" rx="42" ry="33" transform="rotate(20 150 160)" fill={color} />
      <ellipse cx="150" cy="160" rx="42" ry="33" transform="rotate(20 150 160)" fill="#C4532E" opacity="0.18" />
      <ellipse cx="122" cy="110" rx="44" ry="34" transform="rotate(-10 122 110)" fill={color} />
      <ellipse cx="108" cy="98" rx="14" ry="8" transform="rotate(-20 108 98)" fill="#fff" opacity="0.35" />
      <path d="M150 80 q4 -14 14 -18" stroke="#5B3A1A" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M162 64 C180 48 206 50 214 58 C196 70 176 72 162 64Z" fill={LEAF} />
    </g>
  );
}

function Packet({ color, label }: { color: string; label?: string }) {
  return (
    <g>
      <path d="M74 52 h92 l8 146 c0 6 -4 10 -10 10 h-88 c-6 0 -10 -4 -10 -10Z" fill="#E9DCC0" />
      <rect x="74" y="52" width="92" height="12" fill="#CBB993" />
      <circle cx="120" cy="120" r="32" fill={color} />
      <circle cx="112" cy="112" r="8" fill="#fff" opacity="0.3" />
      <rect x="84" y="160" width="72" height="34" rx="5" fill="#2D6A3E" />
      <text x="120" y="183" textAnchor="middle" fontSize="16" fill="#F5F8EC" style={{ fontFamily: "var(--font-galada), serif" }}>
        {label ?? "খাঁটি"}
      </text>
    </g>
  );
}

function Sack({ color }: { color: string }) {
  return (
    <g>
      <path d="M86 70 C70 110 58 150 64 190 C66 204 80 210 120 210 C160 210 174 204 176 190 C182 150 170 110 154 70Z" fill="#C9AE7C" />
      <path d="M86 70 C70 110 58 150 64 190 C66 204 80 210 120 210 C160 210 174 204 176 190 C182 150 170 110 154 70Z" fill="none" stroke="#9C8255" strokeWidth="2" strokeDasharray="2 5" />
      <path d="M80 60 q40 -26 80 0 q-40 20 -80 0Z" fill={color} />
      <path d="M86 74 q34 10 68 0" stroke="#7A5C30" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="92" y="130" width="56" height="40" rx="4" fill="#F5F8EC" opacity="0.9" />
      <text x="120" y="156" textAnchor="middle" fontSize="15" fill="#2D6A3E" style={{ fontFamily: "var(--font-galada), serif" }}>
        দেশি
      </text>
    </g>
  );
}

function Cloth({ color }: { color: string }) {
  const layers = [
    { y: 170, c: "#E9DCC0" },
    { y: 140, c: color },
    { y: 110, c: "#E8B523" },
    { y: 80, c: color },
  ];
  return (
    <g>
      {layers.map((l, i) => (
        <g key={i}>
          <rect x="54" y={l.y} width="132" height="30" rx="8" fill={l.c} />
          <path d={`M64 ${l.y + 15} h112`} stroke="#F5F8EC" strokeWidth="2" strokeDasharray="5 4" opacity="0.8" />
        </g>
      ))}
      <path d="M100 92 l8 -6 l8 6 l-8 6Z M124 92 l8 -6 l8 6 l-8 6Z" fill="#F5F8EC" />
    </g>
  );
}

function Pot({ color }: { color: string }) {
  return (
    <g>
      <ellipse cx="160" cy="168" rx="34" ry="32" fill={color} />
      <rect x="140" y="128" width="40" height="10" rx="4" fill="#7A3A1C" />
      <ellipse cx="96" cy="150" rx="50" ry="48" fill={color} />
      <ellipse cx="96" cy="150" rx="50" ry="48" fill="#fff" opacity="0.08" />
      <rect x="66" y="96" width="60" height="14" rx="5" fill="#7A3A1C" />
      <path d="M56 150 q40 14 80 0" stroke="#F5F8EC" strokeWidth="3" fill="none" opacity="0.7" />
      <path d="M58 162 q38 12 76 0" stroke="#F5F8EC" strokeWidth="2" strokeDasharray="4 4" fill="none" opacity="0.6" />
      <ellipse cx="80" cy="130" rx="10" ry="16" fill="#fff" opacity="0.2" />
    </g>
  );
}

function Fish({ color }: { color: string }) {
  const body = "M36 132 C62 84 128 76 172 126 C128 178 62 176 36 132Z";
  return (
    <g>
      <path d="M160 126 C184 108 200 88 214 84 C206 112 206 142 216 170 C198 164 182 146 160 126Z" fill={color} />
      <path d="M160 126 C184 108 200 88 214 84 C206 112 206 142 216 170 C198 164 182 146 160 126Z" fill="#000" opacity="0.18" />
      <path d="M84 94 C98 66 128 64 146 74 C140 86 138 94 140 100Z" fill={color} />
      <path d="M84 94 C98 66 128 64 146 74 C140 86 138 94 140 100Z" fill="#000" opacity="0.18" />
      <path d="M96 166 C102 186 118 192 130 190 C126 180 126 170 130 162Z" fill={color} />
      <path d={body} fill={color} />
      <path d="M36 132 C66 146 128 150 172 126 C128 178 62 176 36 132Z" fill="#fff" opacity="0.45" />
      <path d="M78 98 C90 118 90 146 78 164" stroke="#000" strokeWidth="3" fill="none" opacity="0.25" strokeLinecap="round" />
      {[104, 122, 140].flatMap((x) =>
        [112, 128, 144].map((y) => (
          <path key={`${x}-${y}`} d={`M${x} ${y - 6} q8 6 0 12`} stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.6" strokeLinecap="round" />
        )),
      )}
      <circle cx="60" cy="122" r="8" fill="#fff" />
      <circle cx="58" cy="122" r="4" fill="#1D2B1C" />
      <path d="M38 136 q8 5 16 3" stroke="#1D2B1C" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

function Duck({ color }: { color: string }) {
  return (
    <g>
      <path d="M104 188 v18 h-12 M136 188 v18 h-12" stroke="#E08A1E" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M66 74 C66 48 104 44 108 74 C110 96 98 104 112 116 C138 128 170 122 206 104 C208 150 184 194 122 194 C78 194 58 164 68 128 C74 108 68 96 66 74Z" fill={color} />
      <path d="M66 82 C64 46 106 42 108 74 C108 84 106 92 104 98 C92 104 78 102 70 96Z" fill="#2D6A3E" />
      <path d="M70 97 C80 103 94 104 104 99 L104 106 C94 111 80 110 71 104Z" fill="#F5F8EC" />
      <path d="M68 70 C54 68 42 74 36 82 C48 90 60 88 69 84Z" fill="#E8A01E" />
      <path d="M38 82 C50 82 60 80 68 78" stroke="#A86A0C" strokeWidth="2" fill="none" />
      <circle cx="82" cy="70" r="5" fill="#fff" />
      <circle cx="81" cy="70" r="2.6" fill="#1D2B1C" />
      <path d="M106 138 C132 128 162 136 186 130 C178 164 144 178 118 166 C106 160 100 148 106 138Z" fill="#8A6B4A" />
      <path d="M118 150 q22 8 48 -2 M124 160 q16 5 32 -2" stroke="#F5F8EC" strokeWidth="2.5" fill="none" opacity="0.6" strokeLinecap="round" />
    </g>
  );
}

function Chicken({ color }: { color: string }) {
  return (
    <g>
      <path d="M108 184 v22 h-12 M134 184 v22 h-12" stroke="#E08A1E" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M160 128 C168 96 188 78 210 80 C204 92 212 98 206 108 C214 114 206 126 200 132 C196 150 182 160 164 158Z" fill="#3B4A2E" />
      <path d="M72 82 C76 58 106 56 110 82 C114 108 142 118 172 118 C182 160 156 192 118 192 C78 192 60 160 66 124 C68 108 70 96 72 82Z" fill={color} />
      <path d="M72 66 C66 52 78 48 82 56 C84 42 98 42 98 54 C106 48 114 58 106 68 C96 60 84 60 72 66Z" fill="#C8322B" />
      <path d="M72 78 L52 86 L72 92Z" fill="#E8A01E" />
      <path d="M70 92 C62 98 64 110 72 110 C78 108 78 98 74 92Z" fill="#C8322B" />
      <circle cx="86" cy="78" r="5" fill="#fff" />
      <circle cx="85" cy="78" r="2.6" fill="#1D2B1C" />
      <path d="M100 136 C122 126 146 134 160 134 C154 164 126 174 108 162 C98 154 96 144 100 136Z" fill="#000" opacity="0.2" />
      <path d="M110 146 q18 8 38 0 M116 156 q12 5 24 0" stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.5" strokeLinecap="round" />
    </g>
  );
}

function Milk({ color }: { color: string }) {
  return (
    <g>
      <path d="M62 92 C40 96 40 150 62 156" stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M78 58 h56 v16 c0 10 18 16 18 36 v84 c0 8 -6 14 -14 14 h-64 c-8 0 -14 -6 -14 -14 v-84 c0 -20 18 -26 18 -36Z" fill={color} />
      <path d="M78 58 h56 v16 c0 10 18 16 18 36 v84 c0 8 -6 14 -14 14 h-64 c-8 0 -14 -6 -14 -14 v-84 c0 -20 18 -26 18 -36Z" fill="#fff" opacity="0.25" />
      <rect x="72" y="44" width="68" height="16" rx="6" fill={color} />
      <rect x="94" y="34" width="24" height="12" rx="5" fill={color} />
      <path d="M60 116 h92 M60 188 h92" stroke="#000" strokeWidth="3" opacity="0.15" />
      <rect x="70" y="92" width="8" height="100" rx="4" fill="#fff" opacity="0.5" />
      <Label x={76} y={128} w={62} h={44} text="দুধ" />
      <path d="M160 150 h44 l-6 52 c-1 5 -4 8 -9 8 h-14 c-5 0 -8 -3 -9 -8Z" fill="#DCECF2" />
      <path d="M162 164 h40 l-5 38 c-1 4 -3 5 -8 5 h-14 c-5 0 -7 -1 -8 -5Z" fill="#fff" />
    </g>
  );
}

function Egg({ color }: { color: string }) {
  const eggs = [
    [84, 142, -14],
    [156, 142, 14],
    [120, 126, 0],
  ];
  return (
    <g>
      {eggs.map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 -48 C22 -48 34 -12 34 8 C34 30 18 42 0 42 C-18 42 -34 30 -34 8 C-34 -12 -22 -48 0 -48Z" fill={color} />
          <path d="M0 -48 C22 -48 34 -12 34 8 C34 30 18 42 0 42 C12 30 18 -10 0 -48Z" fill="#000" opacity="0.08" />
          <ellipse cx="-13" cy="-14" rx="6" ry="13" transform="rotate(18 -13 -14)" fill="#fff" opacity="0.5" />
        </g>
      ))}
      <path d="M44 154 C62 166 178 166 196 154 C194 188 168 210 120 210 C72 210 46 188 44 154Z" fill="#C9A15A" />
      <path d="M48 170 q72 18 144 0 M58 186 q62 16 124 0 M80 200 q40 8 80 0" stroke="#8F6B2E" strokeWidth="3" fill="none" />
      <path d="M84 164 l-6 34 M120 166 v42 M156 164 l6 34" stroke="#8F6B2E" strokeWidth="3" fill="none" opacity="0.6" />
    </g>
  );
}

export function ProductArt({ art, color = ART_COLORS[art] ?? "#C4532E", label, className, backdrop = true }: Props) {
  const item = (() => {
    switch (art as ArtKey) {
      case "fish":
        return <Fish color={color} />;
      case "duck":
        return <Duck color={color} />;
      case "chicken":
        return <Chicken color={color} />;
      case "milk":
        return <Milk color={color} />;
      case "egg":
        return <Egg color={color} />;
      case "bottle":
        return <Bottle color={color} label={label} />;
      case "block":
        return <Block color={color} />;
      case "mango":
        return <Mango color={color} />;
      case "packet":
        return <Packet color={color} label={label} />;
      case "sack":
        return <Sack color={color} />;
      case "cloth":
        return <Cloth color={color} />;
      case "pot":
        return <Pot color={color} />;
      default:
        return <Jar color={color} label={label} />;
    }
  })();

  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-hidden="true">
      {backdrop && (
        <>
          <circle cx="120" cy="124" r="96" fill="#E6EED6" />
          <Leaves />
        </>
      )}
      <ellipse cx="120" cy="212" rx="78" ry="9" fill="#000" opacity="0.12" />
      {item}
    </svg>
  );
}
