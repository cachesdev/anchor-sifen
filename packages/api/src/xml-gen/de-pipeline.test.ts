import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DateTime } from 'luxon';
import { Big } from 'big.js';
import { prepareDE } from './de-pipeline';
import { facturaElectronicaSchema } from './schema/factura-electronica';
import { autofacturaElectronicaSchema } from './schema/autofactura-electronica';
import type { AutofacturaElectronicaInput } from '../sifen/types';
import {
  condicionOperacionEnum,
  formaAfectacionTributariaIVA,
  tipoConstancia,
  tipoDocumentoAsociado,
  tipoImpuestoAfectado,
  tipoTransaccion
} from '../sifen/types/enums';
import { codigoCiudad } from '../gen/ciudades';
import { codigoDepartamento } from '../gen/departamentos';
import {
  createDocumentoElectronicoAsociado,
  createFacturaElectronicaInput,
  createItemOperacion_Input,
  createOperacionComercial
} from '../test-utils/factories';

interface AutofacturaInputOptions {
  monedaOperacion?: string;
  comisionOperacion?: number;
}

function createAutofacturaElectronicaInput({
  monedaOperacion = 'PYG',
  comisionOperacion = 11000
}: AutofacturaInputOptions = {}): AutofacturaElectronicaInput {
  const base = createFacturaElectronicaInput();
  const usaPyg = monedaOperacion === 'PYG';
  const item = createItemOperacion_Input({ ivaItem: undefined });
  item.cantidadProductoServicio = 1;
  item.valorItem.precioUnitario = 100000;

  return {
    id_cdc: base.id_cdc,
    operacionDE: base.operacionDE,
    timbrado: base.timbrado,
    datosGeneralesOperacion: {
      ...base.datosGeneralesOperacion,
      operacionComercial: createOperacionComercial({
        tipoTransaccion: tipoTransaccion.CompraProductos,
        tipoImpuestoAfectado: tipoImpuestoAfectado.Renta,
        monedaOperacion,
        condicionTipoCambio: usaPyg ? undefined : 1,
        tipoCambioOperacion: usaPyg ? undefined : new Big(7300)
      })
    },
    datosEspecificosPorTipoDE: {
      autofacturaElectronica: {
        naturalezaVendedor: 1,
        tipoDocumentoIdentidadVendedor: 1,
        numeroDocumentoIdentidadVendedor: '1234567',
        nombreVendedor: 'Vendedor AFE',
        direccionVendedor: 'Calle AFE',
        numeroCasaVendedor: 0,
        departamentoVendedor: codigoDepartamento.Capital,
        ciudadVendedor: codigoCiudad.AsuncionDistrito,
        lugarTransaccion: 'Calle AFE',
        departamentoTransaccion: codigoDepartamento.Capital,
        ciudadTransaccion: codigoCiudad.AsuncionDistrito
      },
      condicionOperacion: {
        condicionOperacion: condicionOperacionEnum.Contado,
        pagoContadoEntregaInicial: []
      },
      itemsOperacion: [item],
      usosComerciales: undefined
    },
    subtotalesTotales: { comisionOperacion },
    camposUsoGeneral: undefined,
    camposDocumentoElectronicoAsociado: createDocumentoElectronicoAsociado({
      tipoDocumentoAsociado: tipoDocumentoAsociado.ConstanciaElectronica,
      tipoConstancia: tipoConstancia.ConstanciaNoContribuyente,
      numeroConstancia: 123,
      numeroControlConstancia: 'ABC123'
    })
  } as AutofacturaElectronicaInput;
}

interface ItemGravadoOptions {
  precioUnitario: number;
  cantidad?: number;
  tasaIva?: 5 | 10;
  descuento?: number;
}

function createItemGravado({
  precioUnitario,
  cantidad = 1,
  tasaIva = 10,
  descuento
}: ItemGravadoOptions) {
  const item = createItemOperacion_Input();
  item.cantidadProductoServicio = cantidad;
  item.valorItem.precioUnitario = precioUnitario;
  item.valorItem.valorRestaItem.descuentoParticularItem = descuento;
  item.ivaItem = {
    formaAfectacionTributariaIVA: formaAfectacionTributariaIVA.Gravado,
    proporcionGravadaIva: 100,
    tasaIva
  };
  return item;
}

