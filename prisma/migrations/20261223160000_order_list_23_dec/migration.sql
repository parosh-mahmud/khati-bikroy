-- The combined order list for 23 Dec 2026, entered as one confirmed order.
-- Customers and prices were not known, so it carries quantities only.
-- Insert only: existing orders are not touched.
INSERT INTO "Order" ("id", "orderNo", "customerName", "phone", "address", "area", "adminNote", "subtotal", "deliveryCharge", "total", "status", "source", "createdAt", "updatedAt")
VALUES ('today-20261223', 'KB2612230001', 'আজকের মোট অর্ডার', '-', '-', 'INSIDE_JASHORE', 'Combined list for 23 Dec 2026. Customers and prices not entered yet.', 0, 0, 0, 'CONFIRMED', 'PHONE', '2026-12-23 14:54:00', '2026-12-23 14:54:00')
ON CONFLICT DO NOTHING;

INSERT INTO "OrderItem" ("id", "orderId", "nameBn", "nameEn", "variantLabel", "unitPrice", "quantity", "lineTotal")
SELECT 'today-' || v.n, o."id", v.bn, v.en, v.label, 0, v.qty, 0
FROM (VALUES
  (1, 'বেলে মাছ', 'Bele Fish', '১ কেজি', 4),
  (2, 'বাগদা চিংড়ি', 'Bagda Prawn', '১ কেজি', 1),
  (3, 'পাইশে মাছ', 'Paishe Fish', '১ কেজি', 5),
  (4, 'ভেটকি মাছ', 'Bhetki Fish', '১ কেজি', 3),
  (5, 'গুড়ো চিংড়ি', 'Small Shrimp', '৫০০ গ্রাম', 5),
  (6, 'গলদা বড়', 'Golda Prawn (large)', '১ কেজি', 2),
  (7, 'পাবদা', 'Pabda', '১ কেজি', 2),
  (8, 'কই', 'Koi', '১ কেজি', 1),
  (9, 'লাল পোয়া', 'Red Poa', '১ কেজি', 1),
  (10, 'বাইম মাছ', 'Baim Fish', '১ কেজি', 2),
  (11, 'লইট্টা', 'Loitta', '১ কেজি', 1),
  (12, 'মুরগি', 'Chicken', '১টা', 4),
  (13, 'পাতিহাস', 'Duck', '১টা', 3),
  (14, 'দুধ', 'Milk', '১ কেজি', 20),
  (15, 'মুরগির ডিম', 'Chicken Eggs', '১টি', 100),
  (16, 'হাসের ডিম', 'Duck Eggs', '১টি', 150)
) AS v(n, bn, en, label, qty)
JOIN "Order" o ON o."id" = 'today-20261223'
ON CONFLICT DO NOTHING;
