// Tela 3 · Registros: um cartão por registro (animal, trechos, zoom, temperatura) + encerramento.
// Vários trechos no mesmo vídeo (30/11/2026): cada trecho vira um registro no vídeo, com corte seco entre eles.
import { byId, esc, fx, fdt, toast, debounce, nomeArq, soltaLista } from '../util.js';
import { S, on, emit, caminho, ordemEsp, nomeEsp, primeiro, duracaoTotal, sobrepostos, novoTrecho, ordena, fimMax, trocaEspecies, spGuardado, spDeGuardado, podeShort, SHORT_MAX } from '../estado.js';
import { get, post, thumbUrl } from '../api.js';
import { abrePlayer, atualizaPlayer, registroAberto } from '../player.js';
import { t, tp, idioma } from '../i18n.js';
import { seloData } from './pasta.js';

let FILTRO = 'todos';
const FIXOS = new Set();   // registros mudados com o filtro ligado: continuam à vista até clicar num filtro (25/12/2026)

function opcoes() {
  const sens = new Set(S.pasta.sensiveis || []);
  return `<option value="">${t('— escolher o animal —')}</option>
    <option value="novo">${t('➕ Cadastrar espécie nova…')}</option>
    <optgroup label="${t('Fora do vídeo')}"><option value="x:excluir">${t('Excluir')}</option></optgroup>
    <optgroup label="${t('Sem etiqueta')}"><option value="u">${t('Animal não identificado')}</option><option value="p">${t('Pessoa')}</option></optgroup>
    <optgroup label="${t('Espécies cadastradas')}">${ordemEsp().map((k) => `<option value="s:${k}">${esc(nomeEsp(k))}${sens.has(S.pasta.species[k][1]) ? ' ⚠' : ''}</option>`).join('')}</optgroup>`;
}

const exc = (r) => r.sp.startsWith('x:');
const trechoRuim = (r) => r.trechos.some((x) => x.b - x.a < 1 || x.b - x.a > S.pasta.max_len + 0.05) || sobrepostos(r);
function selos(r) {
  const s = [], ruim = trechoRuim(r);
  if (exc(r)) s.push(`<span class="selo">${t('excluído')}</span>`);
  else if (r.sp.startsWith('s:') && (S.pasta.sensiveis || []).includes(S.pasta.species[+r.sp.slice(2)][1]))
    s.push(`<span class="selo err" title="${t('espécie sensível')}">${t('⚠ sensível')}</span>`);
  else {
    s.push(`<span class="selo ${ruim ? 'err' : ''}">${fx(duracaoTotal(r))} s${r.trechos.length > 1 ? ` · ${t('{n} trechos', { n: r.trechos.length })}` : ''}</span>`);
    const nz = r.trechos.filter((x) => x.zoom).length;
    if (nz) s.push(`<span class="selo amb">${t('zoom')}${nz > 1 ? ` ×${nz}` : ''}</span>`);
    if (S.showTemp && String(r.temp).trim() !== '') s.push(`<span class="selo">${esc(r.temp)} °C</span>`);
  }
  if (r.night) s.push(`<span class="selo noite">${t('noite')}</span>`);
  return s.join('');
}

function cartao(r, i) {
  return `<div class="reg" id="reg${i}" data-i="${i}">
    <div class="foto" data-act="play" role="button" tabindex="0" aria-label="${i + 1} · ${esc(nomeArq(r))} · ${t('▶ Assistir e marcar').replace('▶ ', '')}"><img loading="lazy" alt="">
      <div class="cima"><span class="num">${i + 1}</span><span class="aqui">${t('Você parou aqui')}</span></div><div class="tags"></div><div class="play"><span>${t('▶ Assistir e marcar')}</span></div></div>
    <div class="corpo">
      <div class="meta"><span><b>${esc(nomeArq(r))}</b> · ${fdt(r.dt)} · ${r.dur.toFixed(0)} s${seloData(r)}</span>
        <label class="chk small"><input type="checkbox" data-f="night"> ${t('noite')}</label></div>
      <select class="campo" data-f="sp">${opcoes()}</select>
      <div class="cortes"></div>
      <div class="rodape">
        <span class="temp" title="${t('temperatura da tarja no começo do trecho (vazio = ilegível)')}">🌡
          <input type="text" class="campo cur" data-f="temp" maxlength="3"> °C <span class="tsrc faint small"></span></span>
      </div>
    </div></div>`;
}

// linhas dos trechos do cartão: início → fim, duração, zoom, marcar, apagar; e "+ trecho"
function linhasTrechos(r) {
  const varios = r.trechos.length > 1;
  return r.trechos.map((x, j) => `<div class="trecho-linha">
      <span class="tn">${varios ? `T${j + 1}` : t('Trecho')}</span>
      <input type="number" class="campo" data-f="a" data-j="${j}" step="0.1" min="0" max="${fimMax(r)}" value="${fx(x.a)}"><span>→</span>
      <input type="number" class="campo" data-f="b" data-j="${j}" step="0.1" min="0" max="${fimMax(r)}" value="${fx(x.b)}"><span>s</span>
      ${x.zoom ? `<span class="selo amb" title="${t('zoom gradual')}">⌖ ${(+x.zoom.z).toFixed(2)}×${x.zoom.ini != null ? ` · ↘ ${fx(x.zoom.ini)} s` : ''}${x.zoom.fim != null ? ` · ↖ ${fx(x.zoom.fim)} s` : ''}</span><button class="btn peq fantasma" data-act="semzoom" data-j="${j}" title="${t('tirar o zoom')}">×</button>` : ''}
      <button class="btn peq" data-act="play" data-j="${j}">${t('Marcar')}</button>
      ${varios ? `<button class="btn peq fantasma" data-act="apaga" data-j="${j}" title="${t('apagar este trecho')}">🗑</button>` : ''}</div>`).join('') +
    `<div class="trecho-linha"><button class="btn peq fantasma" data-act="novo">${t('+ outro trecho deste vídeo')}</button>
      ${sobrepostos(r) ? `<span class="selo err">${t('trechos se sobrepõem')}</span>` : ''}</div>`;
}

