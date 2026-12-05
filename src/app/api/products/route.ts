import type { NextRequest } from "next/server";
import {
  getAllProducts,
  getFeaturedProducts,
  getProductsByCategory,
  searchProducts,
} from "@/lib/data";

/**
 * GET /api/products
 *   ?category=<slug>   products in a category
 *   ?q=<text>          search
 *   ?featured=1        best sellers
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const category = sp.get("category");
  const q = sp.get("q");

  const products = q
    ? await searchProducts(q)
    : category
      ? await getProductsByCategory(category)
      : sp.get("featured")
        ? await getFeaturedProducts(20)
        : await getAllProducts();

  return Response.json({ products });
}
