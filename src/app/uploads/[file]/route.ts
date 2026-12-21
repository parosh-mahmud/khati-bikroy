import { db } from "@/lib/db";

/** Serves admin-uploaded images stored by POST /api/admin/upload. */
export async function GET(_req: Request, ctx: RouteContext<"/uploads/[file]">) {
  const { file } = await ctx.params;
  // only plain generated file names
  if (!/^[\w-]+\.(jpg|png|webp|avif)$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  const image = await db.uploadedImage.findUnique({ where: { name: file } });
  if (!image) return new Response("Not found", { status: 404 });

  // names are unique per upload, so browsers and the CDN can cache forever
  return new Response(image.data, {
    headers: {
      "Content-Type": image.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
