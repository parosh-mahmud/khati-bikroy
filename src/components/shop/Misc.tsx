import Image from "next/image";
import Link from "next/link";
import logoMark from "@/assets/logo-mark.png";
import { site } from "@/lib/site";

/* ---------- Icons (stroke icons, currentColor) ---------- */

const paths: Record<string, React.ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  cart: (
    <>
      <path d="M2 4h3l2.5 11h11L21 7H6" />
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="17" cy="19" r="1.5" />
    </>
  ),
  upload: <path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 8.5 4.8 4.8 0 0 1 17.500 18M12 20v-8M8.500 14.500 12 11l3.500 3.500" />,
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  truck: (
    <>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  shield: <path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Zm-3 9 2 2 4-4" />,
  leaf: <path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l8-8" />,
  check: <path d="m5 12 4 4 10-10" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  box: (
    <>
      <path d="M3 7l9-4 9 4v10l-9 4-9-4V7Z" />
      <path d="M3 7l9 4 9-4M12 11v10" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4h6v3H9zM9 12l2 2 4-4" />
    </>
  ),
  map: <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
};

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof paths | string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

/* ---------- Brand ---------- */

export function Logo({ light = false, href = "/" }: { light?: boolean; href?: "/" | "/admin" }) {
  return (
    <Link href={href} className="group flex items-center gap-2" aria-label={href === "/" ? `${site.nameBn} হোম` : "Dashboard"}>
      <Image src={logoMark} alt="" unoptimized loading="eager" className="h-9 w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap font-display text-2xl font-normal ${light ? "text-cream" : "text-paddy"}`}>{site.nameBn}</span>
        <span className={`font-latin text-[9px] font-semibold tracking-[0.3em] ${light ? "text-cream/70" : "text-ink-soft"}`}>
          KHATIBIKROY
        </span>
      </span>
    </Link>
  );
}

/* ---------- Trust badges ---------- */

export const trustItems = [
  { icon: "cash", bn: "ক্যাশ অন ডেলিভারি", en: "Cash on delivery" },
  { icon: "truck", bn: "সারাদেশে ডেলিভারি", en: "Nationwide delivery" },
  { icon: "leaf", bn: "সরাসরি উৎস থেকে", en: "Direct from source" },
  { icon: "shield", bn: "মান নিশ্চিত, না হলে ফেরত", en: "Quality guaranteed" },
];

export function TrustBadges({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-4 md:grid-cols-4 ${className}`}>
      {trustItems.map((t) => (
        <li key={t.icon} className="flex items-center gap-2.5 md:gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paddy-light text-paddy md:h-11 md:w-11">
            <Icon name={t.icon} />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{t.bn}</span>
            <span className="font-latin hidden text-[11px] uppercase tracking-wider text-ink-soft sm:inline">{t.en}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}