// origem da temperatura (valores guardados em português; só a exibição é traduzida)
function origemTemp(s) {
  return s === 'lendo' ? t('lendo…') : s === 'ilegível' ? t('ilegível') : s === 'tarja' ? t('tarja') : s === 'manual' ? t('manual')
    : s === 'erro' ? t('erro') : s === 'salva' ? t('salva') : s || '';
}

function atualiza(i, semFiltro) {   // semFiltro: quem chama aplica o filtro uma vez só, no fim (pasta grande)
  const r = S.recs[i], c = byId('reg' + i); if (!c) return;
  c.classList.toggle('exc', exc(r));
  c.classList.toggle('falta', !r.sp);
  c.classList.toggle('apr', !!r.sp && !exc(r) && !trechoRuim(r));   // escolhido e sem nada para corrigir
  c.classList.toggle('parou', r.file === S.parou);
  if (FOTO[i]) FOTO[i].temp = fotoTemp(r);   // a leitura da tarja não é mudança da pessoa: fica fora do Desfazer
  c.querySelector('[data-f=sp]').value = r.sp;
  c.querySelector('[data-f=night]').checked = !!r.night;
  const inp = c.querySelector('[data-f=temp]');
  if (document.activeElement !== inp) inp.value = r.temp ?? '';
  inp.disabled = !S.showTemp || exc(r);
  c.querySelector('.temp').style.opacity = inp.disabled ? .4 : 1;
  c.querySelector('.tsrc').textContent = origemTemp(r.tempSrc) || (S.showTemp && !r.sp ? t('lida ao escolher o animal') : '');
  const cortes = c.querySelector('.cortes');
  cortes.style.display = exc(r) ? 'none' : '';
  if (!cortes.contains(document.activeElement)) cortes.innerHTML = linhasTrechos(r);
  c.querySelector('.tags').innerHTML = selos(r);
  const p0 = primeiro(r), img = c.querySelector('img'), src = thumbUrl(caminho(r.file), (+p0.a || 0) + Math.min(2, ((+p0.b || r.dur) - (+p0.a || 0)) / 2), 480);
  if (img.getAttribute('src') !== src) img.src = src;
  if (!semFiltro) aplicaFiltro();
}

function contagens() {
  const n = S.recs.length, falta = S.recs.filter((r) => !r.sp).length, ex = S.recs.filter((r) => r.sp && exc(r)).length;
  return { todos: n, falta, animal: n - falta - ex, exc: ex };
}
function desenhaFiltros() {
  const c = contagens();
  const f = [['todos', t('Todos')], ['falta', t('Faltam escolher')], ['animal', t('Com animal')], ['exc', t('Excluídos')]];
  byId('filtros').innerHTML = f.map(([k, nome]) => `<button class="filtro ${FILTRO === k ? 'on' : ''}" data-k="${k}">${nome} · ${c[k]}</button>`).join('');
  byId('filtros').querySelectorAll('.filtro').forEach((b) => (b.onclick = () => { FILTRO = b.dataset.k; FIXOS.clear(); desenhaFiltros(); aplicaFiltro(); }));
}
function aplicaFiltro() {
  S.recs.forEach((r, i) => {
    const c = byId('reg' + i); if (!c) return;
    const mostra = FIXOS.has(i) || FILTRO === 'todos' || (FILTRO === 'falta' && !r.sp) || (FILTRO === 'exc' && r.sp && exc(r)) || (FILTRO === 'animal' && r.sp && !exc(r));
    c.hidden = !mostra;
  });
}

// ---- temperaturas (OCR da tarja, no começo do trecho)
// Pasta grande (03/12/2026): só lê a tarja de registro que vai para o vídeo (animal, "Pessoa" ou não identificado —
// nunca excluído nem ainda sem escolha) e só com "Mostrar a temperatura" marcada. Escolher o animal põe o registro na fila.
const FILA_T = [], LENDO_T = new Set(), NOVO_T = new Set();   // NOVO_T = "Reler": sem a leitura guardada
let TRAB_T = 0, GEN_T = 0;   // GEN_T muda com a pasta: leitores da pasta anterior não contam
const precisaTemp = (r) => S.showTemp && !!r.sp && !exc(r);
export function lerTemps(forcar, so) {
  const pasta = S.pasta;
  (so ?? S.recs.map((_, i) => i)).forEach((i) => {
    const r = S.recs[i];
    if (!r || !precisaTemp(r) || LENDO_T.has(i) || FILA_T.includes(i)) return;
    if (!forcar && r.tempSrc && r.tempSrc !== 'lendo') return;   // 'lendo' guardado no andamento = leitura interrompida
    r.tempSrc = 'lendo'; FILA_T.push(i); if (forcar) NOVO_T.add(i); atualiza(i, true);
  });
  const trabalha = async () => {
    const g = GEN_T; TRAB_T++;
    try {
      while (FILA_T.length && S.pasta === pasta && g === GEN_T) {
        const i = FILA_T.shift(), r = S.recs[i];
        if (!precisaTemp(r)) { r.tempSrc = r.tempSrc === 'lendo' ? '' : r.tempSrc; atualiza(i, true); continue; }   // excluiu enquanto esperava
        LENDO_T.add(i);
        try { const j = await get('/api/temp', { p: caminho(r.file), start: +primeiro(r).a || 0, cam: S.cam || '', novo: NOVO_T.delete(i) ? 1 : '' }); r.temp = j.temp ?? ''; r.tempSrc = j.temp == null ? 'ilegível' : 'tarja'; }
        catch { r.tempSrc = 'erro'; }
        LENDO_T.delete(i);
        if (S.pasta !== pasta || g !== GEN_T) return;
        S.sujoRegs = true; atualiza(i, true); emit('mudou');
      }
    } finally { if (g === GEN_T) TRAB_T--; }
  };
  while (TRAB_T < 2 && FILA_T.length) trabalha();   // 2 de cada vez: sobra processador para as miniaturas
}

