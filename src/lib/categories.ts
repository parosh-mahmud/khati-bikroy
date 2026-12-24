import { db } from "@/lib/db";

export type CategoryOption = { id: string; nameBn: string; nameEn: string };

/** Every category for admin pickers: each one followed by its subcategories, named "মাছ › চিংড়ি". */
export async function getCategoryOptions(): Promise<CategoryOption[]> {
  const select = { id: true, nameBn: true, nameEn: true } as const;
  const orderBy = [{ sortOrder: "asc" }, { nameEn: "asc" }] as const;
  const top = await db.category.findMany({
    where: { parentId: null },
    orderBy: [...orderBy],
    select: { ...select, children: { orderBy: [...orderBy], select } },
  });
  return top.flatMap(({ children, ...c }) => [
    c,
    ...children.map((s) => ({ id: s.id, nameBn: `${c.nameBn} › ${s.nameBn}`, nameEn: `${c.nameEn} › ${s.nameEn}` })),
  ]);
}
