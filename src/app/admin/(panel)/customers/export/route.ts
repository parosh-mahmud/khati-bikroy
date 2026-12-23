import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listCustomers, parseCustomerFilters } from "@/lib/customers";
import { dhakaToday, formatDate } from "@/lib/format";
import { areaLabel } from "@/lib/site";

/** Quotes a cell, and stops customer-typed text from running as an Excel formula. */
function cell(v: string | number) {
  const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

/** GET /admin/customers/export: every customer matching the list's filters, as CSV. */
export async function GET(request: NextRequest) {
  await requireAdmin();
  const customers = await listCustomers(parseCustomerFilters(Object.fromEntries(request.nextUrl.searchParams)));

  const header = ["Phone", "Name", "Address", "Area", "Orders", "Order value", "Average order", "Due", "Last order", "Customer since", "Note"];
  const rows = customers.map((c) =>
    [
      `"=""${c.phone}"""`, // keeps the leading 0 in Excel
      ...[
        c.name,
        c.address,
        areaLabel(c.area),
        c.orders,
        c.value,
        c.orders ? Math.round(c.value / c.orders) : 0,
        c.due,
        c.lastOrderAt ? formatDate(c.lastOrderAt) : "",
        formatDate(c.createdAt),
        c.note ?? "",
      ].map(cell),
    ].join(","),
  );

  // the BOM makes Excel read Bangla correctly
  return new Response("\uFEFF" + [header.map(cell).join(","), ...rows].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="customers-${dhakaToday()}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