let desenhado = null;
export function desenha() {
  if (!S.pasta) return;
  if (DONO !== S.recs) { DONO = S.recs; HIST.length = 0; FIXOS.clear(); ULTIMO = ''; }   // outra pasta: nada da anterior para desfazer
  FOTO = S.recs.map(retrato); botoesDesfazer();
  byId('showtemp').checked = S.showTemp;
  byId('showrec').checked = S.showRec; byId('showmoon').checked = S.showMoon;
  byId('showeco').checked = S.showEco; byId('showdays').checked = S.showDays;
  if (desenhado !== S.pasta) {
    byId('registros').innerHTML = S.recs.map(cartao).join('');
    FILA_T.length = 0; LENDO_T.clear(); NOVO_T.clear(); GEN_T++; TRAB_T = 0;   // fila da pasta anterior
    lerTemps(false);
  }
  S.recs.forEach((_, i) => atualiza(i, true)); aplicaFiltro();
  desenhaFiltros(); desenhaSensiveis(); desenhaMinhas();
}

function mudou(i, junto) { registra(i, junto); FIXOS.add(i); marcaParou(i); S.sujoRegs = true; atualiza(i); desenhaFiltros(); emit('mudou'); }

// ---- desfazer (25/12/2026, como no Trailcut): cada mudança da pessoa guarda como o registro estava antes, só no que mudou.
// FOTO = como cada registro está agora; HIST = as mudanças, da mais antiga para a mais nova.
let FOTO = [], DONO = null;
const HIST = [], HIST_MAX = 200;
const fotoTemp = (r) => JSON.stringify([r.temp ?? '', r.tempSrc || '']);
const retrato = (r) => ({ sp: spGuardado(r.sp), trechos: JSON.stringify(r.trechos), night: !!r.night, temp: fotoTemp(r) });
function registra(i, junto = '') {   // junto: passos seguidos do mesmo controle (nível do zoom, lista pelo teclado) contam como uma mudança
  const antes = FOTO[i], agora = retrato(S.recs[i]), campos = antes ? Object.keys(agora).filter((k) => agora[k] !== antes[k]) : [];
  FOTO[i] = agora;
  if (!campos.length) return;
  const u = HIST.at(-1), hora = Date.now();
  if (junto && u && u.i === i && u.junto === junto && hora - u.hora < 1000) { u.hora = hora; return; }
  const m = { i, junto, hora, antes: Object.fromEntries(campos.map((k) => [k, antes[k]])) };
  if (campos.includes('sp')) m.short = JSON.stringify(S.shorts.items.find((x) => x.file === S.recs[i].file) || null);   // excluir o registro tira o Short dele
  HIST.push(m); if (HIST.length > HIST_MAX) HIST.shift();
  botoesDesfazer();
}
function botoesDesfazer() { document.querySelectorAll('.desfazer').forEach((b) => { b.disabled = !HIST.length; }); }
function desfaz() {
  const u = HIST.pop(); if (!u) return;
  const r = S.recs[u.i], a = u.antes, sh = JSON.parse(u.short || 'null');
  if ('sp' in a) r.sp = spDeGuardado(a.sp);
  if ('trechos' in a) r.trechos = JSON.parse(a.trechos);
  if ('night' in a) r.night = a.night;
  if ('temp' in a) { [r.temp, r.tempSrc] = JSON.parse(a.temp); if (r.tempSrc === 'lendo') r.tempSrc = ''; }
  if (sh && podeShort(r) && S.shorts.items.length < SHORT_MAX && !S.shorts.items.some((x) => x.file === sh.file)) S.shorts.items.push(sh);
  FOTO[u.i] = retrato(r); botoesDesfazer();
  byId('reg' + u.i).querySelector('.cortes').innerHTML = '';   // redesenha os trechos mesmo com o cursor num deles
  mudou(u.i); lerTemps(false, [u.i]);
  if (registroAberto() < 0) mostraRegistro(u.i);
  else if (registroAberto() === u.i) atualizaPlayer();
  else abreRegistro(u.i);
  document.querySelectorAll('.toast.troca').forEach((x) => x.remove());   // vários Ctrl+Z seguidos: um aviso só
  toast(t('Desfeito: {n}', { n: nomeArq(r) }), 'troca', 2500);
}

// ---- "Você parou aqui" (25/12/2026): o último registro aberto ou mudado fica destacado; vai no andamento salvo da pasta
function marcaParou(i) {
  const antes = iParou();
  S.parou = S.recs[i].file;
  for (const k of [antes, i]) byId('reg' + k)?.classList.toggle('parou', k === i);
}
const iParou = () => S.recs.findIndex((r) => r.file === S.parou);
const aVista = (i) => i >= 0 && !!byId('reg' + i) && !byId('reg' + i).hidden;
function mostraRegistro(i, onde = 'nearest') {   // nearest: se o quadro já está à vista, a tela não se mexe
  const vai = () => byId('reg' + i)?.scrollIntoView({ block: onde });
  vai(); requestAnimationFrame(vai);   // os quadros de cima só ganham a altura certa depois do 1º desenho
}
export function voltaOndeParou() {   // ao entrar na tela 3
  const i = iParou();
  FIXOS.clear(); if (i >= 0) FIXOS.add(i);
  aplicaFiltro();
  if (i >= 0) mostraRegistro(i, 'center');
}

