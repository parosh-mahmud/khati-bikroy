import { imageSize } from "image-size";
import { db } from "@/lib/db";

/** Width / height of an uploaded picture, or null when it can't be read. */
export async function getPictureRatio(url: string): Promise<number | null> {
  const name = /^\/uploads\/([\w-]+\.\w+)$/.exec(url)?.[1];
  const image = name && (await db.uploadedImage.findUnique({ where: { name }, select: { data: true } }));
  if (!image) return null;
  try {
    const { width, height, orientation } = imageSize(image.data);
    // phone photos can be stored sideways, with a note to turn them
    return orientation && orientation >= 5 ? height / width : width / height;
  } catch {
    return null;
  }
}
