import { Big } from 'big.js';

/** Recorta los strings de un objeto, en el lugar, y deja sin definir los que quedan vacíos. */
export function trimStrings(value: unknown): void {
  if (value === null || value === undefined) return;

  if (value instanceof Big || value instanceof Date) return;

  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        trimStrings(value[i]);
      }
    } else {
      for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
        if (typeof nestedValue === 'string') {
          // MT v150, 7.2.4: un campo sin valor no lleva tag. Un string vacío queda sin definir.
          (value as Record<string, unknown>)[key] = nestedValue.trim() || undefined;
        } else {
          trimStrings(nestedValue);
        }
      }
    }
  }
}
