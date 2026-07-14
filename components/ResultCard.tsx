"use client";

import type { QuantityResult } from "@/types/calculator";
import { formatCurrency, formatQuantity } from "@/lib/format";

interface ResultCardProps {
  item: QuantityResult;
}

export function ResultCard({ item }: ResultCardProps) {
  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rosewood-700">{item.category}</p>
          <h3 className="mt-2 text-xl font-semibold text-ink">{item.product}</h3>
          {item.note ? <p className="mt-2 text-sm text-stone-600">{item.note}</p> : null}
        </div>
        <span className="rounded-full bg-sage px-3 py-1 text-sm font-semibold text-ink">
          {formatCurrency(item.estimatedPrice)}
        </span>
      </div>
      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex justify-between rounded-xl bg-porcelain px-3 py-2">
          <dt>Minimum</dt>
          <dd className="font-semibold text-ink">{formatQuantity(item.minimum, item.unit)}</dd>
        </div>
        <div className="flex justify-between rounded-xl bg-rosewood-50 px-3 py-2">
          <dt>Anbefalt</dt>
          <dd className="font-semibold text-rosewood-800">{formatQuantity(item.recommended, item.unit)}</dd>
        </div>
        <div className="flex justify-between rounded-xl bg-porcelain px-3 py-2">
          <dt>Med sikkerhetsmargin</dt>
          <dd className="font-semibold text-ink">{formatQuantity(item.safety, item.unit)}</dd>
        </div>
      </dl>
    </article>
  );
}
