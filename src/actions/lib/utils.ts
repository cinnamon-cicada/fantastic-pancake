import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function now(): string {
  return new Date().toISOString()
}

/** Deep clone a value (safe for JSON-serialisable data) */
export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}
