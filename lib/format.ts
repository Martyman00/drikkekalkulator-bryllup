import type { QuantityUnit } from "@/types/calculator";

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("nb-NO", {
    style: "currency",
    currency: "NOK",
    maximumFractionDigits: 0
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("nb-NO", {
    maximumFractionDigits: 1
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatQuantity(value: number, unit: QuantityUnit) {
  const number = unit === "liter" ? formatNumber(value) : new Intl.NumberFormat("nb-NO").format(value);
  return `${number} ${unit}`;
}
