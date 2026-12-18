#!/usr/bin/env node
// Compara la hoja de estilos compilada con una hoja de referencia sin compilar.
// La referencia pasa por el mismo minificador que usa la compilación (Lightning CSS,
// incluido con Vite) y luego se comparan ambas regla por regla.
// Uso: node tools/parity/css.mjs <referencia/style.css> [hoja compilada]
// Sin el segundo argumento, usa la hoja enlazada en dist/index.html.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';

const [baselinePath, builtArg] = process.argv.slice(2);
if (!baselinePath) {
  console.error('Uso: node tools/parity/css.mjs <referencia/style.css> [hoja compilada]');
  process.exit(2);
}
function read(path) {
  try { return readFileSync(path, 'utf8'); }
  catch (error) { console.error(`No se pudo leer ${path}: ${error.message}`); process.exit(2); }
}
let builtPath = builtArg;
if (!builtPath) {
  const href = /<link rel="stylesheet" href="\/([^"]+\.css)"/.exec(read('dist/index.html'))?.[1];
  if (!href) { console.error('dist/index.html no enlaza ninguna hoja de estilos'); process.exit(2); }
  builtPath = 'dist/' + href;
}
const require = createRequire(import.meta.url);
const {transform} = createRequire(require.resolve('vite'))('lightningcss');

// The old stylesheet used document-relative URLs (media/x.woff); the new one uses
// root-absolute URLs (/media/x.woff). Both resolve to the same file from "/".
const baseline = read(baselinePath).replace(/url\((['"]?)(?![a-z][a-z0-9+.-]*:|\/|#)/gi, 'url($1/');
const expected = transform({filename: 'style.css', code: Buffer.from(baseline), minify: true}).code.toString();
const built = read(builtPath);

// Split at top-level rule ends so each line is one rule or one complete at-rule block.
function rules(css) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) { out.push(css.slice(start, i + 1).trim()); start = i + 1; }
  }
  const rest = css.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}
const a = rules(expected), b = rules(built);
const mismatches = [];
for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) mismatches.push(i);
if (!mismatches.length) {
  console.log(`CSS: iguales (${a.length} reglas de primer nivel, ${built.length} bytes)`);
  process.exit(0);
}
console.log(`CSS: ${mismatches.length} reglas distintas (- referencia minificada, + compilado)`);
for (const i of mismatches.slice(0, 10)) console.log(`  regla ${i + 1}\n- ${a[i] ?? '(ninguna)'}\n+ ${b[i] ?? '(ninguna)'}`);
process.exit(1);