function vizinho(i, passo) { for (let k = i + passo; k >= 0 && k < S.recs.length; k += passo) if (aVista(k)) return k; return -1; }

// ---- tamanho dos quadros (25/12/2026, como no Trailcut): a escolha fica no navegador; Grande = o tamanho de sempre
function tamanhoGuardado() { try { const x = localStorage.getItem('tamanhoQuadros'); if (['p', 'm', 'g'].includes(x)) return x; } catch { /* sem storage */ } return 'g'; }
function usaTamanho(x) {
  byId('registros').dataset.tam = x;
  byId('tamanho').querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.tam === x); b.setAttribute('aria-pressed', b.dataset.tam === x); });
}

// ---- teclado na grade (25/12/2026, como no Trailcut): ← → mudam o quadro destacado, Enter abre o vídeo, A repete o último animal, D exclui
let ULTIMO = '';   // último animal escolhido nesta pasta (nome científico, "Pessoa" ou não identificado)
function destaca(i) { marcaParou(i); mostraRegistro(i); byId('reg' + i).querySelector('.foto').focus({ preventScroll: true }); }
function repeteAnimal(i) {
  const sp = spDeGuardado(ULTIMO);
  if (sp) escolheAnimal(i, sp); else toast(t('Escolha antes um animal na lista: a tecla A repete o último'), 'info', 3500);
}
function teclaNaGrade(ev) {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || byId('player').classList.contains('on') || document.querySelector('.tela.on')?.dataset.tela !== '3') return;
  const alvo = ev.target.closest ? ev.target : document.body, lista = alvo.closest('.reg select');
  let k = ev.key.toLowerCase();
  if (lista && k === 'escape') { destaca(+lista.closest('.reg').dataset.i); return; }   // sai da lista de animais e volta para o quadro
  if (alvo.closest('textarea, select, input:not([type=checkbox]):not([type=range])')) return;
  if (k === ' ' && alvo.matches('.foto')) k = 'enter';   // a foto é um botão: Espaço também abre
  if (!['arrowleft', 'arrowright', 'enter', 'a', 'd'].includes(k) || (k === 'enter' && alvo.closest('button, a, input, summary, label'))) return;
  const i = iParou(), seta = k === 'arrowleft' ? -1 : k === 'arrowright' ? 1 : 0;
  if (seta || !aVista(i)) {   // nada destacado à vista: a 1ª tecla só mostra onde está, sem mudar nada
    let n = seta && i >= 0 ? vizinho(i, seta) : -1;
    if (n < 0) n = aVista(i) ? i : vizinho(-1, 1);
    if (n >= 0) { ev.preventDefault(); destaca(n); }
    return;
  }
  ev.preventDefault();
  if (k === 'enter') abreRegistro(i); else if (k === 'd') escolheAnimal(i, 'x:excluir'); else repeteAnimal(i);
}

// ---- a janela do vídeo aberta por esta tela: anda entre os quadros à vista (respeita o filtro) e escolhe o animal
const NAV = {
  opcoes, vizinho, escolhe: escolheAnimal, repete: repeteAnimal, exclui: (i) => escolheAnimal(i, 'x:excluir'), abre: (i) => abreRegistro(i),
  fechou(i) { FIXOS.add(i); aplicaFiltro(); destaca(i); },
};
function abreRegistro(i, j = 0) { marcaParou(i); abrePlayer(i, exc(S.recs[i]) ? 'view' : 'rec', j, null, null, NAV); }

function escolheAnimal(i, sp) {   // no quadro ou na janela do vídeo
  const r = S.recs[i];
  if (sp === 'novo') {   // vai para o cadastro; a espécie inserida já fica neste vídeo
    PARA = i;
    byId('inatPara').hidden = false;
    byId('inatPara').innerHTML = t('a espécie que você inserir vai direto para o <b>registro {n}</b> · <a href="#" id="inatParaX">cancelar</a>', { n: i + 1 });
    byId('inatParaX').onclick = (e) => { e.preventDefault(); PARA = null; byId('inatPara').hidden = true; };
    byId('painelInat').open = true;
    setTimeout(() => { byId('painelInat').scrollIntoView({ block: 'center', behavior: 'smooth' }); byId('inatQ').focus({ preventScroll: true }); }, 50);
    return;
  }
  r.sp = sp; if (sp && !exc(r)) ULTIMO = spGuardado(sp);
  if (r.sp.startsWith('s:') && (S.pasta.sensiveis || []).includes(S.pasta.species[+r.sp.slice(2)][1]))
    toast(t('Espécie sensível (muito caçada) — confira se quer mostrar.'), 'info', 4500);
  mudou(i, 'sp'); lerTemps(false, [i]);   // escolheu o animal: lê a temperatura deste registro (se ainda não leu)
}

