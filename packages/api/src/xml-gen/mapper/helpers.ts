import type { Big } from 'big.js';
import { DateTime } from 'luxon';
import type { LiteralUnion } from 'type-fest';
import { codigoMoneda, type CodigoMoneda } from '../../gen/monedas';

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export function optionalBigToFixed(
  value: Big | undefined,
  decimalPlaces: number,
  opts?: { keepZero?: boolean }
): string | undefined {
  if (value === undefined) return undefined;
  if (!opts?.keepZero && value.eq(0)) return undefined;
  return value.toFixed(decimalPlaces);
}

/** Formatea con `minDecimals` y agrega más, hasta `maxDecimals`, solo si el valor los necesita. */
export function bigToFixedBetween(value: Big, minDecimals: number, maxDecimals: number): string {
  const rounded = value.round(maxDecimals);
  const decimals = rounded.toFixed().split('.')[1]?.length ?? 0;

  return rounded.toFixed(Math.max(minDecimals, decimals));
}

export function formatDate(value: Date, format: 'date' | 'date-time'): string;
export function formatDate(
  value: Date | undefined,
  format: 'date' | 'date-time'
): string | undefined;
export function formatDate(
  value: Date | undefined,
  format: 'date' | 'date-time'
): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const dt = DateTime.fromJSDate(value, { zone: 'America/Asuncion' });

  if (format === 'date') {
    // `new Date('2025-12-11')` es medianoche UTC, que en Paraguay todavía es el día 10.
    // Una medianoche UTC exacta se toma como fecha sin hora y conserva su día.
    const esFechaSinHora = value.getTime() % MS_POR_DIA === 0;
    const iso = (esFechaSinHora ? dt.toUTC() : dt).toISODate();
    if (iso === null) {
      throw new Error(`Fecha invalida: ${String(value)}`);
    }
    return iso;
  }

  return dt.toFormat("yyyy-MM-dd'T'HH:mm:ss");
}

/** MT v150, 7.2.2: los campos de tamaño exacto se completan con ceros a la izquierda. */
export function padZeros(value: string | number, length: number): string;
export function padZeros(value: string | number | undefined, length: number): string | undefined;
export function padZeros(value: string | number | undefined, length: number): string | undefined {
  return value !== undefined ? String(value).padStart(length, '0') : undefined;
}

/**
 * Descripción de un código con opción "Otro". Para ese código SIFEN espera el texto
 * que da el emisor; los demás usan la descripción fija de la tabla.
 */
export function descripcionOtro<Descripcion extends string>(
  esOtro: boolean,
  descripcionEmisor: string | undefined,
  descripcionTabla: Descripcion
): LiteralUnion<Descripcion, string> {
  return esOtro && descripcionEmisor !== undefined ? descripcionEmisor : descripcionTabla;
}

/** D016, E610 y E654: el XSD admite hasta 20 caracteres en la descripción de la moneda. */
export function descripcionMoneda(codigo: CodigoMoneda): string {
  return codigoMoneda[codigo].slice(0, 20);
}

export function optionalMapper<T, R>(mapper: (value: T) => R, value: T | undefined): R | undefined {
  return value !== undefined ? mapper(value) : undefined;
}
