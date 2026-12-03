---
"@anchorsoft/sifen": minor
---

Corrige 13 casos en los que SIFEN rechazaba el DE o la consulta. Cada uno se reprodujo contra el ambiente de pruebas.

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
