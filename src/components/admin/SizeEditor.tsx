"use client";

import { toLatinDigits } from "@/lib/format";
import { formatSize, parseSize } from "@/lib/order-summary";
import { SIZE_UNITS, sizeLabel, type SizeInput, type SizeUnit } from "@/lib/size-units";
import { btnGhost, inputCls } from "./AdminUI";

/** `key` only tells rows apart on screen; `id` is set on sizes already saved. */
export type SizeRow = SizeInput & { key: string; id?: string; price: string; comparePrice: string; stock: string };

let added = 0;
export const emptySize = (unit: SizeUnit = "kg"): SizeRow => ({
  key: `new-${++added}`,
  amount: "",
  unit,
  custom: "",
  price: "",
  comparePrice: "",
  stock: "100",
});

const groups = [...new Set(SIZE_UNITS.map((u) => u.group))];
/** Bangla digits and "1,200" are fine to type. */
const wholeNumber = (s: string) => toLatinDigits(s).replace(/[,\s]/g, "");

function Field({ label, className = "", ...input }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className={`text-xs ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      <input className={inputCls} {...input} />
    </label>
  );
}

export function SizeEditor({ rows, onChange }: { rows: SizeRow[]; onChange: (update: (rows: SizeRow[]) => SizeRow[]) => void }) {
  const patch = (key: string, change: Partial<SizeRow>) => onChange((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const labels = rows.map(sizeLabel);

  return (
    <>
      <p className="mb-4 text-xs text-gray-500">
        Type the amount and pick its unit. For anything else, like “৩ পিস সেট” or “১ কেজি (কাটা)”, pick “Own text”. The first size is the one shown on product cards.
      </p>
      <ol className="space-y-3">
        {rows.map((r, i) => {
          const label = labels[i];
          const measured = label && parseSize(label) ? formatSize(label, 1) : "";
          const repeated = label !== "" && labels.indexOf(label) !== i;
          return (
            <li key={r.key} className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
              <div className="grid grid-cols-6 gap-2 xl:grid-cols-[1.1fr_1.5fr_1fr_1fr_0.8fr]">
                {r.unit === "custom" ? (
                  <Field label="Size *" className="col-span-3 xl:col-span-1" value={r.custom} required maxLength={60} placeholder="৩ পিস সেট" onChange={(e) => patch(r.key, { custom: e.target.value })} />
                ) : (
                  <Field
                    label="Amount *"
                    className="col-span-3 xl:col-span-1"
                    value={r.amount}
                    required
                    inputMode="decimal"
                    pattern="(?=.*[1-9১-৯])[0-9০-৯]+([.][0-9০-৯]+)?"
                    title="A number above 0, like 250 or 1.5"
                    placeholder="250"
                    onChange={(e) => patch(r.key, { amount: e.target.value.trim() })}
                  />
                )}
                <label className="col-span-3 text-xs xl:col-span-1">
                  <span className="mb-1 block font-medium">Unit</span>
                  <select className={inputCls} value={r.unit} onChange={(e) => {
                      const unit = e.target.value as SizeUnit;
                      // own text starts from the size already typed, ready to add words to
                      patch(r.key, unit === "custom" ? { unit, custom: r.custom || label } : { unit });
                    }}>
                    {groups.map((g) => (
                      <optgroup key={g} label={g}>
                        {SIZE_UNITS.filter((u) => u.group === g).map((u) => (
                          <option key={u.key} value={u.key}>{u.bn} · {u.en}</option>
                        ))}
                      </optgroup>
                    ))}
                    <optgroup label="Other">
                      <option value="custom">Own text</option>
                    </optgroup>
                  </select>
                </label>
                {(
                  [
                    ["price", "Price ৳ *", "450"],
                    ["comparePrice", "Old price ৳", "optional"],
                    ["stock", "Stock *", "100"],
                  ] as const
                ).map(([key, text, placeholder]) => (
                  <Field
                    key={key}
                    label={text}
                    className="col-span-2 xl:col-span-1"
                    value={r[key]}
                    required={key !== "comparePrice"}
                    inputMode="numeric"
                    pattern="[0-9]+"
                    title="A whole number, like 450"
                    placeholder={placeholder}
                    onChange={(e) => patch(r.key, { [key]: wholeNumber(e.target.value) })}
                  />
                ))}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="text-xs text-gray-500" aria-live="polite">
                  {repeated ? (
                    <span className="font-medium text-clay">“{label}” is already added above.</span>
                  ) : label ? (
                    <>
                      Customers see <b className="font-sans text-gray-900">{label}</b>
                      {measured ? ` · buying list counts ${measured}` : " · buying list counts it by packs"}
                    </>
                  ) : (
                    "Enter the size"
                  )}
                </p>
                <div className="flex gap-4 text-sm">
                  {i > 0 && (
                    <button
                      type="button"
                      className="py-1.5 font-medium text-paddy hover:underline"
                      onClick={() => onChange((all) => all.map((x, j) => (j === i - 1 ? all[i] : j === i ? all[i - 1] : x)))}
                    >
                      ↑ Move up
                    </button>
                  )}
                  {rows.length > 1 && (
                    <button
                      type="button"
                      className="py-1.5 font-medium text-clay hover:underline"
                      onClick={() => onChange((all) => all.filter((x) => x.key !== r.key))}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <button type="button" className={`${btnGhost} mt-4 max-md:w-full`} onClick={() => onChange((all) => [...all, emptySize(all.at(-1)?.unit)])}>
        + Add size
      </button>
    </>
  );
}
