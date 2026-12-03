import type { DocumentoElectronicoAsociado } from '../../sifen/types/clean/h';
import {
  descripcionTipoConstancia,
  descripcionTipoDocumentoAsociado,
  descripcionTipoDocumentoImpreso
} from '../../sifen/types/enums';
import type { GCamDEAsoc } from '../../sifen/types/raw/h';
import { asLiteral } from '../../sifen/types/union';
import { formatDate, padZeros } from './helpers';

export function mapDocumentoElectronicoAsociadoToRaw(
  data: DocumentoElectronicoAsociado
): GCamDEAsoc {
  const tipoDocumentoAsociado = asLiteral(data.tipoDocumentoAsociado);
  const tipoDocumentoImpreso = asLiteral(data.tipoDocumentoImpreso);
  const tipoConstancia = asLiteral(data.tipoConstancia);

  return {
    iTipDocAso: tipoDocumentoAsociado,
    dDesTipDocAso: descripcionTipoDocumentoAsociado[tipoDocumentoAsociado],
    dCdCDERef: data.cdcDocumentoReferenciado,
    dNTimDI: padZeros(data.numeroTimbradoDocumentoImpreso, 8),
    dEstDocAso: padZeros(data.establecimiento, 3),
    dPExpDocAso: padZeros(data.puntoExpedicion, 3),
    dNumDocAso: padZeros(data.numeroDocumento, 7),
    iTipoDocAso: tipoDocumentoImpreso,
    dDTipoDocAso:
      tipoDocumentoImpreso !== undefined
        ? descripcionTipoDocumentoImpreso[tipoDocumentoImpreso]
        : undefined,
    dFecEmiDI: formatDate(data.fechaEmisionDocumentoImpreso, 'date'),
    dNumComRet: data.numeroComprobanteRetencion,
    dNumResCF: data.numeroResolucionCreditoFiscal,
    iTipCons: tipoConstancia,
    dDesTipCons:
      tipoConstancia !== undefined ? descripcionTipoConstancia[tipoConstancia] : undefined,
    dNumCons: padZeros(data.numeroConstancia, 11),
    dNumControl: data.numeroControlConstancia,
    dRucFus: data.rucFusionado
  };
}
