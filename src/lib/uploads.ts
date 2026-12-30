import { db } from "@/lib/db";

const UPLOAD = /^\/uploads\/([\w-]+\.(?:jpg|png|webp|avif))$/;

/** File name of a picture stored by POST /api/admin/upload, or undefined for any other address. */
export const uploadName = (url: string) => UPLOAD.exec(url)?.[1];

export async function uploadExists(url: string) {
  const name = uploadName(url);
  return Boolean(name && (await db.uploadedImage.count({ where: { name } })));
}

/** Drops an uploaded picture once no banner, product, category or review shows it. */
export async function removeUnusedUpload(url: string) {
  const name = uploadName(url);
  if (!name) return;
  const uses = await Promise.all([
    db.banner.count({ where: { imageUrl: url } }),
    db.productImage.count({ where: { url } }),
    db.category.count({ where: { imageUrl: url } }),
    db.review.count({ where: { images: { has: url } } }),
  ]);
  if (uses.every((n) => n === 0)) await db.uploadedImage.deleteMany({ where: { name } });
}
