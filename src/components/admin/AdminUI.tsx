import { orderDue, paymentLabel, paymentStatus, statusLabel, type OrderStatus } from "@/lib/site";

export function StatusBadge({ status }: { status: string }) {
  const s = statusLabel[status as OrderStatus] ?? { bn: status, en: status, tone: "bg-gray-100 text-gray-700" };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.tone}`}>
      {s.en} · {s.bn}
    </span>
  );
}

export function PaymentBadge({ order }: { order: { total: number; paidAmount: number; status: string } }) {
  const p = paymentLabel[paymentStatus(order)];
  const due = orderDue(order);
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.tone}`}>
      {p.en}
      {due > 0 && due < order.total && ` · ৳${due.toLocaleString("en-IN")} due`}
    </span>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 md:mb-6">
      <h1 className="min-w-0 break-words text-2xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`relative rounded-2xl bg-white p-4 shadow-sm md:p-5 ring-1 ring-black/5 ${className}`}>{children}</div>;
}

export const inputCls =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-paddy focus:ring-2 focus:ring-paddy/20";

/** Filter forms: a tidy two-column grid on phones, one wrapping row on computers. */
export const filterGrid = "grid grid-cols-2 items-end gap-2 md:flex md:flex-wrap";
export const filterField = "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm md:w-auto md:px-3";

export const btnPrimary =
  "inline-flex items-center justify-center rounded-lg bg-paddy px-4 py-2 text-sm font-semibold text-white hover:bg-paddy-dark disabled:opacity-60";

export const btnGhost =
  "inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50";
