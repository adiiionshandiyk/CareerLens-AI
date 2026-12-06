import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(value: number | undefined | null): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  // Support either 0..1 or 0..100 backend scales without altering 0..100 values
  const normalized = value > 0 && value <= 1 ? value * 100 : value;
  return Math.round(normalized);
}
