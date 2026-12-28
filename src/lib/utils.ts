import { clsx, type ClassValue } from "clsx";
import { format, isValid, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatResourceDate(dateString: string): string {
  if (!dateString || dateString === "Unknown") return "";
  const date = parseISO(dateString);
  return isValid(date) ? format(date, "MMMM d, yyyy") : "";
}

export function formatStarCount(stars: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(stars);
}