// ---- espécie nova pelo iNaturalist (sugestões enquanto digita; "Inserir" grava para sempre)
let ACHADOS = [], PARA = null;   // PARA = registro que receberá a espécie inserida
// nome da espécie na tela: no programa em português, "Gavião-carijó (inglês: Roadside Hawk)" — o inglês vai na etiqueta do vídeo em inglês
function nomeDuplo(pt, en) {
  return idioma() !== 'pt' || !pt || pt === en ? (en || pt) : `${pt} (${t('inglês: {n}', { n: en })})`;
}
function tituloEsp(sci) {
  const en = (S.pasta.species.find((s) => s[1] === sci) || [])[0] || '';
  return `${nomeDuplo((S.pasta.pt || {})[sci], en) || sci} · ${sci}`;
}
// grupo do iNaturalist (nome em latim) no idioma do programa
function grupoEsp(g, rank) {
  const G = { Aves: t('Aves'), Mammalia: t('Mamíferos'), Reptilia: t('Répteis'), Amphibia: t('Anfíbios'), Actinopterygii: t('Peixes'),
    Insecta: t('Insetos'), Arachnida: t('Aracnídeos'), Mollusca: t('Moluscos'), Plantae: t('Plantas'), Fungi: t('Fungos'), Animalia: t('Animais') };
  return G[g] || g || (rank === 'genus' ? t('gênero') : rank === 'species' ? t('espécie') : rank === 'subspecies' ? t('subespécie') : rank || '');
}
async function buscaInat() {
  const q = byId('inatQ').value.trim();
  if (q.length < 2) { byId('inatRes').innerHTML = ''; byId('inatMsg').textContent = ''; return; }
  byId('inatMsg').innerHTML = '<span class="spinner"></span>';
  try {
    const j = await get('/api/inat', { q });
    if (byId('inatQ').value.trim() !== q) return;   // já digitou outra coisa
    ACHADOS = j.r; byId('inatMsg').textContent = ACHADOS.length ? '' : t('nada encontrado');
    const ja = new Set(S.pasta.species.map((s) => s[1]));
    byId('inatRes').innerHTML = ACHADOS.map((a, k) => `<div class="inat-item">
      ${a.foto ? `<img src="${esc(a.foto)}" alt="">` : '<span></span>'}
      <div class="nm"><b>${idioma() !== 'pt' ? esc(a.en || a.pt || a.sci) + (a.pt && a.en ? ` <span class="mut">(${esc(a.pt)})</span>` : '')
        : esc(a.pt || a.en || a.sci) + (a.en ? ` <span class="mut">· ${t('inglês: {n}', { n: esc(a.en) })}</span>` : '')}</b>
        <i>${esc(a.sci)}</i> <span class="selo">${esc(grupoEsp(a.grupo, a.rank))}</span>${a.rank === 'genus' ? ` <span class="selo">${t('só gênero — sem selo IUCN')}</span>` : ''}${a.br ? ` <span class="selo err">${t('Lista Nacional 2026: {s}', { s: esc(a.br) })}</span>` : ''}</div>
      <div class="acao">${ja.has(a.sci) ? `<span class="selo ok">${t('já está na lista')}</span>${a.sci in (S.pasta.fichas || {}) ? ` <button class="btn peq" data-ficha="${esc(a.sci)}">${t('Ficha')}</button>` : ''}` : `${a.en ? '' : `<input class="campo" data-en="${k}" placeholder="${t('nome em inglês')}">`}
        <button class="btn peq prim" data-ins="${k}">${t('Inserir')}</button>`}</div></div>`).join('');
  } catch (e) { byId('inatMsg').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
}
async function insereInat(k, botao) {
  const a = ACHADOS[k], en = byId('inatRes').querySelector(`[data-en="${k}"]`)?.value.trim();
  botao.disabled = true;
  try {
    const j = await post('/api/especie', { id: a.id, en: en || undefined });
    trocaEspecies(j);
    let volta = null;   // registro para onde a tela volta quando o cadastro terminar
    if (PARA !== null) {   // veio da lista de um registro: já escolhe a espécie nele
      const k = S.pasta.species.findIndex((s) => s[1] === j.sci);
      if (k >= 0 && S.recs[PARA]) { S.recs[PARA].sp = 's:' + k; S.sujoRegs = true; ULTIMO = spGuardado('s:' + k); registra(PARA); FIXOS.add(PARA); marcaParou(PARA); }
      volta = PARA; PARA = null; byId('inatPara').hidden = true;
    }
    desenhado = null; desenha(); emit('mudou');
    const e = j.esp;
    const st = [e.iucn ? t('IUCN global {s}', { s: e.iucn }) : t('sem status IUCN global'), e.br2026 ? t('Lista Nacional {s}', { s: e.br2026 }) : t('fora da Lista Nacional')].join(' · ');
    toast(t('{n} inserida · {st} → selo {s}', { n: nomeDuplo(e.pt, e.en), st, s: e.selo || t('nenhum') }), 'ok', 8000);
    // com ficha para conferir, a tela fica no cadastro e só volta ao registro depois de salvar (ou "Sem ficha")
    if (j.sci && !j.sci.endsWith(' sp.')) abreFicha(j.sci, e.eco, nomeDuplo(e.pt, e.en), volta);
    else voltaAoRegistro(volta);
    if ((j.sem_pegada || []).includes(j.sci)) toast(t('{n}: sem pegada desenhada — a etiqueta sai sem o selo da pegada', { n: e.en }), 'info', 7000);
    buscaInat();
  } catch (e) { toast(e.message, 'err', 7000); botao.disabled = false; }
}

function voltaAoRegistro(i) {
  if (i !== null) setTimeout(() => byId('reg' + i)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
}

export function inicia() {
  byId('inatQ').addEventListener('input', debounce(buscaInat, 350));
  byId('inatRes').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ins]'); if (b) insereInat(+b.dataset.ins, b);
    const f = ev.target.closest('[data-ficha]'); if (f) abreFicha(f.dataset.ficha, (S.pasta.fichas || {})[f.dataset.ficha], tituloEsp(f.dataset.ficha));
  });
  const g = byId('registros');
  g.addEventListener('change', (ev) => {
    const c = ev.target.closest('.reg'); if (!c) return;
    const i = +c.dataset.i, r = S.recs[i], f = ev.target.dataset.f;
    if (f === 'sp') { const x = ev.target.value; if (x === 'novo') ev.target.value = r.sp; soltaLista(ev.target); escolheAnimal(i, x); return; }
    if (f === 'night') r.night = ev.target.checked;
    else if (f === 'a' || f === 'b') { r.trechos[+ev.target.dataset.j][f] = Math.max(0, Math.min(fimMax(r), +ev.target.value || 0)); ordena(r); ev.target.blur(); }
    else if (f === 'temp') { r.temp = ev.target.value.trim(); r.tempSrc = 'manual'; }
    mudou(i);
  });
  g.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const i = +a.closest('.reg').dataset.i;
    const r = S.recs[i], j = +(a.dataset.j || 0);
    if (a.dataset.act === 'play') abreRegistro(i, j);
    if (a.dataset.act === 'semzoom') { r.trechos[j].zoom = null; mudou(i); }
    if (a.dataset.act === 'apaga') { r.trechos.splice(j, 1); mudou(i); }
    if (a.dataset.act === 'novo') {
      const k = novoTrecho(r);
      if (k < 0) { toast(t('Não há espaço livre de 1 s neste vídeo para outro trecho'), 'err', 3500); return; }
      const j2 = ordena(r, r.trechos[k]); mudou(i); abreRegistro(i, j2);
    }
  });
  byId('showtemp').onchange = () => { S.showTemp = byId('showtemp').checked; S.recs.forEach((_, i) => atualiza(i, true)); aplicaFiltro(); emit('mudou'); lerTemps(false); };
  byId('showrec').onchange = () => { S.showRec = byId('showrec').checked; emit('mudou'); };
  byId('showmoon').onchange = () => { S.showMoon = byId('showmoon').checked; emit('mudou'); };
  byId('showeco').onchange = () => { S.showEco = byId('showeco').checked; emit('mudou'); };
  byId('showdays').onchange = () => { S.showDays = byId('showdays').checked; emit('mudou'); };
  byId('btnPaineisPadrao').onclick = async () => {
    try {
      await post('/api/paineis_padrao', { show_rec: S.showRec, show_temp: S.showTemp, show_moon: S.showMoon, show_eco: S.showEco, show_days: S.showDays });
      toast(t('Salvo: as próximas pastas começam com estas escolhas'), 'ok');
    } catch (e) { toast(e.message, 'err'); }
  };
  on('rec', (i, junto) => mudou(i, junto));
  document.querySelectorAll('.desfazer').forEach((b) => { b.onclick = desfaz; });
  usaTamanho(tamanhoGuardado());
  byId('tamanho').onclick = (ev) => {
    const b = ev.target.closest('[data-tam]'); if (!b) return;
    try { localStorage.setItem('tamanhoQuadros', b.dataset.tam); } catch { /* sem storage */ }
    usaTamanho(b.dataset.tam); if (aVista(iParou())) mostraRegistro(iParou(), 'center');
  };
  g.addEventListener('focusin', (ev) => {   // andando com Tab, o destaque acompanha
    const c = ev.target.closest('.reg'); if (c && +c.dataset.i !== iParou() && ev.target.matches(':focus-visible')) marcaParou(+c.dataset.i);
  });
  document.addEventListener('keydown', teclaNaGrade);
  document.addEventListener('keydown', (ev) => {   // Ctrl+Z na tela 3 ou na janela do vídeo; dentro de um campo de texto vale o desfazer do próprio campo
    if (!(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.altKey || ev.key.toLowerCase() !== 'z') return;
    if (document.querySelector('.tela.on')?.dataset.tela !== '3' || ev.target.closest?.('textarea, input:not([type=checkbox]):not([type=range])')) return;
    ev.preventDefault(); desfaz();
  });
}

