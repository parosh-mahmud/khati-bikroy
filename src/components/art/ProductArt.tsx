/**
 * Original flat illustrations used as product / category imagery until real
 * photos are uploaded. Pure SVG, no ids, so many can live on one page.
 */
export type ArtKey = "jar" | "bottle" | "block" | "mango" | "packet" | "sack" | "cloth" | "pot";

export const ART_KEYS: ArtKey[] = ["jar", "bottle", "block", "mango", "packet", "sack", "cloth", "pot"];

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

export function ProductArt({ art, color = "#C4532E", label, className, backdrop = true }: Props) {
  const item = (() => {
    switch (art as ArtKey) {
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
