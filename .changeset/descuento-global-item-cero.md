---
'@anchorsoft/sifen': patch
---

Informa `dDescGloItem` en cada ítem cuando hay descuento global (F010 > 0), también cuando el valor es cero. Antes se omitía en ítems con precio cero y SIFEN rechazaba el DE con el error 1860.
