import type { Big } from 'big.js';
import type { SubtotalesTotales } from '../../sifen/types/clean/f';
import type { GTotSub } from '../../sifen/types/raw/f';
import { optionalBigToFixed } from './helpers';

// El paso de derive deja sin definir los campos que no aplican. Un cero definido
// debe informarse: SIFEN lo exige cuando hay ítems de esa afectación (p. ej. 2352, 2356).
function presentBigToFixed(value: Big | undefined): string | undefined {
  return optionalBigToFixed(value, 8, { keepZero: true });
}

export function mapSubtotalesTotalesToRaw(data: SubtotalesTotales): GTotSub {
  return {
    dSubExe: presentBigToFixed(data.subtotalExenta),
    dSubExo: presentBigToFixed(data.subtotalExonerada),
    dSub5: presentBigToFixed(data.subtotalIva5),
    dSub10: presentBigToFixed(data.subtotalIva10),
    dTotOpe: data.totalBrutoOperacion.toFixed(8),
    dTotDesc: data.totalDescuentoParticular.toFixed(8),
    dTotDescGlotem: data.totalDescuentoGlobal.toFixed(8),
    dTotAntItem: data.totalAnticipoItem.toFixed(8),
    dTotAnt: data.totalAnticipoGlobal.toFixed(8),
    dPorcDescTotal: data.porcentajeDescuentoGlobal.toFixed(8),
    dDescTotal: data.totalDescuentosOperacion.toFixed(8),
    dAnticipo: data.totalAnticiposOperacion.toFixed(8),
    dRedon: data.redondeoOperacion.toFixed(4),
    dComi: optionalBigToFixed(data.comisionOperacion, 8),
    dTotGralOpe: data.totalNetoOperacion.toFixed(8),
    dIVA5: presentBigToFixed(data.liquidacionIva5),
    dIVA10: presentBigToFixed(data.liquidacionIva10),
    dLiqTotIVA5: optionalBigToFixed(data.liquidacionTotalIva5, 8),
    dLiqTotIVA10: optionalBigToFixed(data.liquidacionTotalIva10, 8),
    dIVAComi: optionalBigToFixed(data.liquidacionIvaComision, 8),
    dTotIVA: presentBigToFixed(data.liquidacionTotalIva),
    dBaseGrav5: presentBigToFixed(data.totalBaseGravada5),
    dBaseGrav10: presentBigToFixed(data.totalBaseGravada10),
    dTBasGraIVA: presentBigToFixed(data.totalBaseGravadaIva),
    dTotalGs: presentBigToFixed(data.totalOperacionGs)
  };
}
