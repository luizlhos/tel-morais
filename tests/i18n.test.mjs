// Testes do módulo de idiomas (node tests/i18n.test.mjs)
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = {}; vm.createContext(ctx);
const SRC = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
vm.runInContext(SRC + ';this.I=I18N', ctx);
const I = ctx.I; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// idioma efetivo (com os 5 idiomas)
ok(I.resolve('auto', ['de-DE', 'es-AR']) === 'es', 'Automático pega o primeiro idioma suportado');
ok(I.resolve('auto', ['de-DE']) === 'pt', 'sem idioma suportado fica em português');
ok(I.resolve('auto', []) === 'pt', 'sem idioma do aparelho fica em português');
ok(I.resolve('fr', ['en-US']) === 'fr', 'escolha salva vence o aparelho');
ok(I.resolve('xx', ['it']) === 'it', 'escolha inválida vira Automático');

// português não muda nada
ok(I.tr('Planos de treino', 'pt') === 'Planos de treino', 'pt devolve o original');

I.add('en', { 'Planos de treino': 'Training plans', 'Hoje': 'Today', 'finalizados': 'finished', 'Peito': 'Chest' },
  [['{n} em andamento', '{n} in progress'], ['{n} próximos', '{n} upcoming'], ['Treino de {x}', '{x} workout']]);
ok(I.tr('Planos de treino', 'en') === 'Training plans', 'texto exato');
ok(I.tr('  Hoje ', 'en') === '  Today ', 'mantém espaços das pontas');
ok(I.tr('Sem tradução', 'en') === 'Sem tradução', 'sem tradução fica em português');
ok(I.tr('3 em andamento', 'en') === '3 in progress', 'modelo com número');
ok(I.tr('1 em andamento · 2 próximos · 0 finalizados', 'en') === '1 in progress · 2 upcoming · 0 finalizados', 'trecho a trecho em " · " (só o que bate)');
ok(I.tr('Treino de Peito', 'en') === 'Chest workout', 'modelo com trecho traduzido dentro');
ok(I.tr('Treino de Pernas', 'en') === 'Pernas workout', 'trecho sem tradução fica como está');
ok(I.tr('12', 'en') === '12' && I.tr('—', 'en') === '—', 'números e símbolos não mudam');
I.lang = 'en'; ok(I.t('{n} em andamento', { n: 5 }) === '5 in progress', 't() com variável');
I.lang = 'pt'; ok(I.t('{n} em andamento', { n: 5 }) === '5 em andamento', 't() em português');

// dicionários reais: carregam, têm as telas principais e não quebram números
for (const l of ['en', 'es', 'fr', 'it']) {
  const c = {}; vm.createContext(c); vm.runInContext(SRC + ';this.I=I18N', c);
  vm.runInContext(fs.readFileSync(new URL(`../js/i18n/${l}.js`, import.meta.url), 'utf8'), c);
  const T = s => c.I.tr(s, l);
  ok(['Hoje', 'Treinos', 'Ajustes', 'Idioma', 'Salvar'].every(k => T(k) !== k || l === 'es' && ['Ajustes', 'Idioma'].includes(k)), l + ': menu e Ajustes traduzidos');
  ok((l === 'es' || T('Semana 2 de 8') !== 'Semana 2 de 8') && /2/.test(T('Semana 2 de 8')) && /8/.test(T('Semana 2 de 8')), l + ': modelo de semana mantém números');
  ok(T('Supino Reto com Barra') !== 'Supino Reto com Barra', l + ': nome de exercício do catálogo');
  ok(T('Treino A') !== 'Treino A' && T('Treino A').endsWith('A'), l + ': Treino A mantém a letra');
  ok(T('Minha anotação livre do coach') === 'Minha anotação livre do coach', l + ': texto livre fica como está');
}

// na tela (jsdom, se instalado)
let JSDOM = null; try { ({ JSDOM } = await import('jsdom')) } catch (e) { }
if (JSDOM) {
  const dom = new JSDOM('<!doctype html><body><main id="app"></main></body>', { runScripts: 'outside-only', url: 'https://x.test/' });
  const w = dom.window; w.localStorage.setItem('tm_lang', 'en');
  w.eval(SRC);
  w.I18N.add('en', { 'Ajustes': 'Settings', 'Buscar exercício…': 'Search exercise…', 'Salvar': 'Save' });
  await w.I18N.apply();
  w.document.getElementById('app').innerHTML = '<h1>Ajustes</h1><input placeholder="Buscar exercício…"><p data-notr>Salvar</p><button>Salvar</button>';
  await new Promise(r => setTimeout(r, 0));
  const a = w.document.getElementById('app');
  ok(a.querySelector('h1').textContent === 'Settings', 'tela: texto traduzido');
  ok(a.querySelector('input').placeholder === 'Search exercise…', 'tela: placeholder traduzido');
  ok(a.querySelector('p').textContent === 'Salvar', 'tela: data-notr não traduz');
  ok(a.querySelector('button').textContent === 'Save', 'tela: botão traduzido');
  ok(w.document.documentElement.lang === 'en', 'lang do documento');
  await w.I18N.set('pt'); a.innerHTML = '<h1>Ajustes</h1>'; await new Promise(r => setTimeout(r, 0));
  ok(a.querySelector('h1').textContent === 'Ajustes' && w.document.documentElement.lang === 'pt-BR', 'voltar ao português para de traduzir');
} else console.log('(jsdom não instalado: testes de tela pulados)');
console.log(`i18n: ${n} verificações ok`);
