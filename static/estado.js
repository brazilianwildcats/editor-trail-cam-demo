// Estado central da edição: as telas leem e escrevem aqui; o servidor recebe o resultado de itens()/textos().
import { join } from './util.js';
import { t, idioma, locale } from './i18n.js';

export const S = {
  pasta: null,        // resposta de /api/scan (records, species, pt, cameras, saved, max_len, end_len, zoom…)
  dir: '',
  cam: null,
  recs: [],           // um por registro: {file, key, dur, w, h, dt, night, sp, trechos[{a, b, zoom}], temp, tempSrc}
  showTemp: true,
  showRec: true,      // contador REC (tela 3)
  showMoon: true,     // fase da lua à noite (tela 3)
  showDays: true,     // aviso "X dias depois" quando muda o dia (tela 3)
  showEco: true,      // ficha ecológica: quando é ativa, o que come, peso (tela 3)
  rascunho: null,     // resposta de /api/drafts (timeline, end_off, total… e o rascunho dos textos)
  textos: null,       // textos revisados: {title, alts[], intro, notes, tags, hashtags, chapters{n:{on,name}}, caps{n:[pt,en]}}
  capa: null,         // capa livre: {file, t, lines[3], tx, ty, align, scale, night, cam{show,x,y,h,flip}}
  capaUrl: '',
  fimTxt: { edit: false, title: '', sub: '' },   // textos do encerramento (tela 4); vazio = padrão
  shorts: { on: true, end: { edit: false, l1: '', l2: '' }, endDur: 3, items: [] },   // endDur: segundos do texto final (mín. 3)   // tela 5: um Short por vídeo (1 a 5)
  sujoRegs: true,     // registros mudaram desde o último rascunho
  parou: '',          // arquivo do último registro aberto ou mudado na tela 3 ("Você parou aqui", 25/12/2026)
  etapa: 1,
};

// --- avisos de mudança (as telas se redesenham)
const ouvintes = {};
export const on = (ev, fn) => (ouvintes[ev] ||= []).push(fn);
export const emit = (ev, ...a) => (ouvintes[ev] || []).forEach((f) => f(...a));

export const caminho = (file) => join(S.dir, file);

