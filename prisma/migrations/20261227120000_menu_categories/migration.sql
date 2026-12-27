-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "inMenu" BOOLEAN NOT NULL DEFAULT false;

-- Duck and deshi chicken: subcategories of meat that also sit in the menu bar.
INSERT INTO "Category" ("id", "slug", "nameEn", "nameBn", "taglineBn", "art", "sortOrder", "parentId", "inMenu", "updatedAt")
SELECT v.id, v.slug, v.en, v.bn, v.tagline, v.art, v.sort, m."id", true, now()
FROM (VALUES
  ('cat-duck', 'duck', 'Duck', 'হাঁস', 'গ্রামের হাঁসের তাজা মাংস', 'duck', 0),
  ('cat-deshi-chicken', 'deshi-chicken', 'Deshi Chicken', 'দেশি মুরগি', 'গ্রামের দেশি মুরগির তাজা মাংস', 'chicken', 1)
) AS v(id, slug, en, bn, tagline, art, sort)
JOIN "Category" m ON m."slug" = 'meat' AND m."parentId" IS NULL
ON CONFLICT ("slug") DO NOTHING;

-- Move the two meat products in, unless an admin already filed them elsewhere.
UPDATE "Product" p SET "categoryId" = c."id", "updatedAt" = now()
FROM "Category" c, "Category" m
WHERE m."slug" = 'meat' AND p."categoryId" = m."id"
  AND ((p."slug" = 'duck-meat' AND c."slug" = 'duck') OR (p."slug" = 'chicken' AND c."slug" = 'deshi-chicken'));

-- Jaggery: a main category. It may exist, hidden, from the first catalogue.
INSERT INTO "Category" ("id", "slug", "nameEn", "nameBn", "taglineBn", "art", "sortOrder", "updatedAt")
VALUES ('cat-jaggery', 'jaggery', 'Jaggery', 'গুড়', 'শীতের ভোরের খেজুর রস, মাটির চুলায় জ্বাল', 'block', 4, now())
ON CONFLICT ("slug") DO UPDATE SET "isActive" = true, "sortOrder" = 4, "updatedAt" = now();
