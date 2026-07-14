import { formatCurrency, formatQuantity } from "@/lib/format";
import type { QuantityResult } from "@/types/calculator";

function csvEscape(value: string | number) {
  const text = String(value);
  if (/[",\n;]/.test(text)) {
    return `"${text.replaceAll("\"", "\"\"")}"`;
  }
  return text;
}

export function buildShoppingText(items: QuantityResult[]) {
  return items
    .map((item) => {
      return `${item.category} - ${item.product}: anbefalt ${formatQuantity(item.recommended, item.unit)}, sikkerhetsmargin ${formatQuantity(item.safety, item.unit)}, ca. ${formatCurrency(item.estimatedPrice)}`;
    })
    .join("\n");
}

export function buildShoppingCsv(items: QuantityResult[]) {
  const header = [
    "kategori",
    "produkt eller drikketype",
    "minimum",
    "anbefalt mengde",
    "sikkerhetsmargin",
    "pris per enhet",
    "estimert totalpris"
  ];
  const rows = items.map((item) => [
    item.category,
    item.product,
    formatQuantity(item.minimum, item.unit),
    formatQuantity(item.recommended, item.unit),
    formatQuantity(item.safety, item.unit),
    item.unitPrice,
    item.estimatedPrice
  ]);

  return [header, ...rows]
    .map((row) => row.map(csvEscape).join(";"))
    .join("\n");
}
