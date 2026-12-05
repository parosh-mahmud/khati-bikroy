import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAdminSession } from "@/lib/auth";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

/**
 * POST /api/admin/upload (multipart, field "file") → { url }
 * Stores files on local disk. For production on serverless hosting,
 * swap this for S3 / Cloudflare R2 / Cloudinary.
 */
export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No file" }, { status: 400 });
  }
  const ext = ALLOWED[file.type];
  if (!ext) return Response.json({ error: "Only JPG, PNG, WEBP or AVIF" }, { status: 415 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Max 5MB" }, { status: 413 });

  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  return Response.json({ url: `/uploads/${name}` }, { status: 201 });
}
