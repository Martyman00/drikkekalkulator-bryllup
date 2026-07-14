"use client";

import { ExternalLink } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { getProductRecommendations } from "@/lib/productRecommendations";
import type { CalculatorInput } from "@/types/calculator";

interface ProductRecommendationsProps {
  input: CalculatorInput;
}

export function ProductRecommendations({ input }: ProductRecommendationsProps) {
  const groups = getProductRecommendations(input);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section className="space-y-5">
      <div>
        <h3 className="text-2xl font-semibold text-ink">Produktforslag</h3>
        <p className="mt-2 text-sm text-stone-600">
          Dette er merkede eksempelplasser. Bytt dem ut med ekte, kontrollerte produkter før publisering.
        </p>
      </div>

      <div className="space-y-6">
        {groups.map((group) => (
          <section key={`${group.category}-${group.use}`}>
            <h4 className="text-lg font-semibold text-ink">{group.title}</h4>
            <div className="mt-3 grid gap-4 lg:grid-cols-3">
              {group.products.map(({ label, product }) => (
                <article key={`${group.category}-${group.use}-${label}-${product.id}`} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rosewood-700">{label}</p>
                  <h5 className="mt-2 text-lg font-semibold text-ink">{product.name}</h5>
                  <p className="mt-2 text-sm text-stone-600">{product.description}</p>
                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500">Pris</dt>
                      <dd className="font-semibold text-ink">{formatCurrency(product.price)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500">Volum</dt>
                      <dd className="font-semibold text-ink">{product.volume}</dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">Passer til</dt>
                      <dd className="mt-1 text-stone-700">{product.pairsWith}</dd>
                    </div>
                  </dl>
                  <a
                    href={product.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
                  >
                    Se produkt <ExternalLink className="h-4 w-4" />
                  </a>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
