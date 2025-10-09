import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toDecimal(percentage: number | undefined): number {
  if (!percentage) return 0;
  return Number((percentage / 100).toFixed(4));
}

export function toPercentage(decimal: number | undefined): number {
  if (!decimal) return 0;
  return Number((decimal * 100).toFixed(2));
}
