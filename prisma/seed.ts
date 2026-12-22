import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

type V = { label: string; price: number; comparePrice?: number; stock?: number };
type P = {
  slug: string;
  nameBn: string;
  nameEn: string;
  summaryBn: string;
  descriptionBn: string;
  origin: string;
  art: string;
  artColor: string;
  isFeatured?: boolean;
  variants: V[];
};

const categories: {
  slug: string;
  nameBn: string;
  nameEn: string;
  taglineBn: string;
  art: string;
  products: P[];
}[] = [
  {
    slug: "jaggery",
    nameBn: "গুড়",
    nameEn: "Jaggery",
    taglineBn: "শীতের ভোরের খেজুর রস, মাটির চুলায় জ্বাল",
    art: "block",
    products: [
      {
        slug: "khejur-jhola-gur",
        nameBn: "খেজুরের ঝোলা গুড়",
        nameEn: "Date Palm Liquid Jaggery",
        summaryBn: "ঘন সোনালি রং, মিষ্টি সুবাস — পিঠা ও পায়েসের জন্য সেরা।",
        descriptionBn:
          "যশোরের গাছিদের হাতে কাটা টাটকা খেজুর রস ভোরেই জ্বাল দিয়ে তৈরি। কোনো চিনি, রং বা কেমিক্যাল নেই। রুটি, মুড়ি, পিঠা বা পায়েসে এক চামচই যথেষ্ট।",
        origin: "যশোর",
        art: "jar",
        artColor: "#7A3410",
        isFeatured: true,
        variants: [
          { label: "৫০০ গ্রাম", price: 260, comparePrice: 300 },
          { label: "১ কেজি", price: 480, comparePrice: 560 },
        ],
      },
      {
        slug: "khejur-patali-gur",
        nameBn: "খেজুরের পাটালি গুড়",
        nameEn: "Date Palm Patali Gur",
        summaryBn: "হাতে ঢালা খাঁটি পাটালি — মুখে দিলেই গলে যায়।",
        descriptionBn:
          "সাতক্ষীরার খেজুর রস থেকে ঐতিহ্যবাহী পদ্ধতিতে তৈরি পাটালি গুড়। নরম, দানাদার ও সুগন্ধি।",
        origin: "সাতক্ষীরা",
        art: "block",
        artColor: "#9A4A1C",
        isFeatured: true,
        variants: [
          { label: "৫০০ গ্রাম", price: 240 },
          { label: "১ কেজি", price: 450, comparePrice: 520 },
        ],
      },
      {
        slug: "akher-gur",
        nameBn: "আখের গুড়",
        nameEn: "Sugarcane Jaggery",
        summaryBn: "দেশি আখ থেকে তৈরি দানাদার গুড়।",
        descriptionBn: "ফরিদপুরের দেশি আখের রস জ্বাল দিয়ে তৈরি। চা, শরবত ও রান্নায় চিনির স্বাস্থ্যকর বিকল্প।",
        origin: "ফরিদপুর",
        art: "block",
        artColor: "#B0662A",
        variants: [{ label: "১ কেজি", price: 220, comparePrice: 260 }],
      },
    ],
  },
  {
    slug: "mango",
    nameBn: "আম",
    nameEn: "Mango",
    taglineBn: "রাজশাহী-চাঁপাইয়ের বাগান থেকে সরাসরি",
    art: "mango",
    products: [
      {
        slug: "himsagar-mango",
        nameBn: "হিমসাগর আম",
        nameEn: "Himsagar Mango",
        summaryBn: "আঁশহীন, রসালো ও মিষ্টি — আমের রাজা।",
        descriptionBn: "রাজশাহীর বাগান থেকে গাছপাকা হিমসাগর, কোনো ফরমালিন বা কার্বাইড ছাড়া। মৌসুমে প্রি-অর্ডার নেওয়া হয়।",
        origin: "রাজশাহী",
        art: "mango",
        artColor: "#E2A21B",
        isFeatured: true,
        variants: [
          { label: "৫ কেজি", price: 650, comparePrice: 750 },
          { label: "১০ কেজি", price: 1250, comparePrice: 1450 },
        ],
      },
      {
        slug: "langra-mango",
        nameBn: "ল্যাংড়া আম",
        nameEn: "Langra Mango",
        summaryBn: "পাতলা খোসা, অসাধারণ সুবাস।",
        descriptionBn: "চাঁপাইনবাবগঞ্জের বিখ্যাত ল্যাংড়া আম। পাকা অবস্থায়ও সবুজ খোসা, ভিতরে টসটসে মিষ্টি।",
        origin: "চাঁপাইনবাবগঞ্জ",
        art: "mango",
        artColor: "#8DAA2E",
        variants: [
          { label: "৫ কেজি", price: 600 },
          { label: "১০ কেজি", price: 1150, comparePrice: 1300 },
        ],
      },
    ],
  },
  {
    slug: "honey",
    nameBn: "মধু",
    nameEn: "Honey",
    taglineBn: "সুন্দরবন ও সরিষা খেতের প্রাকৃতিক মধু",
    art: "bottle",
    products: [
      {
        slug: "sundarbans-honey",
        nameBn: "সুন্দরবনের চাকের মধু",
        nameEn: "Sundarbans Wild Honey",
        summaryBn: "মৌয়ালদের সংগ্রহ করা খলিশা ফুলের মধু।",
        descriptionBn: "সুন্দরবনের গভীর থেকে মৌয়ালরা চাক কেটে সংগ্রহ করেন। কাঁচা, অপরিশোধিত ও প্রাকৃতিক।",
        origin: "সুন্দরবন",
        art: "bottle",
        artColor: "#C77A0E",
        isFeatured: true,
        variants: [
          { label: "৫০০ গ্রাম", price: 850 },
          { label: "১ কেজি", price: 1600, comparePrice: 1800 },
        ],
      },
      {
        slug: "mustard-flower-honey",
        nameBn: "সরিষা ফুলের মধু",
        nameEn: "Mustard Flower Honey",
        summaryBn: "শীতে জমে যাওয়া খাঁটি সরিষা মধু।",
        descriptionBn: "সিরাজগঞ্জের সরিষা খেত থেকে সংগ্রহ করা মধু। শীতে জমে যাওয়া এর খাঁটিত্বের প্রমাণ।",
        origin: "সিরাজগঞ্জ",
        art: "bottle",
        artColor: "#E0B33A",
        variants: [
          { label: "৫০০ গ্রাম", price: 450 },
          { label: "১ কেজি", price: 850, comparePrice: 950 },
        ],
      },
      {
        slug: "litchi-flower-honey",
        nameBn: "লিচু ফুলের মধু",
        nameEn: "Litchi Flower Honey",
        summaryBn: "হালকা রং, লিচুর মিষ্টি ঘ্রাণ।",
        descriptionBn: "দিনাজপুরের লিচু বাগান থেকে সংগ্রহ করা মধু। হালকা স্বাদ, বাচ্চাদের প্রিয়।",
        origin: "দিনাজপুর",
        art: "bottle",
        artColor: "#D99A2B",
        variants: [{ label: "৫০০ গ্রাম", price: 550 }],
      },
    ],
  },
  {
    slug: "ghee-oil",
    nameBn: "ঘি ও তেল",
    nameEn: "Ghee & Oil",
    taglineBn: "বাঘাবাড়ির গাওয়া ঘি, ঘানি ভাঙা সরিষার তেল",
    art: "jar",
    products: [
      {
        slug: "gawa-ghee",
        nameBn: "গাওয়া ঘি",
        nameEn: "Pure Cow Ghee",
        summaryBn: "দেশি গরুর দুধের সর থেকে তৈরি দানাদার ঘি।",
        descriptionBn: "বাঘাবাড়ির খামারিদের কাছ থেকে সংগ্রহ করা দুধের সর জ্বাল দিয়ে তৈরি। দানাদার, সুগন্ধি ও খাঁটি।",
        origin: "সিরাজগঞ্জ",
        art: "jar",
        artColor: "#D8A228",
        isFeatured: true,
        variants: [
          { label: "৫০০ গ্রাম", price: 750 },
          { label: "১ কেজি", price: 1450, comparePrice: 1600 },
        ],
      },
      {
        slug: "ghani-mustard-oil",
        nameBn: "ঘানি ভাঙা সরিষার তেল",
        nameEn: "Cold Pressed Mustard Oil",
        summaryBn: "কাঠের ঘানিতে ভাঙা ঝাঁঝালো খাঁটি তেল।",
        descriptionBn: "দেশি সরিষা কাঠের ঘানিতে ধীরে ভাঙা হয়, তাই ঝাঁঝ ও পুষ্টিগুণ অটুট থাকে।",
        origin: "টাঙ্গাইল",
        art: "bottle",
        artColor: "#B8860B",
        isFeatured: true,
        variants: [
          { label: "১ লিটার", price: 330, comparePrice: 380 },
          { label: "৫ লিটার", price: 1550, comparePrice: 1800 },
        ],
      },
    ],
  },
  {
    slug: "spices",
    nameBn: "মসলা",
    nameEn: "Spices",
    taglineBn: "নিজেদের ভাঙানো, ভেজালমুক্ত মসলা",
    art: "packet",
    products: [
      {
        slug: "turmeric-powder",
        nameBn: "হলুদ গুঁড়া",
        nameEn: "Turmeric Powder",
        summaryBn: "পাহাড়ি হলুদ রোদে শুকিয়ে ভাঙানো।",
        descriptionBn: "বান্দরবানের পাহাড়ি হলুদ, রোদে শুকিয়ে আমাদের নিজস্ব মেশিনে ভাঙানো। কোনো রং মেশানো নেই।",
        origin: "বান্দরবান",
        art: "packet",
        artColor: "#E3A50F",
        variants: [
          { label: "২৫০ গ্রাম", price: 140 },
          { label: "৫০০ গ্রাম", price: 260 },
        ],
      },
      {
        slug: "chili-powder",
        nameBn: "মরিচ গুঁড়া",
        nameEn: "Red Chili Powder",
        summaryBn: "বগুড়ার লাল মরিচ, ঝাল ও রঙে সেরা।",
        descriptionBn: "বগুড়ার শুকনা লাল মরিচ বেছে বোঁটা ছাড়িয়ে ভাঙানো।",
        origin: "বগুড়া",
        art: "packet",
        artColor: "#B3261E",
        variants: [
          { label: "২৫০ গ্রাম", price: 160 },
          { label: "৫০০ গ্রাম", price: 300 },
        ],
      },
      {
        slug: "panch-phoron",
        nameBn: "পাঁচফোড়ন",
        nameEn: "Panch Phoron",
        summaryBn: "পাঁচ মসলার ঐতিহ্যবাহী মিশ্রণ।",
        descriptionBn: "মেথি, মৌরি, কালিজিরা, জিরা ও রাঁধুনি — সঠিক অনুপাতে মেশানো।",
        origin: "ঢাকা",
        art: "packet",
        artColor: "#6B4F2A",
        variants: [{ label: "২০০ গ্রাম", price: 120 }],
      },
    ],
  },
  {
    slug: "pickles",
    nameBn: "আচার",
    nameEn: "Pickles",
    taglineBn: "নানির হাতের রেসিপিতে ঘরে তৈরি",
    art: "jar",
    products: [
      {
        slug: "mango-pickle",
        nameBn: "আমের আচার",
        nameEn: "Mango Pickle",
        summaryBn: "সরিষার তেলে টক-ঝাল-মিষ্টি আমের আচার।",
        descriptionBn: "কাঁচা আম রোদে শুকিয়ে ঘানির সরিষার তেল ও দেশি মসলায় তৈরি।",
        origin: "রাজশাহী",
        art: "jar",
        artColor: "#C9781A",
        isFeatured: true,
        variants: [{ label: "৪০০ গ্রাম", price: 350, comparePrice: 400 }],
      },
      {
        slug: "boroi-pickle",
        nameBn: "বরই আচার",
        nameEn: "Jujube Pickle",
        summaryBn: "গুড় দিয়ে মিষ্টি বরই আচার।",
        descriptionBn: "দেশি কুল বরই, খেজুর গুড় ও মসলায় রোদে জারানো।",
        origin: "কুষ্টিয়া",
        art: "jar",
        artColor: "#8E2F1C",
        variants: [{ label: "৪০০ গ্রাম", price: 320 }],
      },
    ],
  },
  {
    slug: "rice-pulses",
    nameBn: "চাল ও ডাল",
    nameEn: "Rice & Pulses",
    taglineBn: "সুগন্ধি কালিজিরা চাল ও দেশি ডাল",
    art: "sack",
    products: [
      {
        slug: "kalijira-rice",
        nameBn: "কালিজিরা চাল",
        nameEn: "Kalijira Aromatic Rice",
        summaryBn: "ছোট দানা, অসাধারণ ঘ্রাণ — পোলাও ও পায়েসের জন্য।",
        descriptionBn: "দিনাজপুরের কৃষকদের কাছ থেকে সরাসরি সংগ্রহ করা নতুন কালিজিরা চাল।",
        origin: "দিনাজপুর",
        art: "sack",
        artColor: "#8A7A55",
        variants: [
          { label: "১ কেজি", price: 180 },
          { label: "৫ কেজি", price: 850, comparePrice: 900 },
        ],
      },
      {
        slug: "deshi-masur-dal",
        nameBn: "দেশি মসুর ডাল",
        nameEn: "Local Red Lentil",
        summaryBn: "ছোট দানার দেশি মসুর, দ্রুত সিদ্ধ হয়।",
        descriptionBn: "পাবনার দেশি মসুর ডাল — স্বাদে ও ঘ্রাণে আমদানি করা ডালের চেয়ে আলাদা।",
        origin: "পাবনা",
        art: "sack",
        artColor: "#B5532F",
        variants: [{ label: "১ কেজি", price: 160 }],
      },
    ],
  },
  {
    slug: "handicrafts",
    nameBn: "হস্তশিল্প",
    nameEn: "Handicrafts",
    taglineBn: "গ্রামের কারিগরদের হাতে বোনা",
    art: "cloth",
    products: [
      {
        slug: "nakshi-kantha",
        nameBn: "নকশি কাঁথা",
        nameEn: "Nakshi Kantha",
        summaryBn: "হাতে সেলাই করা ঐতিহ্যবাহী নকশি কাঁথা।",
        descriptionBn: "জামালপুরের নারী কারিগরদের হাতে মাসব্যাপী সেলাই করা। প্রতিটি কাঁথার নকশা অনন্য।",
        origin: "জামালপুর",
        art: "cloth",
        artColor: "#A23B2A",
        variants: [{ label: "ডাবল (৭×৬ ফুট)", price: 4500, comparePrice: 5200, stock: 10 }],
      },
      {
        slug: "clay-doi-pot",
        nameBn: "মাটির হাঁড়ি সেট",
        nameEn: "Clay Pot Set",
        summaryBn: "কুমারপাড়ার হাতে তৈরি মাটির হাঁড়ি।",
        descriptionBn: "রান্না ও দই পাতার উপযোগী পোড়ামাটির হাঁড়ি — তিনটি সাইজের সেট।",
        origin: "মুন্সীগঞ্জ",
        art: "pot",
        artColor: "#A0522D",
        variants: [{ label: "৩ পিস সেট", price: 650, stock: 25 }],
      },
    ],
  },
];