// ---- espécies sensíveis (01/12/2026): só um aviso ao escolher; a lista fica em Programa web\preferencias.json
export function desenhaSensiveis() {
  if (!S.pasta || !byId('sensLista')) return;
  const L = S.pasta.sensiveis || [], nome = (sci) => { const k = S.pasta.species.findIndex((s) => s[1] === sci); return k >= 0 ? nomeEsp(k) : sci; };
  byId('sensLista').innerHTML = L.length ? L.map((s) => `<span class="selo">${esc(nome(s))} <button class="btn peq fantasma" data-tira="${esc(s)}" title="${t('tirar')}">×</button></span>`).join(' ')
    : `<span class="mut small">${t('nenhuma')}</span>`;
  byId('sensAdd').innerHTML = `<option value="">${t('— espécie —')}</option>` + ordemEsp().filter((k) => !L.includes(S.pasta.species[k][1]))
    .map((k) => `<option value="${esc(S.pasta.species[k][1])}">${esc(nomeEsp(k))}</option>`).join('');
  byId('sensLista').querySelectorAll('[data-tira]').forEach((b) => (b.onclick = () => salvaSens(L.filter((x) => x !== b.dataset.tira))));
  byId('btnSensAdd').onclick = () => { const v = byId('sensAdd').value; if (v) salvaSens([...L, v]); };
}
async function salvaSens(lista) {
  try { const j = await post('/api/sensiveis', { lista }); S.pasta.sensiveis = j.sensiveis; desenhado = null; desenha(); desenhaSensiveis(); }
  catch (e) { toast(e.message, 'err'); }
}

// ---- ficha ecológica da espécie cadastrada (01/12/2026): vem pronta das bases EltonTraits / ReptTraits; o usuário confere
const ATIV = [['moon', 'At night'], ['moon', 'Dusk & night'], ['moon', 'Mostly at night'], ['sun', 'By day'], ['sun', 'Day & dusk'],
  ['sun', 'Warm days'], ['sunmoon', 'Dawn & dusk'], ['sunmoon', 'Day & night']];
