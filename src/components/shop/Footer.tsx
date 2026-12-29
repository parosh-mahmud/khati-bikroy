import Link from "next/link";
import { cacheLife } from "next/cache";
import { VillageScene } from "@/components/art/VillageScene";
import { bn } from "@/lib/format";
import { site } from "@/lib/site";
import { NewsletterForm } from "./Forms";
import { Container, Icon, Logo, TrustBadges, WhatsAppIcon } from "./Misc";

const columns = [
  {
    title: "তথ্য",
    links: [
      ["আমাদের সম্পর্কে", "/about-us"],
      ["যোগাযোগ", "/contact-us"],
      ["শর্তাবলী", "/terms-and-conditions"],
      ["প্রাইভেসি পলিসি", "/privacy-policy"],
    ],
  },
  {
    title: "কেনাকাটা",
    links: [
      ["সব পণ্য", "/products"],
      ["মাছ", "/collection/fish"],
      ["মাংস", "/collection/meat"],
      ["দুধ ও ডিম", "/collection/milk-eggs"],
      ["তেল", "/collection/oil"],
    ],
  },
  {
    title: "সহায়তা",
    links: [
      ["কিভাবে অর্ডার করবেন", "/how-to-order"],
      ["অর্ডার ট্র্যাকিং", "/track-order"],
      ["ডেলিভারি নীতি", "/shipping-policy"],
      ["রিটার্ন ও রিফান্ড", "/refund-policy"],
      ["সাধারণ প্রশ্ন", "/faq"],
    ],
  },
];

async function Copyright() {
  "use cache";
  cacheLife("days");
  return (
    <>
      © {bn(new Date().getFullYear())} {site.nameBn} - {site.nameEn}
    </>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-10 overflow-hidden md:mt-16 bg-sand font-semibold">
      <VillageScene className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-40 md:h-72" tone="pale" />
      <Container className="relative">
        <div className="border-b border-sand-dark py-7 md:py-10">
          <TrustBadges />
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 md:gap-10 md:py-12 lg:grid-cols-5">
          <div className="col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink">
              {site.taglineBn}। গ্রামের জেলে, খামারি আর কৃষকদের কাছ থেকে সরাসরি সংগ্রহ করে আমরা পৌঁছে দিই আপনার ঘরে — ন্যায্য দামে, ভেজাল ছাড়া।
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <a href={`tel:${site.phone}`} className="flex items-center gap-2 rounded-full bg-cream px-4 py-2.5">
                <Icon name="phone" className="h-4 w-4" /> {site.phone}
              </a>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 text-white"
              >
                <WhatsAppIcon className="h-4 w-4" /> হোয়াটসঅ্যাপ
              </a>
            </div>
            <div className="mt-6 max-w-sm">
              <p className="mb-2 font-latin text-[11px] font-bold uppercase tracking-[0.2em]">Newsletter</p>
              <NewsletterForm />
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-2 text-lg font-bold text-paddy md:mb-3">{col.title}</h3>
              <ul className="text-sm text-ink">
                {col.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-1.5 hover:text-paddy">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="relative flex flex-col items-center justify-between gap-3 border-t border-sand-dark py-6 pb-28 text-xs text-ink md:flex-row md:pb-6">
          <p>
            <Copyright />
          </p>
          <p className="flex items-center gap-1 font-latin uppercase tracking-[0.2em]">
            <Icon name="map" className="h-3.5 w-3.5" /> Jashore, Bangladesh
          </p>
        </div>
      </Container>
    </footer>
  );
}
