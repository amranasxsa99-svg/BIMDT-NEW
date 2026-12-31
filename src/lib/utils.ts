import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function calculateGPA(totalMarks: number): { grade: string; gpa: number } {
  if (totalMarks >= 90) return { grade: 'A+', gpa: 4.0 };
  if (totalMarks >= 80) return { grade: 'A', gpa: 3.7 };
  if (totalMarks >= 70) return { grade: 'B+', gpa: 3.3 };
  if (totalMarks >= 60) return { grade: 'B', gpa: 3.0 };
  if (totalMarks >= 50) return { grade: 'C', gpa: 2.0 };
  if (totalMarks >= 40) return { grade: 'D', gpa: 1.0 };
  return { grade: 'F', gpa: 0.0 };
}

export function getGradeColor(grade: string): string {
  switch (grade) {
    case 'A+':
    case 'A':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
    case 'B+':
    case 'B':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
    case 'C':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
    case 'D':
    case 'F':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
    default:
      return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
  }
}

export { openCustomPrintWindow } from "./customPrintWindow";
export type { CustomPrintWindowOptions } from "./customPrintWindow";
