import { PracticeQuestion } from '../types/smartEra';

export type PracticeTemplate = (seq: number) => PracticeQuestion;

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function fmtDec(val: number, digits = 2): string {
  const rounded = Number(val.toFixed(digits));
  return String(rounded);
}

export function decAnswers(val: number, digits = 2): string[] {
  const s = fmtDec(val, digits);
  const comma = s.replace('.', ',');
  return s === comma ? [s] : [s, comma];
}