// Ficha no idioma do programa (03/12/2026): os textos guardados continuam em inglês (a chave da tradução); a tela mostra
// cada rótulo e opção traduzidos e, para cada idioma do vídeo além do inglês, como a dieta e o peso ficam no vídeo.
// Frase sem tradução: o usuário escreve e ela vai para o dicionário dele (idiomas do vídeo\do usuário\<código>.json).
function nomeIdioma(l) {   // nome do idioma do vídeo no idioma do programa
  return { pt: t('português'), en: t('inglês') }[l.code] || l.nome;
}
async function trFicha(textos, medidas) {
  try { return (await post('/api/ficha_trad', { textos: textos.filter(Boolean), medidas: medidas.filter(Boolean) })).idiomas || []; }
  catch { return []; }
}
async function abreFicha(sci, eco, titulo, volta = null) {
  const e = eco || [], ativ = e[1] || '', ic3 = e[4] || 'kg';
  let L = await trFicha([...ATIV.map(([, x]) => x), ativ, e[3] || ''], [e[5] || '']);
  L.sort((a, b) => (b.code === idioma()) - (a.code === idioma()));   // o idioma do programa primeiro
  const daTela = L.find((l) => l.code === idioma());                     // programa em inglês: tudo em inglês
  const trA = (x) => (daTela && daTela.tr[x] ? daTela.tr[x].txt : x);
  const opts = ATIV.map(([, x]) => `<option value="${esc(x)}" ${x === ativ ? 'selected' : ''}>${esc(trA(x))}</option>`).join('') +
    (ativ && !ATIV.some(([, x]) => x === ativ) ? `<option value="${esc(ativ)}" selected>${esc(trA(ativ))}</option>` : '');
  const campoDieta = (l) => {
    const r = l.tr[e[3] || ''];
    return `<label class="rot-l">${t('Dieta no vídeo em {n}', { n: esc(nomeIdioma(l)) })}
      <input class="campo" data-dieta="${esc(l.code)}" value="${r && r.ok ? esc(r.txt) : ''}" placeholder="${t('como fica em {n}', { n: esc(nomeIdioma(l)) })}" maxlength="40"></label>`;
  };
  byId('fichaEd').hidden = false; byId('painelInat').open = true;   // o editor da ficha fica dentro do quadro do cadastro
  byId('fichaEd').innerHTML = `<div class="tit"><h3>${t('Ficha ecológica · {n}', { n: esc(titulo) })}</h3>
      <p>${eco ? t('preenchida automaticamente (EltonTraits / ReptTraits) — confira e ajuste') : t('não achei esta espécie nas bases — preencha ou deixe sem ficha')}
        · ${t('o vídeo sai no idioma escolhido')}</p></div>
    <div class="ficha-campos">
      <label class="rot-l">${t('Atividade')}<select class="campo" id="fA"><option value="">—</option>${opts}</select></label>
      <div class="ficha-dieta">${L.filter((l) => l.code === idioma()).map(campoDieta).join('')}
        <label class="rot-l">${t('Dieta no vídeo em inglês')}<input class="campo" id="fD" value="${esc(e[3] || '')}" placeholder="${t('ex.: Fruit & insects')}" maxlength="34"></label>
        ${L.filter((l) => l.code !== idioma()).map(campoDieta).join('')}</div>
      <label class="rot-l"><select class="campo peq" id="fT"><option value="kg" ${ic3 === 'kg' ? 'selected' : ''}>${t('Peso')}</option><option value="ruler" ${ic3 === 'ruler' ? 'selected' : ''}>${t('Comprimento')}</option></select>
        <input class="campo" id="fV" value="${esc(e[5] || '')}" placeholder="${t('ex.: ~3.2 kg')}" maxlength="16">
        <span class="small faint" id="fVtr"></span></label></div>
    <p class="small faint" style="margin:6px 0 0">${t('“~” = média da espécie · “up to” = máximo (répteis)')} · ${t('peso e medida: escreva com ponto e “up to”; no vídeo em português sai com vírgula e “Até”')}</p>
    <div class="linha" style="margin-top:10px"><button class="btn prim" id="fSalva">${t('Salvar ficha')}</button>
      <button class="btn fantasma" id="fSem">${t('Sem ficha')}</button><span id="fMsg" class="small"></span></div>`;
  const ed = byId('fichaEd'), mexido = new Set();
  const dieta = (c) => ed.querySelector(`[data-dieta="${c}"]`);
  const avisa = () => L.forEach((l) => dieta(l.code)?.classList.toggle('falta-tr', !dieta(l.code).value.trim()));
  const atualizaTr = debounce(async () => {   // mudou o inglês: refaz as traduções que o usuário não mexeu
    L2 = await trFicha([byId('fD').value.trim()], [byId('fV').value.trim()]);
    L2.forEach((l) => {
      const r = l.tr[byId('fD').value.trim()], c = dieta(l.code);
      if (c && !mexido.has(l.code)) c.value = r && r.ok ? r.txt : '';
    });
    const m = byId('fV').value.trim();
    byId('fVtr').textContent = L2.filter((l) => l.tr[m] && l.tr[m].txt !== m).map((l) => t('no vídeo em {n}: {v}', { n: nomeIdioma(l), v: l.tr[m].txt })).join(' · ');
    avisa();
  }, 400);
  let L2 = L;
  ed.querySelectorAll('[data-dieta]').forEach((c) => c.addEventListener('input', () => { mexido.add(c.dataset.dieta); avisa(); }));
  byId('fD').addEventListener('input', atualizaTr); byId('fV').addEventListener('input', atualizaTr);
  atualizaTr();
  const icoA = (x) => (ATIV.find(([, y]) => y === x) || ['sunmoon'])[0];
  const salva = async (semFicha) => {
    const en = byId('fD').value.trim(), trad = {};
    if (!semFicha) {
      for (const l of L) {
        const v = dieta(l.code).value.trim(), r = (L2.find((x) => x.code === l.code) || l).tr[en];
        if (!v) { byId('fMsg').innerHTML = `<span class="err">${t('Escreva a dieta em {n} (é o que aparece no vídeo em {n})', { n: esc(nomeIdioma(l)) })}</span>`; dieta(l.code).focus(); return; }
        if (en && (!r || !r.ok || r.txt !== v)) trad[l.code] = { [en]: v };   // frase nova ou tradução corrigida
      }
    }
    const eco2 = semFicha ? null : [icoA(byId('fA').value), byId('fA').value, e[2] || 'bowl', en, byId('fT').value, byId('fV').value.trim()];
    try {
      const j = await post('/api/especie/ficha', { sci, eco: eco2, trad: semFicha ? {} : trad });
      S.pasta.fichas = j.fichas || {}; byId('fichaEd').hidden = true;
      toast(semFicha ? t('Espécie sem ficha ecológica') : t('Ficha ecológica salva'), 'ok');
      voltaAoRegistro(volta);
    } catch (err) { byId('fMsg').innerHTML = `<span class="err">${esc(err.message)}</span>`; }
  };
  byId('fSalva').onclick = () => salva(false);
  byId('fSem').onclick = () => salva(true);
  byId('fichaEd').scrollIntoView({ block: 'center', behavior: 'smooth' });
}

