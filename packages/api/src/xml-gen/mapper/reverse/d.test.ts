import { describe, expect, it } from 'vitest';
import { createEmisor, createReceptor } from '../../../test-utils/factories/base';
import { mapEmisorToRaw, mapReceptorToRaw } from '../d';
import { mapGDatRecToClean, mapGEmisToClean } from './d';

describe('mapper reverse — d', () => {
  describe('mapGEmisToClean', () => {
    it('mapea el RUC y DV del emisor como valores separados', () => {
      const raw = mapEmisorToRaw(
        createEmisor({ rucEmisor: '80001234-5', digitoVerificadorEmisor: 5 })
      );

      const clean = mapGEmisToClean(raw);

      expect(clean.rucEmisor).toBe('80001234');
      expect(clean.digitoVerificadorEmisor).toBe(5);
    });
  });

  describe('mapGDatRecToClean', () => {
    it('conserva la descripción que dio el emisor para un tipo de documento "Otro"', () => {
      const raw = mapReceptorToRaw(
        createReceptor({
          tipoDocumentoIdentidadReceptor: 9,
          descripcionTipoDocumentoIdentidadReceptor: 'Carnet consular'
        })
      );

      expect(mapGDatRecToClean(raw).descripcionTipoDocumentoIdentidadReceptor).toBe(
        'Carnet consular'
      );
    });

    it('no guarda la descripción de tabla de un tipo de documento conocido', () => {
      const raw = mapReceptorToRaw(createReceptor({ tipoDocumentoIdentidadReceptor: 1 }));

      expect(mapGDatRecToClean(raw).descripcionTipoDocumentoIdentidadReceptor).toBeUndefined();
    });
  });
});
