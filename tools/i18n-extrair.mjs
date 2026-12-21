// Gera i18n/pt.json: catálogo dos textos em português que aparecem no app (base para as traduções).
// Uso: node tools/i18n-extrair.mjs        (reescreve i18n/pt.json)
//      node tools/i18n-extrair.mjs --faltam en   (lista os textos sem tradução no dicionário js/i18n/en.js)
import fs from 'node:fs'; import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), 'utf8');
const UI = ['js/app.js', 'js/rotina.js', 'js/series.js', 'js/importar.js', 'js/dieta.js', 'avaliacao.js', 'modelos.js', 'index.html'];

const looksText = s => /\p{L}{2}/u.test(s) && !/&&|\|\||','|^\)|[{}=;]|=>|\$\{|^\w+\(|\.\w+\(|^[a-z_]+[A-Z]\w*$|^[a-z0-9_-]+$|^#|^\.|^https?:|\.(js|css|png|jpg|json)$/.test(s);
const out = new Map(); // texto -> Set(arquivos)
const put = (s, f) => { s = s.replace(/\s+/g, ' ').trim(); if (s.length < 2 || !looksText(s)) return;
  for (const p of s.includes(' · ') ? [s, ...s.split(' · ')] : [s]) { const q = p.trim(); if (q.length < 2 || !looksText(q)) continue; if (!out.has(q)) out.set(q, new Set()); out.get(q).add(f) } };

for (const f of UI) {
  const s = read(f);
  for (const m of s.matchAll(/>([^<>`]*?)</g)) for (const part of m[1].split(/\$\{[^}]*\}/)) put(part, f); // texto entre tags
  for (const m of s.matchAll(/(?:placeholder|aria-label|title)="([^"$]+)"/g)) put(m[1], f);            // atributos visíveis
  for (const m of s.matchAll(/'((?:[^'\\\n]|\\.){2,})'/g)) { const t = m[1]; if (/\p{L}+\s+\p{L}/u.test(t) && !/[<>]/.test(t)) put(t, f) } // 'frases'
  for (const m of s.matchAll(/(?:toast|label|title|hdr)\(?\s*:?\s*'([^'\n]+)'/g)) put(m[1], f);         // toast('…'), label:'…'
}
// nomes do catálogo de exercícios, grupos e equipamentos
const ex = new Set();
{ const ctx = {}; vm.createContext(ctx); vm.runInContext(read('js/catalogo.js') + ';this.R=CATALOG_RAW', ctx);
  for (const l of ctx.R.split('\n')) { const [n, , g, e] = l.split('|'); for (const x of [n, g, e]) if (x && x.trim()) ex.add(x.trim()) } }

const ui = [...out.keys()].filter(k => !ex.has(k)).sort((a, b) => a.localeCompare(b, 'pt'));
const exs = [...ex].sort((a, b) => a.localeCompare(b, 'pt'));
const arg = process.argv.indexOf('--faltam');
if (arg > 0) {
  const lang = process.argv[arg + 1]; const ctx = { I18N: { add: (l, d, p) => { ctx.d = d; ctx.p = p || [] } } }; vm.createContext(ctx);
  vm.runInContext(read(`js/i18n/${lang}.js`), ctx);
  const miss = [...ui, ...exs].filter(k => !(k in ctx.d));
  console.log(`${lang}: ${[...ui, ...exs].length - miss.length} traduzidos, ${miss.length} sem tradução`); miss.forEach(x => console.log(' -', x));
} else {
  fs.mkdirSync(new URL('i18n/', root), { recursive: true });
  fs.writeFileSync(new URL('i18n/pt.json', root), JSON.stringify({ gerado: 'node tools/i18n-extrair.mjs', interface: ui, exercicios: exs }, null, 1) + '\n');
  console.log(`i18n/pt.json: ${ui.length} textos de interface, ${exs.length} nomes de exercícios/grupos/equipamentos`);
}
