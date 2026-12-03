import { DateTime } from 'luxon';
import { calcularDv, extraerRuc } from './ruc';

const ZONA_PARAGUAY = 'America/Asuncion';

/**
 * Genera un numero de 9 digitos enteros criptograficamente aleatorio.
 * Segun MT v150, p. 62, campo B004 (dCodSeg).
 */
export function generateCodigoSeguridad(): number {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return (buffer[0]! % 900_000_000) + 100_000_000;
}

export interface CDCFields {
  /** C002 — iTiDE */
  tipoDocumento: number;
  /** D101 — dRucEm */
  rucEmisor: string;
  /** D102 — dDVEmi */
  dvEmisor: number;
  /** C005 — dEst */
  establecimiento: string;
  /** C006 — dPunExp */
  puntoExpedicion: string;
  /** C007 — dNumDoc */
  numeroDocumento: string;
  /** D103 — iTipCont */
  tipoContribuyente: number;
  /** D002 — dFeEmiDE */
  fechaEmision: Date;
  /** B002 — iTipEmi */
  tipoEmision: number;
  /** B004 — dCodSeg */
  codigoSeguridad?: number;
}

// El CDC lleva el día de dFeEmiDE, que se informa en hora de Paraguay (error 1000 si difieren).
function toAAAAMMDD(fecha: Date): string {
  return DateTime.fromJSDate(fecha, { zone: ZONA_PARAGUAY }).toFormat('yyyyMMdd');
}

export function generateCDC(input: CDCFields): string {
  const codSeg = input.codigoSeguridad ?? generateCodigoSeguridad();

  const base =
    String(input.tipoDocumento).padStart(2, '0') +
    extraerRuc(input.rucEmisor).padStart(8, '0') +
    String(input.dvEmisor).padStart(1, '0') +
    String(input.establecimiento).padStart(3, '0') +
    String(input.puntoExpedicion).padStart(3, '0') +
    String(input.numeroDocumento).padStart(7, '0') +
    String(input.tipoContribuyente).padStart(1, '0') +
    toAAAAMMDD(input.fechaEmision) +
    String(input.tipoEmision).padStart(1, '0') +
    String(codSeg).padStart(9, '0');

  const dv = calcularDv(base);
  return base + String(dv);
}

export function parseCDC(cdc: string): Required<CDCFields> {
  if (cdc.length !== 44) {
    throw new Error(`CDC invalido: se esperaban 44 caracteres, se recibieron ${cdc.length}.`);
  }

  const fechaEmision = DateTime.fromFormat(cdc.slice(25, 33), 'yyyyMMdd', {
    zone: ZONA_PARAGUAY
  }).toJSDate();

  return {
    tipoDocumento: Number(cdc.slice(0, 2)),
    rucEmisor: cdc.slice(2, 10),
    dvEmisor: Number(cdc[10]),
    establecimiento: cdc.slice(11, 14),
    puntoExpedicion: cdc.slice(14, 17),
    numeroDocumento: cdc.slice(17, 24),
    tipoContribuyente: Number(cdc[24]),
    fechaEmision,
    tipoEmision: Number(cdc[33]),
    codigoSeguridad: Number(cdc.slice(34, 43))
  };
}
