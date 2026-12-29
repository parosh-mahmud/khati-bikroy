/** Side of every product and category picture, in pixels. */
export const PHOTO_SIDE = 1200;

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));

/**
 * Makes any photo a PHOTO_SIDE square, so all pictures match in the store.
 * "whole" keeps the entire photo and fills the space left over with a soft copy of it;
 * "cover" fills the square and trims the edges.
 */
export async function squarePhoto(file: File, fit: "whole" | "cover" = "whole"): Promise<File> {
  let photo: ImageBitmap;
  try {
    photo = await createImageBitmap(file);
  } catch {
    throw new Error("This file can't be opened as a picture. Use JPG, PNG or WEBP.");
  }
  const side = PHOTO_SIDE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, side, side);

  const { width: w, height: h } = photo;
  const place = (to: CanvasRenderingContext2D, box: number, scale: number) =>
    to.drawImage(photo, (box - w * scale) / 2, (box - h * scale) / 2, w * scale, h * scale);

  if (fit === "whole" && w !== h) {
    // a tiny copy stretched back up is a blur that works in every browser
    const tiny = document.createElement("canvas");
    tiny.width = tiny.height = 16;
    const tinyCtx = tiny.getContext("2d")!;
    tinyCtx.imageSmoothingQuality = "high";
    tinyCtx.fillStyle = "#fff";
    tinyCtx.fillRect(0, 0, 16, 16);
    place(tinyCtx, 16, 16 / Math.min(w, h));
    ctx.globalAlpha = 0.6;
    ctx.drawImage(tiny, 0, 0, side, side);
    ctx.globalAlpha = 1;
    // plain white behind the photo itself, so see-through pictures stay clean
    const scale = side / Math.max(w, h);
    ctx.fillRect((side - w * scale) / 2, (side - h * scale) / 2, w * scale, h * scale);
  }
  place(ctx, side, side / (fit === "cover" ? Math.min(w, h) : Math.max(w, h)));
  photo.close();

  const blob = await toBlob(canvas, 0.86);
  if (!blob) throw new Error("Could not resize this picture. Please try again.");
  return new File([blob], "photo.jpg", { type: blob.type });
}

/** Sizes the photo, stores it and returns its address. Throws with a message to show. */
export async function uploadSquarePhoto(file: File, fit?: "whole" | "cover"): Promise<string> {
  const body = new FormData();
  body.append("file", await squarePhoto(file, fit));
  const res = await fetch("/api/admin/upload", { method: "POST", body }).catch(() => null);
  if (!res) throw new Error("Upload failed. Check your connection and try again.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  return data.url;
}
