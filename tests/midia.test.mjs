// Toda foto de exercício precisa existir dentro do app (node tests/midia.test.mjs)
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
const c = {}; vm.createContext(c);
vm.runInContext(read('js/midia.js') + ';this.M=MIDIA;this.foto=fotoDe;', c); vm.runInContext(read('exercicios.js') + ';this.D=EXDEMO;', c);
let n = 0; const has = f => { assert.ok(!/^https?:/.test(f), 'foto externa: ' + f); assert.ok(fs.existsSync(new URL(f, root)), 'falta ' + f); n++; };
for (const id in c.D) for (const i of [0, 1]) has(`exercicios/${id.slice(2).replace(/[^a-z0-9-]/g, '')}/${i}.jpg`);
for (const id in c.M) if (c.M[id].f && !c.D[id]) for (let i = 0; i < Math.min(c.M[id].n || 1, 2); i++) has(c.foto(id, i));
console.log(`midia OK — ${n} fotos`);