describe('xml-gen — de-pipeline', () => {
  const frozenTime = new Date('2026-04-30T12:00:00Z');

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(frozenTime);
  });

  it('deriva todos los campos calculables y mapea a raw', () => {
    const input = createFacturaElectronicaInput();
    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    if (!result.success) throw result.error;

    const { raw, cdc } = result.value;

    // CDC preservado
    expect(cdc).toBe(input.id_cdc);

    // Fecha de firma en zona Asunción con hora congelada
    const expectedFirma = DateTime.fromJSDate(frozenTime, { zone: 'America/Asuncion' }).toFormat(
      "yyyy-MM-dd'T'HH:mm:ss"
    );
    expect(raw.dFecFirma).toBe(expectedFirma);

    // DV derivado del último dígito del CDC
    expect(raw.dDVId).toBe(Number.parseInt(cdc.slice(-1), 10));

    // Codigo de seguridad extraido del CDC, 9 digitos con padding
    expect(raw.gOpeDE.dCodSeg).toMatch(/^\d{9}$/);
    expect(Number(raw.gOpeDE.dCodSeg)).toBeGreaterThanOrEqual(1);

    // Timbrado con padding a la izquierda
    expect(raw.gTimb.dEst).toMatch(/^\d{3}$/);
    expect(raw.gTimb.dPunExp).toMatch(/^\d{3}$/);
    expect(raw.gTimb.dNumDoc).toMatch(/^\d{7}$/);

    // Items mapeados
    expect(raw.gDtipDE.gCamItem!.length).toBeGreaterThanOrEqual(1);

    // Subtotales calculados (no son cero)
    const sub = raw.gTotSub!;
    expect(Number.parseFloat(sub.dTotOpe)).toBeGreaterThan(0);
    expect(Number.parseFloat(sub.dTotGralOpe)).toBeGreaterThan(0);
  });

  it('informa dDescGloItem en cada ítem con descuento global, aunque sea cero', () => {
    const input = createFacturaElectronicaInput();
    input.datosEspecificosPorTipoDE.itemsOperacion = [0, 900000].map((precioUnitario) => {
      const item = createItemOperacion_Input();
      item.cantidadProductoServicio = 1;
      item.valorItem.precioUnitario = precioUnitario;
      return item;
    });
    input.subtotalesTotales = { porcentajeDescuentoGlobal: 10 };

    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    if (!result.success) throw result.error;

    const descuentos = result.value.raw.gDtipDE.gCamItem!.map(
      (item) => item.gValorItem!.gValorRestaItem.dDescGloItem
    );
    expect(descuentos).toEqual(['0.00000000', '90000.00000000']);
  });

  it('omite dDescGloItem sin descuento global', () => {
    const input = createFacturaElectronicaInput();

    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    if (!result.success) throw result.error;

    for (const item of result.value.raw.gDtipDE.gCamItem!) {
      expect(item.gValorItem!.gValorRestaItem.dDescGloItem).toBeUndefined();
    }
  });

  it('informa en cero los subtotales de una tasa cuyo único ítem está bonificado', () => {
    const input = createFacturaElectronicaInput();
    input.datosGeneralesOperacion.operacionComercial.tipoImpuestoAfectado =
      tipoImpuestoAfectado.IVA;
    input.datosEspecificosPorTipoDE.itemsOperacion = [
      createItemGravado({ precioUnitario: 100000, tasaIva: 10 }),
      createItemGravado({ precioUnitario: 20000, tasaIva: 5, descuento: 20000 })
    ];

    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    if (!result.success) throw result.error;

    expect(result.value.raw.gTotSub).toMatchObject({
      dSub5: '0.00000000',
      dIVA5: '0.00000000',
      dBaseGrav5: '0.00000000'
    });
  });

  it('calcula el total bruto del ítem con la cantidad de 8 decimales que informa', () => {
    const input = createFacturaElectronicaInput();
    input.datosEspecificosPorTipoDE.itemsOperacion = [
      createItemGravado({ precioUnitario: 100000, cantidad: 1.23456789 })
    ];

    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    if (!result.success) throw result.error;

    const [item] = result.value.raw.gDtipDE.gCamItem!;
    expect(item!.dCantProSer).toBe('1.23456789');
    expect(item!.gValorItem!.dTotBruOpeItem).toBe('123456.78900000');
  });

  it('informa la descripción que da el emisor para un tipo de documento "Otro"', () => {
    const input = createFacturaElectronicaInput();
    Object.assign(input.datosGeneralesOperacion.receptor, {
      tipoDocumentoIdentidadReceptor: 9,
      descripcionTipoDocumentoIdentidadReceptor: 'Carnet consular'
    });

    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    if (!result.success) throw result.error;

    expect(result.value.raw.gDatGralOpe.gDatRec.dDTipIDRec).toBe('Carnet consular');
  });

  it('retorna Err de negocio si AFE usa moneda distinta a PYG antes del mapeo XML', () => {
    const input = createAutofacturaElectronicaInput({ monedaOperacion: 'USD' });
    const result = prepareDE(input, autofacturaElectronicaSchema, 'AutofacturaElectronica');

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatchObject({
        name: 'XMLGenBusinessValidationError',
        issues: [expect.objectContaining({ id: 'D022' })]
      });
    }
  });

  it('mapea AFE PYG sin dTotalGs ni comision', () => {
    const input = createAutofacturaElectronicaInput({ monedaOperacion: 'PYG' });
    const result = prepareDE(input, autofacturaElectronicaSchema, 'AutofacturaElectronica');
    if (!result.success) throw result.error;

    const sub = result.value.raw.gTotSub!;
    expect(sub.dTotalGs).toBeUndefined();
    expect(sub.dComi).toBeUndefined();
    expect(sub.dIVAComi).toBeUndefined();
  });

  it('retorna Err si el CDC no es valido', () => {
    const input = createFacturaElectronicaInput({ id_cdc: 'INVALID-CDC' });
    const result = prepareDE(input, facturaElectronicaSchema, 'FacturaElectronica');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.name).toBe('XMLGenCalculationError');
    }
  });
});
