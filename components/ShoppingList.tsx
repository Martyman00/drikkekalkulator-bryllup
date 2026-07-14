"use client";

import { useMemo, useState } from "react";
import { Clipboard, Download, Printer } from "lucide-react";
import { buildShoppingCsv, buildShoppingText } from "@/lib/exporters";
import { formatCurrency, formatQuantity } from "@/lib/format";
import type { CalculationResult } from "@/types/calculator";

interface ShoppingListProps {
  result: CalculationResult;
}

export function ShoppingList({ result }: ShoppingListProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [copyMessage, setCopyMessage] = useState("");
  const shoppingText = useMemo(() => buildShoppingText(result.items), [result.items]);

  const copyList = async () => {
    try {
      await navigator.clipboard.writeText(shoppingText);
      setCopyMessage("Handlelisten er kopiert.");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shoppingText;
      textarea.setAttribute("readonly", "true");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setCopyMessage(copied ? "Handlelisten er kopiert." : "Kopiering ble blokkert av nettleseren.");
    }
    window.setTimeout(() => setCopyMessage(""), 2500);
  };

  const downloadCsv = () => {
    const blob = new Blob([buildShoppingCsv(result.items)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bryllup-handleliste.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold text-ink">Ferdig handleliste</h3>
          <p className="mt-2 text-sm text-stone-600">Kryss av underveis, kopier listen, skriv den ut eller last den ned som CSV.</p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button type="button" onClick={copyList} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
            <Clipboard className="h-4 w-4" /> Kopier
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-ink">
            <Printer className="h-4 w-4" /> Skriv ut / lagre som PDF
          </button>
          <button type="button" onClick={downloadCsv} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-rosewood-600 px-4 py-2 text-sm font-semibold text-white">
            <Download className="h-4 w-4" /> Last ned CSV
          </button>
        </div>
      </div>

      {copyMessage ? <p className="no-print mt-4 text-sm font-semibold text-rosewood-700">{copyMessage}</p> : null}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-y-2 text-left text-sm">
          <thead>
            <tr className="text-stone-500">
              <th className="px-3 py-2">Kjøpt</th>
              <th className="px-3 py-2">Kategori</th>
              <th className="px-3 py-2">Produkt</th>
              <th className="px-3 py-2">Anbefalt</th>
              <th className="px-3 py-2">Sikkerhetsmargin</th>
              <th className="px-3 py-2">Pris per enhet</th>
              <th className="px-3 py-2">Totalpris</th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((item) => (
              <tr key={item.id} className="rounded-xl bg-porcelain">
                <td className="rounded-l-xl px-3 py-3">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[item.id])}
                    onChange={(event) => setChecked({ ...checked, [item.id]: event.target.checked })}
                    className="h-5 w-5 rounded border-stone-300 accent-rosewood-600"
                    aria-label={`Merk ${item.product} som kjøpt`}
                  />
                </td>
                <td className="px-3 py-3 font-medium text-stone-700">{item.category}</td>
                <td className="px-3 py-3 font-semibold text-ink">{item.product}</td>
                <td className="px-3 py-3">{formatQuantity(item.recommended, item.unit)}</td>
                <td className="px-3 py-3">{formatQuantity(item.safety, item.unit)}</td>
                <td className="px-3 py-3">{formatCurrency(item.unitPrice)}</td>
                <td className="rounded-r-xl px-3 py-3 font-semibold text-ink">{formatCurrency(item.estimatedPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
