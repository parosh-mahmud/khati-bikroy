import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { deleteReview, setReviewStatus } from "@/app/admin/review-actions";
import { btnGhost, btnPrimary, Card, PageTitle } from "@/components/admin/AdminUI";
import { ConfirmSubmit } from "@/components/admin/ClientBits";
import { Stars } from "@/components/shop/Stars";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { REVIEW_STATUSES, type ReviewStatus } from "@/lib/reviews";

export const metadata: Metadata = { title: "Reviews" };

const PAGE_SIZE = 30;
const label: Record<ReviewStatus, string> = { PENDING: "Waiting", APPROVED: "In store", HIDDEN: "Hidden" };

function StatusButton({ id, status, className, children }: { id: string; status: ReviewStatus; className: string; children: string }) {
  return (
    <form action={setReviewStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className={className}>{children}</button>
    </form>
  );
}

export default async function AdminReviewsPage(props: PageProps<"/admin/reviews">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const status = REVIEW_STATUSES.find((s) => s === sp.status) ?? "PENDING";
  const page = Math.min(Math.max(1, Math.trunc(Number(sp.page)) || 1), 100_000);

  const [groups, reviews] = await Promise.all([
    db.review.groupBy({ by: ["status"], _count: true }),
    db.review.findMany({
      where: { status },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      include: { product: { select: { slug: true, nameBn: true } } },
    }),
  ]);
  const countOf = (s: string) => groups.find((g) => g.status === s)?._count ?? 0;
  const pages = Math.ceil(countOf(status) / PAGE_SIZE);

  // which of these people really bought the product
  const bought = await db.orderItem.findMany({
    where: { OR: reviews.map((r) => ({ productId: r.productId, order: { phone: r.phone, status: { not: "CANCELLED" } } })) },
    select: { productId: true, order: { select: { phone: true } } },
  });
  const buyers = new Set(bought.map((b) => `${b.productId} ${b.order.phone}`));

  return (
    <>
      <PageTitle title="Reviews" />
      <p className="-mt-3 mb-4 max-w-2xl text-sm text-gray-600">Customers write these on the product page. A review shows in the store after you approve it. Phone numbers are never shown there.</p>
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Review status">
        {REVIEW_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/reviews?status=${s}`}
            aria-current={s === status ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-medium ${s === status ? "bg-paddy text-white" : "bg-white ring-1 ring-gray-300 hover:bg-gray-50"}`}
          >
            {label[s]} ({countOf(s)})
          </Link>
        ))}
      </nav>

      <div className="max-w-3xl space-y-3">
        {reviews.length === 0 && <Card><p className="text-sm text-gray-500">No reviews here.</p></Card>}
        {reviews.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars rating={r.rating} />
              <Link href={`/product/${r.product.slug}`} target="_blank" className="font-semibold text-paddy hover:underline">{r.product.nameBn}</Link>
              {buyers.has(`${r.productId} ${r.phone}`)
                ? <span className="rounded-full bg-paddy-light px-2.5 py-0.5 text-xs font-semibold text-paddy">Ordered this product</span>
                : <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">No order from this number</span>}
            </div>
            <p className="mt-2 whitespace-pre-line break-words text-sm">{r.body}</p>
            {r.images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {r.images.map((url) => (
                  <a key={url} href={url} target="_blank" className="relative h-20 w-20 overflow-hidden rounded-lg ring-1 ring-black/10">
                    <Image src={url} alt="Customer photo" fill sizes="80px" className="object-cover" />
                  </a>
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-gray-500">{r.name} · <a href={`tel:${r.phone}`} className="hover:text-paddy">{r.phone}</a> · {formatDate(r.createdAt)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {r.status !== "APPROVED" && <StatusButton id={r.id} status="APPROVED" className={btnPrimary}>Approve</StatusButton>}
              {r.status !== "HIDDEN" && <StatusButton id={r.id} status="HIDDEN" className={btnGhost}>Hide</StatusButton>}
              <form action={deleteReview}>
                <input type="hidden" name="id" value={r.id} />
                <ConfirmSubmit message="Delete this review and its pictures for good?" className="px-3 py-2 text-sm text-red-600 hover:underline">Delete</ConfirmSubmit>
              </form>
            </div>
          </Card>
        ))}
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center gap-3 text-sm">
          {page > 1 && <Link href={`/admin/reviews?status=${status}&page=${page - 1}`} className={btnGhost}>← Newer</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin/reviews?status=${status}&page=${page + 1}`} className={btnGhost}>Older →</Link>}
        </div>
      )}
    </>
  );
}
