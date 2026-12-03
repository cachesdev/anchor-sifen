---
"@anchorsoft/sifen": minor
---

Alinea tipos, lecturas de respuestas y ejemplos con el XSD y el Manual Técnico.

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
