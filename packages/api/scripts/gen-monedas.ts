import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { create } from 'xmlbuilder2';

type XMLTextNode = {
  textContent: string | null;
};

type XMLEnumerationNode = {
  getAttribute: (name: string) => string | null;
  getElementsByTagName: (name: string) => ArrayLike<XMLTextNode>;
};

type XMLRootNode = {
  getElementsByTagName: (name: string) => ArrayLike<XMLEnumerationNode>;
};

const xsdPath = resolve(process.cwd(), 'xsd/Monedas_v150.xsd');
const outputPath = resolve(process.cwd(), 'src/gen/monedas.ts');

const xsd = readFileSync(xsdPath, 'utf8');
const rootNode = create(xsd).root().node as unknown as XMLRootNode;

const enumerationNodes = Array.from(rootNode.getElementsByTagName('xs:enumeration'));
const entries: Array<{ code: string; name: string }> = [];

for (const enumerationNode of enumerationNodes) {
  const code = enumerationNode.getAttribute('value')?.trim();
  const codeNameNode = enumerationNode.getElementsByTagName('CodeName')[0];
  const name = codeNameNode?.textContent?.replace(/\s+/g, ' ').trim();

  if (!code || !name) {
    continue;
  }

  entries.push({ code, name });
}

if (entries.length === 0) {
  throw new Error(`No se encontraron entradas ISO 4217 en ${xsdPath}`);
}

const seen = new Set<string>();
for (const { code } of entries) {
  if (seen.has(code)) {
    throw new Error(`Codigo ISO 4217 duplicado en XSD: ${code}`);
  }
  seen.add(code);
}

const lines: string[] = [];

lines.push('/**');
lines.push(' * Descripción de cada código de moneda ISO 4217, en base a Monedas_v150.xsd.');
lines.push(" * Los campos de moneda, como `monedaOperacion`, reciben el código: 'PYG'.");
lines.push(' */');
lines.push("import type { ValueOf } from 'type-fest';");
lines.push('');
lines.push('export const codigoMoneda = {');

for (const { code, name } of entries) {
  lines.push(`  ${code}: ${JSON.stringify(name)},`);
}

lines.push('} as const;');
lines.push('');
lines.push('export type CodigoMoneda = keyof typeof codigoMoneda;');
lines.push('export type DescripcionCodigoMoneda = ValueOf<typeof codigoMoneda>;');
lines.push('');

writeFileSync(outputPath, lines.join('\n'), 'utf8');

process.stdout.write(`Generado ${outputPath} con ${entries.length} entradas de ${xsdPath}\n`);
