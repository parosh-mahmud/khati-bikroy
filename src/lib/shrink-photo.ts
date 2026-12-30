/**
 * Shrinks big photos in the browser so they upload fast and stay under the size limit.
 * "always" makes a new JPEG of small ones too, which also drops hidden data like the location.
 */
export async function shrinkPhoto(file: File, maxSide = 1600, quality = 0.85, always = false): Promise<File> {
  if (!always && file.size < 400 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    return blob && (always || blob.size < file.size) ? new File([blob], "photo.jpg", { type: blob.type }) : file;
  } catch {
    return file; // unreadable here: let the server validate the original
  }
}
