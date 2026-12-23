-- Switch the shop to its current range: fish, chicken, duck, milk, eggs and
-- mustard oil. The launch products are hidden, not deleted, because past
-- orders point at them. Anything else added in the admin panel is untouched.

UPDATE "Product" SET "isActive" = false, "isFeatured" = false, "updatedAt" = now()
WHERE "slug" IN (
  'khejur-jhola-gur', 'khejur-patali-gur', 'akher-gur', 'himsagar-mango', 'langra-mango',
  'sundarbans-honey', 'mustard-flower-honey', 'litchi-flower-honey', 'gawa-ghee',
  'turmeric-powder', 'chili-powder', 'panch-phoron', 'mango-pickle', 'boroi-pickle',
  'kalijira-rice', 'deshi-masur-dal', 'nakshi-kantha', 'clay-doi-pot'
);

INSERT INTO "Category" ("id", "slug", "nameEn", "nameBn", "taglineBn", "art", "sortOrder", "updatedAt") VALUES
  (gen_random_uuid()::text, 'fish',      'Fish',        'মাছ',        'তাজা মাছ, সরাসরি আপনার রান্নাঘরে', 'fish',    0, now()),
  (gen_random_uuid()::text, 'meat',      'Meat',        'মাংস',       'হাঁস ও মুরগির তাজা মাংস',          'duck',    1, now()),
  (gen_random_uuid()::text, 'milk-eggs', 'Milk & Eggs', 'দুধ ও ডিম',  'প্রতিদিনের খাঁটি দুধ আর তাজা ডিম',   'milk',    2, now()),
  (gen_random_uuid()::text, 'oil',       'Oil',         'তেল',        'ঘানি ভাঙা খাঁটি সরিষার তেল',       'bottle',  3, now())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "nameEn", "nameBn", "summaryBn", "descriptionBn", "art", "artColor", "isFeatured", "sortOrder", "categoryId", "updatedAt")
SELECT gen_random_uuid()::text, p.slug, p.en, p.bn, p.summary, p.descr, p.art, p.color, p.featured, p.sort, c."id", now()
FROM (VALUES
  ('fish',      'fresh-fish',  'Fresh Fish',  'তাজা মাছ',     'টাটকা মাছ, স্বাদে একদম গ্রামের মতো।',      'ভাজা, ভুনা বা ঝোল — সব রান্নার উপযোগী টাটকা মাছ। মাছের ধরন ও সাইজ জানতে অর্ডারের সময় ফোনে কথা বলে নিন।', 'fish',    '#4F8FA8', true,  0),
  ('meat',      'duck-meat',   'Duck Meat',   'হাঁসের মাংস',  'শীতের রাতে হাঁসের মাংস ভুনা — জমে যাবে।',  'হাঁসের মাংস ভুনা, সাথে চালের রুটি বা ছিটা রুটি — গ্রামবাংলার শীতের সেরা খাবার।',                        'duck',    '#F2EBD9', true,  1),
  ('meat',      'chicken',     'Chicken',     'মুরগি',        'ঝোল, রোস্ট বা ভুনা — ঘরের সবার প্রিয়।',    'রোজকার রান্না থেকে অতিথি আপ্যায়ন, সব আয়োজনের জন্য তাজা মুরগি।',                                       'chicken', '#B5532C', false, 2),
  ('milk-eggs', 'pure-milk',   'Pure Milk',   'খাঁটি দুধ',    'পানি না মেশানো খাঁটি দুধ।',               'খাওয়া, পায়েস, দই বা চায়ের জন্য খাঁটি দুধ। পেয়েই ফুটিয়ে নিন এবং ফ্রিজে রাখুন।',                          'milk',    '#8FA3AD', false, 3),
  ('milk-eggs', 'fresh-eggs',  'Fresh Eggs',  'তাজা ডিম',     'প্রতিদিনের নাশতার জন্য তাজা ডিম।',         'সেদ্ধ, ভাজি বা রান্নায় — পরিবারের প্রতিদিনের পুষ্টির সহজ উৎস।',                                         'egg',     '#D9A679', false, 4)
) AS p(cat, slug, en, bn, summary, descr, art, color, featured, sort)
JOIN "Category" c ON c."slug" = p.cat
ON CONFLICT ("slug") DO NOTHING;

-- Mustard oil was already on sale: keep the product, its price and its photos.
INSERT INTO "Product" ("id", "slug", "nameEn", "nameBn", "summaryBn", "descriptionBn", "art", "artColor", "sortOrder", "categoryId", "updatedAt")
SELECT gen_random_uuid()::text, 'ghani-mustard-oil', 'Cold Pressed Mustard Oil', 'ঘানি ভাঙা সরিষার তেল',
  'কাঠের ঘানিতে ভাঙা ঝাঁঝালো খাঁটি তেল।', 'দেশি সরিষা কাঠের ঘানিতে ধীরে ভাঙা হয়, তাই ঝাঁঝ ও পুষ্টিগুণ অটুট থাকে।',
  'bottle', '#B8860B', 5, c."id", now()
FROM "Category" c WHERE c."slug" = 'oil'
ON CONFLICT ("slug") DO UPDATE SET
  "categoryId" = EXCLUDED."categoryId", "sortOrder" = 5, "isActive" = true, "isFeatured" = false, "updatedAt" = now();

-- Sizes and prices, only for products that have none yet.
INSERT INTO "ProductVariant" ("id", "productId", "label", "price", "sortOrder")
SELECT gen_random_uuid()::text, p."id", v.label, v.price, v.sort
FROM (VALUES
  ('fresh-fish',        '১ কেজি',   450,  0),
  ('fresh-fish',        '২ কেজি',   880,  1),
  ('duck-meat',         '১ কেজি',   650,  0),
  ('duck-meat',         '২ কেজি',   1280, 1),
  ('chicken',           '১ কেজি',   350,  0),
  ('chicken',           '২ কেজি',   690,  1),
  ('pure-milk',         '১ লিটার',  100,  0),
  ('pure-milk',         '৫ লিটার',  490,  1),
  ('fresh-eggs',        '১ ডজন',    160,  0),
  ('fresh-eggs',        '৩০টি',     390,  1),
  ('ghani-mustard-oil', '১ লিটার',  330,  0),
  ('ghani-mustard-oil', '৫ লিটার',  1550, 1)
) AS v(slug, label, price, sort)
JOIN "Product" p ON p."slug" = v.slug
WHERE NOT EXISTS (SELECT 1 FROM "ProductVariant" x WHERE x."productId" = p."id");

-- Hide the old categories, unless an active product still lives in one.
UPDATE "Category" c SET "isActive" = false, "updatedAt" = now()
WHERE c."slug" IN ('jaggery', 'mango', 'honey', 'ghee-oil', 'spices', 'pickles', 'rice-pulses', 'handicrafts')
  AND NOT EXISTS (SELECT 1 FROM "Product" p WHERE p."categoryId" = c."id" AND p."isActive");
