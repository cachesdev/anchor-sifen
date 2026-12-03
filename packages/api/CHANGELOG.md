# @anchorsoft/sifen

## 0.8.0

### Minor Changes

- dbdd53c: Alinea tipos, lecturas de respuestas y ejemplos con el XSD y el Manual Técnico.

  Cambios incompatibles:
  - `departamentoSalida`, `ciudadSalida` y `polizaSeguros` pasan a ser obligatorios, como en el XSD.
  - `codigoContratacionDNCP` pasa de `number` a `string` (E827 es alfanumérico).
  - `tipoDocumentoImpreso` ya no incluye el valor 5, que NT-010 quitó de H009.
  - `ci` es opcional en el certificado cargado y `extractCI` devuelve `undefined` cuando el certificado no trae CI.

  Correcciones:
  - Un evento "Aprobado con observación" se devuelve como éxito, con su número de transacción y sus observaciones.
  - `consultaLote` informa el código de SIFEN (0360, 0361) cuando `dFecProc` viene vacío.
  - Un certificado de persona jurídica sin CI en el sujeto se puede cargar.
  - La descripción de la moneda se recorta a los 20 caracteres que admite el XSD.
  - `generateCDC` descarta el dígito verificador si `rucEmisor` lo trae.
  - El QR completa `IdCSC` a 4 dígitos.
  - El ejemplo de factura del README y de `usage.ts` genera un DE válido: usa el código `'PYG'`, un número de documento de 7 dígitos, tipo de transacción y pago.

- 7928fb9: Corrige 13 casos en los que SIFEN rechazaba el DE o la consulta. Cada uno se reprodujo contra el ambiente de pruebas.

  Cambios incompatibles:
  - `partidaArancelaria`, `ncm`, `codigoGtinProducto` y `codigoGtinPaquete` pasan de `number` a `string`, para conservar los ceros a la izquierda.
  - En los tipos raw, `dNumTim`, `dNTimDI`, `dNumCons`, `dEntCont`, `dAnoCont`, `dSecCont`, `dParAranc`, `dNCM`, `dGtin` y `dGtinPq` pasan a `string`, y `parseDEXML` los devuelve sin convertir.
  - El departamento y el distrito del receptor se informan como `cDepRec` y `cDisRec` (antes `dDepRec` y `dDisRec`).
  - `normalizeControlId` rechaza el valor `0`.

  Correcciones:
  - Subtotales en cero: `dSubExe`, `dSubExo`, `dSub5`, `dSub10`, `dIVA5`, `dIVA10`, `dTotIVA`, `dBaseGrav5`, `dBaseGrav10`, `dTBasGraIVA`, `dTotalGs` y `dTotOpeGs` se informan cuando aplican, también con valor cero (errores 2352, 2356, 2366, 2372 y 1857).
  - `dCantProSer` admite hasta 8 decimales (NT-023) y los totales se calculan con la cantidad informada (error 1859).
  - Las fechas sin hora, como `new Date('2025-12-11')`, conservan su día (error 1107 en `dFeIniT`).
  - `generateCDC` toma el día de emisión en hora de Paraguay, y `parseCDC` devuelve la medianoche de Paraguay (error 1000).
  - Textos de `dDesAfecIVA` para exonerado y gravado parcial, `dDesTipTra` para operación mixta y `dDesUniMed` para la unidad 79, según NT-010 y el XSD.
  - Los códigos "Otro" aceptan la descripción del emisor en campos nuevos: `descripcionTipoDocumentoIdentidadReceptor`, `descripcionTipoDocumentoIdentidadResponsableDE`, `descripcionIndicadorPresencia`, `descripcionTipoPago`, `descripcionDenominacionTarjeta`, `descripcionCaracteristicasCarga` y `descripcionTipoDocumentoReceptor` en la nominación.
  - Los campos de tamaño exacto se completan con ceros a la izquierda: `dNumTim`, `dNumCheq`, `dNTimDI`, `dNumCons`, los códigos de `gCompPub` y el establecimiento, punto y rango de la inutilización.
  - Un string vacío o en blanco queda sin tag en el XML.
  - `consultaRUC` envía el RUC sin dígito verificador.

## 0.7.1

### Patch Changes

- df17fd5: Informa `dDescGloItem` en cada ítem cuando hay descuento global (F010 > 0), también cuando el valor es cero. Antes se omitía en ítems con precio cero y SIFEN rechazaba el DE con el error 1860.

## 0.7.0

### Minor Changes

- 1b3c17c: Agregar builders publicos para notas de credito y debito electronicas.

## 0.6.3

### Patch Changes

- b529878: Reparar calculos de IVA

## 0.6.2

### Patch Changes

- 49a5ce4: Corrige generación, firma y lectura de eventos SIFEN.

## 0.6.1

### Patch Changes

- fccf3f7: exportar tipos SOAP

## 0.6.0

### Minor Changes

- 2143994: Exponer XML por evento en RegistroEvento

## 0.5.0

### Minor Changes

- b9a053c: Hack temporal para obtener digest value de enviarEvento

## 0.4.0

### Minor Changes

- 2bcc961: Implementar tipado de respuesta en consultaDE
- 83be957: Implementar enviarEvento tipado

### Patch Changes

- 83be957: Tipar enums en raw evento, agregar docstrings

## 0.3.0

### Minor Changes

- 613b1a4: Exportar helpers de QR y BigJS

## 0.2.0

### Minor Changes

- 4e1538b: Implementar parseador reverso de XML a raw y clean
- 93752b5: Implementar mappers reversos raw -> clean

## 0.1.4

### Patch Changes

- c79b8f5: Reparar tipos siguiendo MT

## 0.1.3

### Patch Changes

- 03cf73b: Reparar WSDL faltante en bundle

## 0.1.2

### Patch Changes

- b64a949: Agregar licencia