// ---- espécies que o usuário cadastrou (01/12/2026): corrigir nomes, ficha e apagar (as do kit não mudam)
export function desenhaMinhas() {
  const P = S.pasta; if (!P || !byId('minhasEsp')) return;
  const minhas = (P.minhas || Object.keys(P.fichas || {})).filter((sci) => P.species.some((s) => s[1] === sci));   // só as da pessoa
  byId('minhasEsp').hidden = !minhas.length;
  if (!minhas.length) return;
  byId('minhasEsp').querySelector('.tit').innerHTML = `<h2><span class="ico-claro">🐾</span> ${t('Espécies que você cadastrou ({n})', { n: minhas.length })}</h2><p>${t('clique para abrir · clique numa espécie para corrigir nome, status IUCN, ficha ou apagar')}</p>`;
  const abertas = new Set([...byId('minhasLista').querySelectorAll('.minha.aberta')].map((x) => x.dataset.sci));   // continuam abertas ao redesenhar
  byId('minhasLista').innerHTML = minhas.map((sci) => {
    const en = P.species.find((s) => s[1] === sci)[0], pt = (P.pt || {})[sci] || '';
    const [iu, br] = (P.iucn_cad || {})[sci] || ['', ''];
    const nIu = { '': t('sem status global'), LC: t('pouco preocupante'), NT: t('quase ameaçada'), VU: t('vulnerável'), EN: t('em perigo'), CR: t('criticamente em perigo'), DD: t('dados insuficientes') };
    const opIu = Object.keys(nIu).map((c) => `<option value="${c}"${c === iu ? ' selected' : ''}>${c ? c + ' · ' : ''}${nIu[c]}</option>`).join('');
    const usos = S.recs.filter((r) => r.sp.startsWith('s:') && P.species[+r.sp.slice(2)][1] === sci).length;
    return `<div class="minha${abertas.has(sci) ? ' aberta' : ''}" data-sci="${esc(sci)}">
      <span class="nm">${idioma() !== 'pt' ? `<b>${esc(en)}</b>` : `<b>${esc(pt || en)}</b> <span class="mut">· ${t('inglês: {n}', { n: esc(en) })}</span>`} <i class="mut">${esc(sci)}</i>${usos ? ` <span class="selo">${tp(usos, '{n} vídeo nesta pasta', '{n} vídeos nesta pasta')}</span>` : ''}</span>
      <span class="ed" hidden><input class="campo" data-c="pt" value="${esc(pt)}" placeholder="${t('nome em português')}">
        <input class="campo" data-c="en" value="${esc(en)}" placeholder="${t('nome em inglês (etiqueta)')}">
        <label class="small">${t('Status IUCN (selo)')} <select class="campo" data-c="iucn">${opIu}</select></label>${br ? ` <span class="mut small">${t('Lista Nacional 2026: {c} (vale se for mais ameaçada)', { c: br })}</span>` : ''}<button class="btn peq prim" data-a="salva">${t('Salvar')}</button></span>
      <span class="esp-acoes"><button class="btn peq" data-a="edita">✎ ${t('Editar nome e status IUCN')}</button><button class="btn peq" data-a="ficha">📋 ${t('Editar ficha')}</button>
        <button class="btn peq perigo" data-a="apaga">${t('Apagar')}</button></span></div>`;
  }).join('');
  byId('minhasLista').onclick = async (ev) => {
    const nm = ev.target.closest('.nm');
    if (nm) { nm.closest('.minha').classList.toggle('aberta'); return; }   // a espécie abre e fecha no nome
    const b = ev.target.closest('[data-a]'); if (!b) return;
    const row = b.closest('.minha'), sci = row.dataset.sci;
    if (b.dataset.a === 'edita') { row.querySelector('.ed').hidden = false; row.querySelector('[data-c=pt]').focus(); return; }
    if (b.dataset.a === 'ficha') { await abreFicha(sci, (P.fichas || {})[sci], tituloEsp(sci)); byId('fichaEd').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    try {
      if (b.dataset.a === 'salva') {
        const j = await post('/api/especie/editar', { sci, pt: row.querySelector('[data-c=pt]').value, en: row.querySelector('[data-c=en]').value, iucn: row.querySelector('[data-c=iucn]').value });
        trocaEspecies(j); toast(t('Espécie corrigida'), 'ok');
      } else if (b.dataset.a === 'apaga') {
        const usos = S.recs.filter((r) => r.sp.startsWith('s:') && P.species[+r.sp.slice(2)][1] === sci).length;
        if (!confirm(t('Apagar {sci} da lista?', { sci }) + (usos ? '\n' + t('{n} vídeo(s) desta pasta voltam para “falta escolher o animal”.', { n: usos }) : '') + '\n' + t('(o cadastro fica guardado em especies_apagadas.json)'))) return;
        const j = await post('/api/especie/apagar', { sci });
        trocaEspecies(j); toast(t('Espécie apagada da lista'), 'ok');
      }
      desenhado = null; desenha(); emit('mudou');
    } catch (e) { toast(e.message, 'err'); }
  };
}
