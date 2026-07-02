import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

export function verdictColor(verdict: string): string {
  switch (verdict?.toUpperCase()) {
    case "VALID":
    case "VERIFIED":
      return "text-green-600";
    case "INVALID":
    case "UNVERIFIED":
      return "text-danger";
    case "PROBABLE":
    case "PARTIAL":
      return "text-warning";
    default:
      return "text-muted";
  }
}

export function verdictClass(verdict: string): string {
  switch (verdict?.toUpperCase()) {
    case "VALID":
    case "VERIFIED":
      return "verdict-valid";
    case "INVALID":
    case "UNVERIFIED":
      return "verdict-invalid";
    case "PROBABLE":
    case "PARTIAL":
      return "verdict-probable";
    default:
      return "text-muted text-xs font-mono";
  }
}