// --- espécies: lista em português com o inglês entre [] (a etiqueta do vídeo continua em inglês + científico)
export function nomeEsp(k) {
  const [en, sci] = S.pasta.species[k];
  const pt = (S.pasta.pt || {})[sci], de = (S.pasta.de || {})[sci];   // alemão (08/12/2026): nome alemão [inglês]
  const nome = idioma() === 'en' ? en : idioma() === 'de' ? (de ? `${de} [${en}]` : en) : (pt ? `${pt} [${en}]` : `[${en}]`);
  return nome + (semPegada(sci) ? ' — ' + t('sem pegada') : '');   // 03/12/2026: sem pegada = sem selo
}
export const semPegada = (sci) => (S.pasta.sem_pegada || []).includes(sci);
// lista de espécies nova (depois de cadastrar uma): as escolhas dos registros continuam no mesmo animal
export function trocaEspecies(j) {
  const sci = S.recs.map((r) => (r.sp.startsWith('s:') ? S.pasta.species[+r.sp.slice(2)][1] : null));
  S.pasta.species = j.species; S.pasta.pt = j.pt; S.pasta.de = j.de || {}; S.pasta.sem_pegada = j.sem_pegada; S.pasta.fichas = j.fichas || {}; S.pasta.iucn_cad = j.iucn_cad || {}; S.pasta.minhas = j.minhas;
  S.recs.forEach((r, i) => { if (sci[i]) { const k = j.species.findIndex((s) => s[1] === sci[i]); r.sp = k >= 0 ? 's:' + k : ''; } });
}
// escolha do registro que não muda quando a lista de espécies muda: pelo nome científico (andamento salvo e Desfazer)
export const spGuardado = (c) => (c && c.startsWith('s:') ? 'sci:' + S.pasta.species[+c.slice(2)][1] : c);
export function spDeGuardado(c) {
  if (!c || !c.startsWith('sci:')) return c || '';
  const k = S.pasta.species.findIndex((s) => s[1] === c.slice(4));
  return k >= 0 ? 's:' + k : '';
}
export function ordemEsp() {
  const chave = (k) => nomeEsp(k).replace(/^\[/, '');
  return S.pasta.species.map((_, k) => k).sort((a, b) => chave(a).localeCompare(chave(b), locale()));
}
export function rotulo(r) {   // nome mostrado na tela para a escolha do registro
  if (!r.sp) return '';
  if (r.sp.startsWith('x:')) return t('Excluído');
  if (r.sp === 'p') return t('Pessoa');
  if (r.sp === 'u') return t('Animal não identificado');
  return nomeEsp(+r.sp.slice(2));
}

// --- carrega a pasta (com as escolhas salvas da última edição, se houver)
export function carregaPasta(j, dir) {
  S.pasta = j; S.dir = dir;
  const sv = j.saved || null;
  S.cam = (sv && sv.cam) || j.cam;
  const pd = j.paineis_padrao || {}, lig = (k) => (sv && k in sv ? sv[k] !== false : pd[k] !== false);   // edição salva > padrão da pessoa > ligado
  S.showTemp = lig('show_temp'); S.showRec = lig('show_rec'); S.showMoon = lig('show_moon'); S.showEco = lig('show_eco'); S.showDays = lig('show_days');
  S.recs = j.records.map((r) => ({ ...r, sp: '', trechos: [{ a: 0, b: Math.min(fimMax(r), j.max_len), zoom: null }], temp: '', tempSrc: '' }));
  if (sv) for (const it of sv.items || []) {
    const r = S.recs.find((x) => x.file === it.file); if (!r) continue;
    r.night = !!it.night;
    const segs = it.segments && it.segments.length ? it.segments : [{ start: it.start, end: it.end, zoom: it.zoom }];
    r.trechos = segs.map((s) => ({ a: s.start ?? 0, b: Math.min(fimMax(r), s.end ?? r.trechos[0].b), zoom: s.zoom || null }));
    ordena(r);
    if ('temp' in it) { r.temp = it.temp ?? ''; r.tempSrc = 'salva'; }
    if (it.exclude) r.sp = 'x:excluir';   // "pessoa"/"veado"/"sem animal" antigos = excluir
    else if (it.pessoa) r.sp = 'p';
    else if (it.species) { const k = j.species.findIndex((s) => s[0] === it.species[0] && s[1] === it.species[1]); r.sp = k >= 0 ? 's:' + k : ''; }
    else r.sp = 'u';
  }
  S.rascunho = null;
  S.textos = sv && sv.texts ? textosDeSalvos(sv.texts) : null;
  S.capa = sv && sv.texts && sv.texts.cover ? normCapa(sv.texts.cover) : null;
  const fe = (sv && sv.texts && sv.texts.ending) || {};
  S.fimTxt = { edit: !!(fe.title || fe.sub), title: fe.title || '', sub: fe.sub || '' };
  const ss = (sv && sv.shorts) || {};
  S.shorts = { on: ss.on !== false, endDur: Math.max(3, Math.round(+ss.end_dur || 3)), end: { edit: !!(ss.end && (ss.end[0] || ss.end[1])), l1: (ss.end && ss.end[0]) || '', l2: (ss.end && ss.end[1]) || '' },
    items: (ss.items || []).filter((x) => S.recs.some((r) => r.file === x.file)) };
  S.sujoRegs = true; S.parou = '';
}

// --- encerramento (regra de 30/11/2026): SEMPRE o último vídeo da ordem cronológica
// (excluído fica sempre de fora, inclusive do encerramento — igual a gerador.video_fim, 01/12/2026)
export function videoFim() {
  for (let k = S.recs.length - 1; k >= 0; k--) if (!S.recs[k].sp.startsWith('x:')) return S.recs[k];
  return S.recs[S.recs.length - 1];
}
// o encerramento é automático (12/12/2026): os últimos 13 s do último vídeo, com a foto mais nítida do fim (gerador.inicio_fim)
export function duracaoFim() {
  const r = videoFim(); if (!r) return 0;
  return Math.min(((S.pasta && S.pasta.end_bloco) || [13, 14])[0], r.dur - 0.1);
}

// --- validação e pacote para o servidor
export function pendencias() {
  const p = [];
  S.recs.forEach((r, i) => {
    if (!r.sp) p.push({ i, msg: t('Registro {n}: falta escolher o animal', { n: i + 1 }) });
    else if (!r.sp.startsWith('x:') && r.trechos.some((s) => s.b - s.a < 1)) p.push({ i, msg: t('Registro {n}: trecho curto demais', { n: i + 1 }) });
    else if (!r.sp.startsWith('x:') && sobrepostos(r)) p.push({ i, msg: t('Registro {n}: trechos se sobrepõem', { n: i + 1 }) });
    else if (String(r.temp).trim() && !/^-?\d{1,2}$/.test(String(r.temp).trim())) p.push({ i, msg: t('Registro {n}: temperatura inválida', { n: i + 1 }) });
  });
  if (S.recs.length && !S.recs.some((r) => r.sp && !r.sp.startsWith('x:'))) p.push({ i: -1, msg: t('Nenhum registro para editar') });
  return p;
}
export function itens() {
  return S.recs.map((r) => ({
    file: r.file, key: r.file.replace(/\.[^.]+$/, ''), night: !!r.night, start: +primeiro(r).a || 0, end: +primeiro(r).b || r.dur,
    temp: String(r.temp).trim() === '' ? null : +r.temp, zoom: primeiro(r).zoom || null,
    segments: ordenados(r).map((s) => ({ start: +s.a || 0, end: +s.b || r.dur, zoom: s.zoom || null })),   // vários trechos (30/11/2026)
    exclude: r.sp.startsWith('x:') ? r.sp.slice(2) : null,
    pessoa: r.sp === 'p',   // pessoa entra no vídeo, sem etiqueta (01/12/2026: o usuário decide)
    species: r.sp.startsWith('s:') ? S.pasta.species[+r.sp.slice(2)] : null,
  }));
}
export const pedidoBase = () => ({ dir: S.dir, cam: S.cam, items: itens(), });

// --- textos: formato da tela <-> formato do servidor
export function textosDeSalvos(t) {
  return {
    title: t.title || '', alts: t.alts || [], intro: t.intro || '', notes: t.notes || '', tags: t.tags || '', hashtags: t.hashtags || '',
    chapters: Object.fromEntries((t.chapters || []).map(([n, nm]) => [n, { on: true, name: nm }])),
    caps: Object.fromEntries((t.caps || []).map(([n, pt, en]) => [n, [pt || '', en || '']])),
    lang: t.lang || 'en',   // idioma dos textos (03/12/2026; os salvos antes eram em inglês)
    _salvo: true,
  };
}
export function textosParaServidor() {
  const T = S.textos, last = S.rascunho.timeline.length + 1;
  const chapters = [];
  for (let n = 1; n <= last; n++) { const c = T.chapters[n]; if (c && c.on && c.name.trim()) chapters.push([n, c.name.trim()]); }
  return {
    title: T.title.trim(), alts: T.alts.map((x) => x.trim()).filter(Boolean), intro: T.intro.trim(), notes: T.notes.trim(),
    tags: T.tags.trim(), hashtags: T.hashtags.trim(), chapters,
    caps: [],   // legendas retiradas (30/11/2026)
    cover: S.capa,
    ending: S.fimTxt.edit ? { title: S.fimTxt.title.trim(), sub: S.fimTxt.sub.trim() } : {},
  };
}
// capítulos ligados com o tempo no vídeo (o 1º sempre em 0:00)
export function temposCapitulos() {
  if (!S.rascunho || !S.textos) return [];
  const out = [], last = S.rascunho.timeline.length + 1;
  for (const r of S.rascunho.timeline) { const c = S.textos.chapters[r.n]; if (c && c.on) out.push([r.n, out.length ? r.off : 0, c.name]); }
  const c = S.textos.chapters[last]; if (c && c.on && S.rascunho.partes?.encerramento !== false) out.push([last, S.rascunho.end_off, c.name]);
  return out;
}
export function avisoCapitulos() {
  const c = temposCapitulos();
  if (!c.length) return t('sem capítulos');
  if (c.length < 3) return t('o YouTube só mostra capítulos quando há 3 ou mais');
  for (let k = 1; k < c.length; k++) if (c[k][1] - c[k - 1][1] < 10) return t('cada capítulo precisa de pelo menos 10 s');
  if (S.rascunho.total - c[c.length - 1][1] < 10) return t('o último capítulo precisa de pelo menos 10 s');
  return '';
}

// capa salva no formato antigo (l1, l2, side) -> capa livre
export function normCapa(c) {
  if (!c) return c;
  const lines = c.lines || [c.l1 || '', c.l2 || '', tvid('CAUGHT ON TRAIL CAM')];
  const k = c.cam || {};
  return { file: c.file, t: c.t || 0, night: !!c.night, lines, model: [2, 4, 5, 6, 9, 10, 11, 14, 15].includes(+c.model) ? +c.model : 2,
    texts: c.texts !== false, cammode: k.show === false ? 'none' : c.cammode || 'auto', when: c.when || null, temp: c.temp ?? null,
    cam: { corner: k.corner || 'auto', size: k.size || 'm', x: k.x ?? null, y: k.y ?? null } };
}

// --- trechos de um registro (vários trechos no mesmo vídeo; cada um vira um registro no vídeo, com corte seco)
// fim máximo de um trecho: último quadro do arquivo, arredondado para BAIXO (20,085 s -> 20,0 s)
export const fimMax = (r) => Math.floor((r.dur - 0.05) * 10) / 10;
// trecho marcado na janela do vídeo dura segundos inteiros (25/12/2026, pedido do usuário): o início fica onde a pessoa marcou e só o fim
// avança (2,3 a 12,5 = 10,2 s vira 2,3 a 13,3 = 11 s). Perto do fim do arquivo vai até o último quadro; se for encostar no trecho seguinte
// do mesmo vídeo, fica como marcado. Número escrito no quadro e Shorts não passam por aqui. O fim marcado de verdade é lembrado, para
// mudar o início depois não empurrar o fim mais uma vez.
const MARCADO = new WeakMap();
export function arredondaFim(r, s, fim) {
  const m = MARCADO.get(s), b = fim ?? (m && m.ate === s.b ? m.b : s.b), dur = +(b - s.a).toFixed(1);
  const novo = +(s.a + Math.ceil(dur)).toFixed(1);
  const seguinte = r.trechos.some((x) => x !== s && x.a >= b && x.a < Math.min(novo, fimMax(r)));
  s.b = seguinte ? b : Math.max(b, Math.min(novo, fimMax(r)));
  MARCADO.set(s, { b, ate: s.b });
}
export const ordenados = (r) => [...r.trechos].sort((x, y) => x.a - y.a);
// põe os trechos na ordem do vídeo (T1 = o que vem primeiro); devolve a nova posição de 'obj'
export function ordena(r, obj) { r.trechos.sort((x, y) => x.a - y.a); return obj ? r.trechos.indexOf(obj) : -1; }
export const nTrechos = () => S.recs.filter((r) => r.sp && !r.sp.startsWith('x:')).reduce((s, r) => s + r.trechos.length, 0);
export const primeiro = (r) => ordenados(r)[0];
export const duracaoTotal = (r) => r.trechos.reduce((s, x) => s + Math.max(0, (+x.b || 0) - (+x.a || 0)), 0);
export function sobrepostos(r) {
  const o = ordenados(r);
  for (let k = 1; k < o.length; k++) if (o[k].a < o[k - 1].b) return true;
  return false;
}
// novo trecho no maior espaço livre do vídeo (até 5 s); sem espaço de 1 s, devolve -1
export function novoTrecho(r) {
  const o = ordenados(r);
  let melhor = null, ini = 0;
  for (const x of [...o, { a: fimMax(r), b: r.dur }]) {
    const gap = x.a - ini;
    if (gap >= 1 && (!melhor || gap > melhor[1] - melhor[0])) melhor = [ini, x.a];
    ini = Math.max(ini, x.b);
  }
  if (!melhor) return -1;
  const a = melhor[0] + (melhor[0] > 0 ? Math.min(0.3, (melhor[1] - melhor[0] - 1) / 2) : 0), b = Math.min(melhor[1], a + 5);
  r.trechos.push({ a: +a.toFixed(1), b: +b.toFixed(1), zoom: null });
  return r.trechos.length - 1;
}

// --- Shorts (tela 5)
// textos padrão no IDIOMA DO VÍDEO (03/12/2026): o servidor manda o dicionário do vídeo (textos_video) com a pasta
export const tvid = (s) => ((S.pasta && S.pasta.textos_video) || {})[s] || s;
export const FIM_PADRAO = { get title() { return tvid('Thanks for watching'); }, get sub() { return tvid("New trail cam wildlife every week. Subscribe so you don't miss the next one."); } };
export const SHORT_FIM_PADRAO = { get l1() { return tvid('Enjoyed it?'); }, get l2() { return tvid('Subscribe!'); } }   // padrão de 30/11/2026;
export const SHORT_MAX = 5, SHORT_LEN = [15, 40];
export const podeShort = (r) => r.sp && (r.sp.startsWith('s:') || r.sp === 'u' || r.sp === 'p');
export const recDe = (file) => S.recs.find((r) => r.file === file);
export function shortsValidos() {   // tira os que saíram do vídeo (excluídos na tela 3)
  S.shorts.items = S.shorts.items.filter((x) => { const r = recDe(x.file); return r && podeShort(r); });
  return S.shorts.items;
}
// vários trechos do mesmo vídeo num Short (03/12/2026): x.segs = [{a, b, cx}] em ordem, emendados com corte seco;
// cada trecho tem o seu enquadramento vertical (cx). Short salvo antes disso (só a, b, cx) vira um trecho só.
// x.a / x.b / x.cx continuam = início do 1º trecho, fim do último e enquadramento do 1º (compatibilidade).
export function segsShort(x) {
  if (!Array.isArray(x.segs) || !x.segs.length) x.segs = [{ a: +x.a || 0, b: +x.b || 0, cx: x.cx }];
  x.segs.sort((p, q) => p.a - q.a);
  x.a = x.segs[0].a; x.b = x.segs.at(-1).b; x.cx = x.segs[0].cx;
  return x.segs;
}
export const durShort = (x) => segsShort(x).reduce((s, g) => s + Math.max(0, (+g.b || 0) - (+g.a || 0)), 0);
// novo trecho no maior espaço livre do vídeo (até 5 s), com o enquadramento do trecho anterior; -1 se não couber 1 s
export function novoTrechoShort(x, r) {
  const ss = segsShort(x), fim = Math.floor((r.dur - 0.05) * 10) / 10;
  let melhor = null, ini = 0;
  for (const g of [...ss, { a: fim, b: fim }]) {
    if (g.a - ini >= 1 && (!melhor || g.a - ini > melhor[1] - melhor[0])) melhor = [ini, g.a];
    ini = Math.max(ini, g.b);
  }
  if (!melhor) return -1;
  const a = +(melhor[0] + (melhor[0] > 0 ? Math.min(0.3, (melhor[1] - melhor[0] - 1) / 2) : 0)).toFixed(1);
  const antes = [...ss].reverse().find((g) => g.a < a) || ss[0];
  const g = { a, b: +Math.min(melhor[1], a + 5).toFixed(1), cx: antes.cx };
  ss.push(g); segsShort(x);
  return ss.indexOf(g);
}
export function pendenciasShorts() {
  if (!S.shorts.on) return '';
  const it = shortsValidos();
  if (!it.length) return t('Escolha de 1 a 5 vídeos para os Shorts, ou marque “Não quero fazer Shorts”');
  for (const [k, x] of it.entries()) {
    const r = recDe(x.file), ss = segsShort(x), d = durShort(x);
    for (const [j, g] of ss.entries()) {
      if (g.a < 0 || g.b > r.dur + 0.01) return t('Short {n}: trecho fora do vídeo', { n: k + 1 });
      if (g.b - g.a < 1) return t('Short {n}: o trecho {j} tem menos de 1 s', { n: k + 1, j: j + 1 });
      if (j && g.a < ss[j - 1].b) return t('Short {n}: os trechos {i} e {j} se sobrepõem', { n: k + 1, i: j, j: j + 1 });
    }
    if (!(d >= 3)) return t('Short {n}: trecho curto demais', { n: k + 1 });
    if (d < S.shorts.endDur + 1) return t('Short {n}: trecho mais curto que o texto final ({s} s) — aumente o trecho ou diminua o texto final', { n: k + 1, s: S.shorts.endDur });
  }
  return '';
}
export function shortsParaServidor() {
  const S2 = S.shorts;
  return { on: S2.on, end: S2.end.edit ? [S2.end.l1.trim(), S2.end.l2.trim()] : ['', ''], end_dur: S2.endDur,
    items: S2.on ? shortsValidos().map((x) => { segsShort(x); const { _j, ...y } = x; return { ...y, segs: x.segs.map((g) => ({ ...g })) }; }) : [] };
}

// --- andamento da edição salvo na pasta (01/12/2026): <pasta>\Edição\editor trail cam - andamento.json
// Salva sozinho a cada mudança; ao abrir a pasta de novo, tudo volta como estava (etapa, animais, trechos, zoom,
// temperaturas, textos, capa, encerramento, Shorts). Espécie guardada pelo nome científico (a lista pode mudar).
export function fotoEstado() {
  return {
    versao: 1, salvo: new Date().toISOString(), etapa: S.etapa, cam: S.cam, showTemp: S.showTemp, showRec: S.showRec, showMoon: S.showMoon, showEco: S.showEco, showDays: S.showDays,
    recs: S.recs.map((r) => ({ file: r.file, sp: spGuardado(r.sp), trechos: r.trechos, temp: r.temp, tempSrc: r.tempSrc, night: r.night })),
    textos: S.textos, capa: S.capa, fimTxt: S.fimTxt, shorts: S.shorts, parou: S.parou,
  };
}
export function aplicaEstado(e) {
  if (!e || !e.recs) return false;
  for (const x of e.recs) {
    const r = S.recs.find((y) => y.file === x.file); if (!r) continue;   // vídeo apagado da pasta: ignora
    let sp = spDeGuardado(x.sp);
    if (sp.startsWith('x:')) sp = 'x:excluir';   // andamento antigo ("pessoa", "veado", "sem animal")
    r.sp = sp; r.night = !!x.night;
    if (Array.isArray(x.trechos) && x.trechos.length) r.trechos = x.trechos.map((s) => ({ a: +s.a || 0, b: Math.min(fimMax(r), +s.b || r.dur), zoom: s.zoom || null }));
    r.temp = x.temp ?? ''; r.tempSrc = x.tempSrc || (r.temp !== '' ? 'salva' : '');
  }
  if (e.cam && S.pasta.cameras[e.cam]) S.cam = e.cam;
  S.showTemp = e.showTemp !== false;
  S.showRec = e.showRec !== false; S.showMoon = e.showMoon !== false;
  S.showEco = e.showEco !== false; S.showDays = e.showDays !== false;
  S.textos = e.textos || null; S.capa = e.capa || null;
  if (e.fimTxt) S.fimTxt = e.fimTxt;
  if (e.shorts) { S.shorts = e.shorts; S.shorts.items = (S.shorts.items || []).filter((x) => S.recs.some((r) => r.file === x.file)); }
  S.parou = S.recs.some((r) => r.file === e.parou) ? e.parou : '';
  S.rascunho = null; S.sujoRegs = true;
  return true;
}