async function main() {
  for (const [ci, c] of categories.entries()) {
    const category = await db.category.upsert({
      where: { slug: c.slug },
      update: { nameBn: c.nameBn, nameEn: c.nameEn, taglineBn: c.taglineBn, art: c.art, sortOrder: ci },
      create: { slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn, taglineBn: c.taglineBn, art: c.art, sortOrder: ci },
    });

    for (const [pi, p] of c.products.entries()) {
      const { variants, ...data } = p;
      const existing = await db.product.findUnique({ where: { slug: p.slug } });
      if (existing) continue; // keep admin edits on re-seed
      await db.product.create({
        data: {
          ...data,
          sortOrder: pi,
          categoryId: category.id,
          variants: {
            create: variants.map((v, vi) => ({ ...v, stock: v.stock ?? 100, sortOrder: vi })),
          },
        },
      });
    }
  }

  const counts = { categories: await db.category.count(), products: await db.product.count() };
  console.log("Seeded:", counts);

  // Admin account. The "change-me-123" fallback is only allowed on a local DB,
  // so a hosted database never gets a well-known password.
  const email = process.env.ADMIN_EMAIL ?? "admin@khatibikroy.com";
  const isLocal = /@(localhost|127.0.0.1)[:/]/.test(process.env.DATABASE_URL ?? "");
  const password = process.env.ADMIN_PASSWORD ?? (isLocal ? "change-me-123" : undefined);
  if (!password) {
    console.warn("Skipped admin user: set ADMIN_PASSWORD and re-run the seed to create it.");
    return;
  }
  await db.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 10) },
  });
  console.log("Admin:", email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
