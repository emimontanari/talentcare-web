#!/usr/bin/env node
// Compara el HTML compilado con una copia de referencia del sitio anterior.
// Uso: node tools/parity/compare.mjs <referencia/index.html> [dist/index.html]
// Sale con 0 si el marcado coincide, 1 si hay diferencias y 2 si falta un archivo.
import {readFileSync} from 'node:fs';

const [baselinePath, builtPath = 'dist/index.html'] = process.argv.slice(2);
if (!baselinePath) {
  console.error('Uso: node tools/parity/compare.mjs <referencia/index.html> [dist/index.html]');
  process.exit(2);
}
function read(path) {
  try { return readFileSync(path, 'utf8'); }
  catch (error) { console.error(`No se pudo leer ${path}: ${error.message}`); process.exit(2); }
}

const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
const RAW = new Set(['script','style','textarea','title']);
const URL_ATTRS = new Set(['src','href']);
const ENTITIES = {amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:' '};

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] === '#') return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10));
    return ENTITIES[name.toLowerCase()] ?? match;
  });
}
// The old page used document-relative asset URLs (media/x.webp); the new one uses
// root-absolute URLs (/media/x.webp). Both resolve to the same file from "/".
function url(value) {
  return /^(#|\/|[a-z][a-z0-9+.-]*:)/i.test(value) ? value : '/' + value;
}
function attributes(source) {
  const list = [];
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const [, rawName, dq, sq, bare] of source.matchAll(pattern)) {
    const name = rawName.toLowerCase();
    let value = decode(dq ?? sq ?? bare ?? '');
    if (URL_ATTRS.has(name)) value = url(value);
    list.push([name, value]);
  }
  return list;
}
function tokenize(html) {
  const tokens = [];
  const text = value => {
    const collapsed = decode(value).replace(/[ \t\n\r\f]+/g, ' ');
    if (collapsed) tokens.push({kind: 'text', value: collapsed});
  };
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) { text(html.slice(i)); break; }
    text(html.slice(i, lt));
    if (html.startsWith('<!--', lt)) { i = html.indexOf('-->', lt) + 3; continue; }
    if (html.startsWith('<!', lt)) { i = html.indexOf('>', lt) + 1; continue; }
    const match = /^<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/.exec(html.slice(lt));
    if (!match) { text('<'); i = lt + 1; continue; }
    const [whole, closing, rawName, rawAttrs, selfClosing] = match;
    const name = rawName.toLowerCase();
    i = lt + whole.length;
    if (closing) { if (!VOID.has(name)) tokens.push({kind: 'end', name}); continue; }
    tokens.push({kind: 'start', name, attrs: attributes(rawAttrs)});
    if (VOID.has(name)) continue;
    if (selfClosing) { tokens.push({kind: 'end', name}); continue; }
    if (RAW.has(name)) {
      const end = html.toLowerCase().indexOf(`</${name}`, i);
      text(html.slice(i, end < 0 ? html.length : end));
      i = end < 0 ? html.length : end;
    }
  }
  while (tokens[0]?.kind === 'text' && tokens[0].value === ' ') tokens.shift();
  while (tokens.at(-1)?.kind === 'text' && tokens.at(-1).value === ' ') tokens.pop();
  return tokens;
}
function show(token) {
  if (token.kind === 'text') return JSON.stringify(token.value);
  if (token.kind === 'end') return `</${token.name}>`;
  return `<${token.name}${token.attrs.map(([n, v]) => ` ${n}="${v}"`).join('')}>`;
}
function section(html, name) {
  const match = new RegExp(`<${name}[^>]*>([\\s\\S]*)</${name}>`, 'i').exec(html);
  return match ? match[1] : null;
}
// Tags that are expected to differ: the old stylesheet, scripts and favicon versus
// the hashed bundles Astro emits. They are reported, not compared.
function expectedHeadTag(token, tokens, index) {
  const rel = token.attrs?.find(([n]) => n === 'rel')?.[1];
  if (token.kind === 'start' && token.name === 'link' && ['stylesheet','icon','modulepreload'].includes(rel)) return 1;
  if (token.kind === 'start' && (token.name === 'script' || token.name === 'style')) {
    let end = index + 1;
    while (end < tokens.length && !(tokens[end].kind === 'end' && tokens[end].name === token.name)) end++;
    return end - index + 1;
  }
  return 0;
}
function splitHead(tokens) {
  const kept = [], dropped = [];
  for (let i = 0; i < tokens.length;) {
    const span = expectedHeadTag(tokens[i], tokens, i);
    if (span) { dropped.push(show(tokens[i])); i += span; continue; }
    kept.push(tokens[i++]);
  }
  // Whitespace between <head> elements is never rendered, and Astro removes it.
  return {kept: kept.filter(t => !(t.kind === 'text' && t.value === ' ')), dropped};
}
function diff(a, b, context = 3) {
  const n = a.length, m = b.length;
  const lcs = Array.from({length: n + 1}, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { ops.push([' ', a[i], i, j]); i++; j++; }
    else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) { ops.push(['+', b[j], i, j]); j++; }
    else { ops.push(['-', a[i], i, j]); i++; }
  }
  const changed = ops.map((op, k) => op[0] !== ' ' ? k : -1).filter(k => k >= 0);
  const out = [];
  let last = -1;
  for (const k of changed) {
    const from = Math.max(k - context, last + 1);
    if (from > last + 1 && out.length) out.push('  ...');
    for (let x = from; x <= Math.min(k + context, ops.length - 1); x++) {
      if (x <= last) continue;
      const [sign, line, ai, bj] = ops[x];
      out.push(`${sign} [${sign === '+' ? 'b' + bj : 'a' + ai}] ${line}`);
      last = x;
    }
  }
  return {count: changed.length, text: out.join('\n')};
}
function compare(label, baseline, built) {
  const result = diff(baseline.map(show), built.map(show));
  if (!result.count) { console.log(`${label}: iguales (${baseline.length} nodos)`); return true; }
  console.log(`${label}: ${result.count} diferencias (- referencia, + compilado)\n${result.text}`);
  return false;
}

const baselineHtml = read(baselinePath), builtHtml = read(builtPath);
let ok = true;
for (const [path, html] of [[baselinePath, baselineHtml], [builtPath, builtHtml]]) {
  if (section(html, 'head') === null || section(html, 'body') === null) {
    console.error(`${path}: no se encontró <head> o <body>`);
    process.exit(1);
  }
}
const baseHead = splitHead(tokenize(section(baselineHtml, 'head')));
const builtHead = splitHead(tokenize(section(builtHtml, 'head')));
ok = compare('<head> sin estilos, scripts ni favicon', baseHead.kept, builtHead.kept) && ok;
console.log('  etiquetas omitidas en la referencia:', baseHead.dropped.join(' ') || 'ninguna');
console.log('  etiquetas omitidas en el compilado:', builtHead.dropped.join(' ') || 'ninguna');
ok = compare('<body>', tokenize(section(baselineHtml, 'body')), tokenize(section(builtHtml, 'body'))) && ok;
const htmlAttrs = html => show(tokenize(/<html[^>]*>/i.exec(html)?.[0] ?? '')[0] ?? {kind: 'text', value: ''});
if (htmlAttrs(baselineHtml) !== htmlAttrs(builtHtml)) {
  console.log(`<html>: ${htmlAttrs(baselineHtml)} != ${htmlAttrs(builtHtml)}`);
  ok = false;
}
process.exit(ok ? 0 : 1);
