# @anchorsoft/sifen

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
