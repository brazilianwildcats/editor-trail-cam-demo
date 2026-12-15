// Player em janela: marca o trecho do registro (I/O), o zoom gradual (Z; onde começa e onde volta ao quadro inteiro),
// o início do encerramento e o quadro da capa.
import { byId, fx, esc, toast, nomeArq } from './util.js';
import { S, emit, caminho, novoTrecho, ordena, fimMax, segsShort, durShort } from './estado.js';
import { get, videoUrl } from './api.js';
import { t } from './i18n.js';

const v = () => byId('vv');
let I = -1, J = 0, MODO = 'view', PARA = null, PREVIA = false, MIRA = false, SH = null;   // SH = trecho do Short sendo marcado (tela 5)
let ARRASTOU = false;   // o bloco do encerramento foi arrastado: o clique na linha do tempo não pula o vídeo
let SHX = null;   // o Short inteiro (etiqueta, outros trechos, total) — vários trechos num Short (03/12/2026)
const rec = () => S.recs[I];
const seg = () => rec().trechos[J];   // trecho ativo (vários trechos no mesmo vídeo)

// [início, fim] do que está sendo marcado
function faixa() {
  const r = rec();
  if (MODO === 'cover') { const c = +S.capa?.t || 0; return [c, Math.min(r.dur, c + 0.2)]; }
  if (MODO === 'short') return [+SH.a || 0, +SH.b || r.dur];
  return [+seg().a || 0, +seg().b || r.dur];
}

export function abrePlayer(i, modo, j = 0, sh = null, shx = null) {
  SH = sh; SHX = shx || sh; I = i; J = Math.min(j, S.recs[i].trechos.length - 1); MODO = modo; PREVIA = false; MIRA = false; PARA = null;
  const r = rec();
  byId('player').classList.add('on');
  byId('vtitle').textContent = `${i + 1} · ${nomeArq(r)}`;
  const titulos = { rec: t('Trecho'), cover: t('Capa'), short: t('Trecho do Short'), view: '' };
  byId('rotTrecho').textContent = titulos[modo];
  byId('blocoTrecho').hidden = modo === 'view';
  byId('btnMarkB').hidden = !['rec', 'short'].includes(modo);
  byId('txtMarkB').textContent = t('Marcar fim ]');
  byId('btnVerTrecho').hidden = modo === 'cover';
  byId('txtMarkA').textContent = modo === 'cover' ? t('Usar este quadro na capa') : t('[ Marcar início');
  byId('blocoZoom').hidden = modo !== 'rec';
  byId('blocoTrecho').style.visibility = '';
  byId('atZoom').hidden = byId('atN').hidden = modo !== 'rec';
  byId('zpick').style.display = 'none';
  byId('btnZoomOrig').hidden = true; byId('btnZoomPrev').hidden = false;
  byId('zmsg').textContent = '';
  abas();
  if (seg().zoom) { byId('zr').value = seg().zoom.z; byId('zl').textContent = (+seg().zoom.z).toFixed(2) + '×'; }
  const e = v();
  e.src = videoUrl(caminho(r.file));
  e.currentTime = modo === 'view' ? 0 : faixa()[0];
  e.play().catch(() => {});
  desenha();
}

export function fechaPlayer() {
  byId('player').classList.remove('on'); v().pause(); PARA = null;
  if (PREVIA) PREVIA = false;
}

function marca(k) {
  if (I < 0 || PREVIA) return;
  const tt = +fx(v().currentTime), r = rec();
  if (MODO === 'cover') { S.capa.t = tt; emit('capaQuadro'); toast(t('Quadro da capa: {s} s', { s: fx(tt) }), 'ok', 2000); desenha(); return; }
  if (MODO !== 'rec' && MODO !== 'short') return;
  const [a, b] = faixa();
  const s = MODO === 'short' ? SH : seg();
  const longo = MODO === 'short' ? 40 : S.pasta.max_len;   // Short: 15–40 s
  const fim = Math.min(tt, fimMax(r));   // nunca depois do último quadro
  if (k === 'a') { if (tt >= b) s.b = Math.min(fimMax(r), +(tt + longo).toFixed(1)); s.a = tt; }
  else { if (fim <= a) { toast(t('O fim precisa ficar depois do início'), 'err', 2500); return; } s.b = fim; }
  if (MODO === 'short') { if (SHX && SHX.segs) segsShort(SHX); emit('short'); desenha(); return; }
  ajustaMarcasZoom(s);   // marcas do zoom que ficaram fora do trecho novo voltam ao automático
  J = ordena(r, s); abas();   // numeração segue a ordem no vídeo
  emit('rec', I); desenha();
}

// abas: Trecho 1 · Trecho 2 · + novo trecho (só no modo de registro)
function abas() {
  const el = byId('abasTrecho');
  if (MODO !== 'rec') { el.innerHTML = ''; return; }
  const n = rec().trechos.length;
  el.innerHTML = rec().trechos.map((x, k) => `<button class="filtro ${k === J ? 'on' : ''}" data-j="${k}">${t('Trecho {n}', { n: k + 1 })}</button>`).join('') +
    `<button class="filtro" data-j="novo">${t('+ novo trecho')}</button>` +
    (n > 1 ? `<button class="btn peq fantasma" data-j="apaga">${t('apagar trecho {n}', { n: J + 1 })}</button>` : '');
}
function trocaTrecho(k) {
  if (PREVIA) original();
  const r = rec();
  if (k === 'novo') {
    const n = novoTrecho(r);
    if (n < 0) { toast(t('Não há espaço livre de 1 s neste vídeo para outro trecho'), 'err', 3500); return; }
    J = ordena(r, r.trechos[n]); emit('rec', I); toast(t('Trecho {n} criado — marque início (I) e fim (O)', { n: J + 1 }), 'ok', 3000);
  }
  else if (k === 'apaga') { r.trechos.splice(J, 1); J = Math.max(0, J - 1); emit('rec', I); }
  else J = +k;
  abas();
  const z = seg().zoom; byId('zr').value = z ? z.z : 1.35; byId('zl').textContent = (+byId('zr').value).toFixed(2) + '×'; byId('zmsg').textContent = '';
  v().currentTime = faixa()[0]; desenha();
}

function verTrecho() { if (PREVIA) return; const [a, b] = faixa(); v().currentTime = a; PARA = b; v().play(); }

function desenha() {
  if (I < 0 || PREVIA) return;
  const d = rec().dur, e = v();
  const outros = MODO === 'rec' ? rec().trechos.filter((x, k) => k !== J)   // os outros trechos, apagados
    : MODO === 'short' && SHX && SHX.segs ? SHX.segs.filter((x) => x !== SH) : [];
  byId('tlOutros').innerHTML = outros.map((x) =>
    `<div class="sel outro" style="left:${(x.a / d) * 100}%;width:${Math.max(0.4, ((x.b - x.a) / d) * 100)}%"></div>`).join('');
  byId('tlsel').textContent = '';
  if (MODO === 'view') { byId('tlsel').style.display = 'none'; byId('vinfo').textContent = ''; }
  else {
    const [a, b] = faixa(), s = byId('tlsel');
    s.style.display = ''; s.style.left = (a / d) * 100 + '%'; s.style.width = Math.max(0.4, ((b - a) / d) * 100) + '%';
    byId('vinfo').textContent = MODO === 'cover' ? t('quadro em {a} s', { a: fx(a) })
      : MODO === 'short' ? (() => {   // com vários trechos: este trecho + o total do Short
        const n = SHX && SHX.segs ? SHX.segs.length : 1, tot = n > 1 ? durShort(SHX) : b - a;
        const lim = tot < 15 ? ' ' + t('(menos de 15 s)') : tot > 40 ? ' ' + t('(mais de 40 s)') : '';
        return n > 1 ? t('Short, trecho {j}: {a} → {b} s · total {d} s', { j: SHX.segs.indexOf(SH) + 1, a: fx(a), b: fx(b), d: fx(tot) }) + lim
          : `Short: ${fx(a)} → ${fx(b)} s · ${fx(b - a)} s${lim}`;
      })()
      : `${rec().trechos.length > 1 ? t('trecho {n}:', { n: J + 1 }) + ' ' : ''}${fx(a)} → ${fx(b)} s · ${fx(b - a)} s`;
  }
  byId('tlph').style.left = Math.min(100, (e.currentTime / d) * 100) + '%';
  desenhaZoom(); desenhaCrop();
}

// ---- Short: retângulo 9:16 (altura inteira) no ponto escolhido na tela 5, com o lugar da etiqueta
const cropW = (r) => Math.round(r.h * 9 / 16 / 2) * 2;
function desenhaCrop() {
  const c = byId('shcrop'), on = MODO === 'short' && SH && I >= 0;
  c.style.display = byId('shL').style.display = byId('shR').style.display = on ? 'block' : 'none'; if (!on) return;
  const r = rec(), q = retVideo(), cw = cropW(r);
  const left = Math.max(0, Math.min(r.w - cw, (SH.cx ?? r.w / 2) - cw / 2));
  Object.assign(c.style, { left: q.ox + left * q.s + 'px', top: q.oy + 'px', width: cw * q.s + 'px', height: r.h * q.s + 'px' });
  c.querySelector('.sh-tag').classList.toggle('baixo', (SHX || SH).tag === 'baixo');
  const x0 = q.ox + left * q.s, x1 = x0 + cw * q.s, ww = r.w * q.s;   // fora do Short: escurecido
  Object.assign(byId('shL').style, { left: q.ox + 'px', top: q.oy + 'px', width: Math.max(0, x0 - q.ox) + 'px', height: r.h * q.s + 'px' });
  Object.assign(byId('shR').style, { left: x1 + 'px', top: q.oy + 'px', width: Math.max(0, q.ox + ww - x1) + 'px', height: r.h * q.s + 'px' });
}
function arrastaCrop(ev) {
  ev.preventDefault(); ev.stopPropagation();
  const r = rec(), cw = cropW(r), alca = ev.currentTarget;
  try { alca.setPointerCapture(ev.pointerId); } catch {}
  const move = (e) => {
    const b = byId('vwrap').getBoundingClientRect(), q = retVideo();
    SH.cx = Math.round(Math.max(cw / 2, Math.min(r.w - cw / 2, (e.clientX - b.left - q.ox) / q.s)));
    desenhaCrop();
  };
  alca.onpointermove = move;
  alca.onpointerup = () => { alca.onpointermove = null; emit('short'); };
}

// ---- zoom gradual: começa inteiro e aproxima até o animal (1,25–1,4×). trecho.zoom = {cx, cy, z} em px da fonte
function retVideo() {
  const e = v(), r = rec(), ew = e.clientWidth, eh = e.clientHeight, va = r.w / r.h;
  const dw = Math.min(ew, eh * va), dh = dw / va;
  return { ox: (ew - dw) / 2, oy: (eh - dh) / 2, s: dw / r.w };
}
function desenhaZoom() {
  if (I < 0) return;
  const z = seg().zoom, on = MODO === 'rec' && z && !PREVIA;
  byId('zbox').style.display = byId('zdot').style.display = on ? 'block' : 'none';
  byId('btnZoomDel').disabled = byId('btnZoomPrev').disabled = byId('btnZoomIni').disabled = byId('btnZoomFim').disabled = !z;
  byId('btnZoomIniDel').hidden = !(z && z.ini != null); byId('btnZoomFimDel').hidden = !(z && z.fim != null);
  desenhaMarcasZoom(on);
  if (!on) return;
  const r = rec(), q = retVideo();
  const bw = r.w / z.z, bh = r.h / z.z;
  const bx = Math.min(Math.max(z.cx - bw / 2, 0), r.w - bw), by = Math.max(0, Math.min(Math.max(z.cy - bh / 2, 0), r.h * 0.958 - bh));
  Object.assign(byId('zbox').style, { left: q.ox + bx * q.s + 'px', top: q.oy + by * q.s + 'px', width: bw * q.s + 'px', height: bh * q.s + 'px' });
  Object.assign(byId('zdot').style, { left: q.ox + z.cx * q.s + 'px', top: q.oy + z.cy * q.s + 'px' });
}
function comecaMira() { if (MODO !== 'rec' || PREVIA) return; MIRA = true; v().pause(); byId('zpick').style.display = 'block'; byId('zmsg').textContent = t('clique no centro do animal…'); }
function mira(ev) {
  const q = retVideo(), r = rec(), b = byId('zpick').getBoundingClientRect();
  const cx = (ev.clientX - b.left - q.ox) / q.s, cy = (ev.clientY - b.top - q.oy) / q.s;
  byId('zpick').style.display = 'none'; MIRA = false;
  if (cx < 0 || cy < 0 || cx > r.w || cy > r.h) { byId('zmsg').textContent = t('fora do quadro'); return; }
  seg().zoom = { cx: Math.round(cx), cy: Math.round(cy), z: +byId('zr').value };
  byId('zmsg').textContent = t('a moldura tracejada é onde o zoom termina — arraste para ajustar');
  emit('rec', I); desenhaZoom();
}
// arrastar a moldura do zoom para ajustar o lugar depois de marcar (08/12/2026)
function arrastaZoom(ev) {
  const z = seg().zoom;
  if (!z || MODO !== 'rec' || PREVIA || MIRA) return;
  ev.preventDefault(); ev.stopPropagation();
  const alvo = ev.currentTarget, r = rec(), q = retVideo(), bw = r.w / z.z, bh = r.h / z.z;
  // começa do centro da moldura como ela aparece (o centro do zoom fica sempre dentro do quadro, como no vídeo)
  const lim = (cx, cy) => [Math.max(bw / 2, Math.min(r.w - bw / 2, cx)), Math.max(bh / 2, Math.min(r.h * 0.958 - bh / 2, cy))];
  const [cx0, cy0] = lim(z.cx, z.cy), x0 = ev.clientX, y0 = ev.clientY;
  let mexeu = false;
  v().pause();
  try { alvo.setPointerCapture(ev.pointerId); } catch {}
  alvo.onpointermove = (e) => {
    if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 2) mexeu = true;
    const [cx, cy] = lim(cx0 + (e.clientX - x0) / q.s, cy0 + (e.clientY - y0) / q.s);
    z.cx = Math.round(cx); z.cy = Math.round(cy); desenhaZoom();
  };
  alvo.onpointerup = () => {
    alvo.onpointermove = null; alvo.onpointerup = null;
    if (mexeu) { byId('zmsg').textContent = t('lugar do zoom ajustado'); emit('rec', I); }
  };
}
function nivelZoom() {
  byId('zl').textContent = (+byId('zr').value).toFixed(2) + '×';
  if (I >= 0 && seg().zoom) { seg().zoom.z = +byId('zr').value; emit('rec', I); desenhaZoom(); }
}
// ---- onde o zoom começa e onde volta ao quadro inteiro (07/12/2026), em segundos do VÍDEO: trecho.zoom.ini / .fim.
// Sem "ini" = automático (1,5 s depois do início do trecho); sem "fim" = fica aproximado até o fim do trecho.
// O servidor (gerador.zoom) confere de novo: cada movimento com pelo menos 1 s, a saída só depois de a entrada terminar.
const Z_MOV = 1.0, Z_IN = 4.0;
function zIni() {
  const z = seg().zoom, [a, b] = faixa();
  return z && z.ini != null ? { t: +z.ini, auto: false } : { t: a + Math.min(1.5, (b - a) * 0.25), auto: true };
}
const limitesIni = () => { const [a, b] = faixa(), z = seg().zoom; return [a, Math.min(b - Z_MOV - 0.3, z && z.fim != null ? z.fim - Z_MOV : 1e9)]; };
const limitesFim = () => { const b = faixa()[1]; return [zIni().t + Z_MOV, b - Z_MOV]; };
function ajustaMarcasZoom(sg) {
  const z = sg && sg.zoom; if (!z) return;
  const a = +sg.a || 0, b = +sg.b || rec().dur;
  if (z.ini != null && (z.ini < a || z.ini > b - Z_MOV - 0.3)) delete z.ini;
  if (z.fim != null && (z.fim > b - Z_MOV || z.fim < (z.ini != null ? z.ini : a) + Z_MOV)) delete z.fim;
}
function marcaZoom(k) {
  if (MODO !== 'rec' || PREVIA || I < 0) return;
  const z = seg().zoom, tt = +fx(v().currentTime);
  if (!z) { toast(t('Marque o animal primeiro (Z) — depois, onde o zoom começa e onde termina'), 'err', 3500); return; }
  if (k === 'ini') {
    const [lo, hi] = limitesIni();
    if (tt < lo || tt > hi) { toast(z.fim != null && tt > hi && tt <= faixa()[1] - Z_MOV - 0.3 ? t('O zoom precisa começar pelo menos 1 s antes do zoom out') : t('O zoom precisa começar dentro do trecho, com pelo menos 1 s até o fim'), 'err', 3500); return; }
    z.ini = tt; byId('zmsg').textContent = t('o zoom começa em {s} s', { s: fx(tt) });
  } else {
    const [lo, hi] = limitesFim();
    if (tt < lo) { toast(t('O zoom out precisa ficar pelo menos 1 s depois do começo do zoom'), 'err', 3500); return; }
    if (tt > hi) { toast(t('O zoom out precisa de pelo menos 1 s antes do fim do trecho'), 'err', 3500); return; }
    z.fim = tt; byId('zmsg').textContent = t('volta ao quadro inteiro em {s} s', { s: fx(tt) });
  }
  emit('rec', I); desenhaZoom();
}
function tiraMarcaZoom(k) { const z = seg().zoom; if (!z) return; delete z[k]; byId('zmsg').textContent = ''; emit('rec', I); desenhaZoom(); }
function desenhaMarcasZoom(on) {
  const zi = byId('tlZi'), zf = byId('tlZf'), mv = byId('tlZmov');
  zi.style.display = zf.style.display = mv.style.display = 'none';
  if (!on) return;
  const d = rec().dur, z = seg().zoom, ini = zIni(), fim = z.fim != null ? +z.fim : faixa()[1];
  zi.style.display = mv.style.display = 'block'; zi.style.left = (ini.t / d) * 100 + '%'; zi.classList.toggle('auto', ini.auto);
  zi.title = ini.auto ? t('o zoom começa aqui (automático) — arraste ou use "Zoom começa aqui"') : t('o zoom começa aqui — arraste para mudar');
  mv.style.left = (ini.t / d) * 100 + '%'; mv.style.width = Math.max(0, ((fim - ini.t) / d) * 100) + '%';
  if (z.fim != null) { zf.style.display = 'block'; zf.style.left = (z.fim / d) * 100 + '%'; zf.title = t('o zoom volta ao quadro inteiro aqui — arraste para mudar'); }
}
function arrastaMarcaZoom(ev, k) {
  if (MODO !== 'rec' || PREVIA || !seg().zoom) return;
  ev.preventDefault(); ev.stopPropagation();
  const alvo = ev.currentTarget, tl = byId('tl').getBoundingClientRect(), d = rec().dur, z = seg().zoom;
  try { alvo.setPointerCapture(ev.pointerId); } catch {}
  v().pause(); ARRASTOU = true;
  alvo.onpointermove = (e) => {
    const [lo, hi] = k === 'ini' ? limitesIni() : limitesFim();
    if (hi < lo) return;
    z[k] = +fx(Math.max(lo, Math.min(hi, ((e.clientX - tl.left) / tl.width) * d)));
    v().currentTime = z[k]; desenhaZoom();
    byId('zmsg').textContent = k === 'ini' ? t('o zoom começa em {s} s', { s: fx(z.ini) }) : t('volta ao quadro inteiro em {s} s', { s: fx(z.fim) });
  };
  alvo.onpointerup = () => { alvo.onpointermove = null; alvo.onpointerup = null; emit('rec', I); };
}
function tiraZoom() { seg().zoom = null; byId('zmsg').textContent = ''; emit('rec', I); if (PREVIA) original(); desenhaZoom(); }
async function previaZoom() {
  const z = seg().zoom; if (!z) return;
  const [a, b] = faixa(); byId('zmsg').innerHTML = '<span class="spinner"></span> ' + t('gerando prévia…');
  try {
    const j = await get('/api/zoompreview', { p: caminho(rec().file), start: a, end: b, cx: z.cx, cy: z.cy, z: z.z,
      ...(z.ini != null ? { ini: z.ini } : {}), ...(z.fim != null ? { fim: z.fim } : {}) });
    PREVIA = true; PARA = null; desenhaZoom();
    byId('blocoTrecho').style.visibility = 'hidden'; byId('btnZoomOrig').hidden = false; byId('btnZoomPrev').hidden = true;
    v().src = j.url; v().play().catch(() => {});
    byId('zmsg').textContent = t('prévia (baixa resolução, sem som)');
  } catch (e) { byId('zmsg').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
}
function original() {
  PREVIA = false; byId('blocoTrecho').style.visibility = ''; byId('btnZoomOrig').hidden = true; byId('btnZoomPrev').hidden = false;
  v().src = videoUrl(caminho(rec().file)); v().currentTime = faixa()[0]; byId('zmsg').textContent = ''; desenha();
}

export function iniciaPlayer() {
  byId('btnFechar').onclick = fechaPlayer;
  byId('player').addEventListener('click', (ev) => { if (ev.target.id === 'player') fechaPlayer(); });
  byId('btnMarkA').onclick = () => marca('a');
  byId('btnMarkB').onclick = () => marca('b');
  byId('btnVerTrecho').onclick = verTrecho;
  byId('abasTrecho').onclick = (ev) => { const b = ev.target.closest('[data-j]'); if (b) trocaTrecho(b.dataset.j); };
  byId('btnZoomMarca').onclick = comecaMira;
  byId('zpick').onclick = mira;
  byId('zbox').onpointerdown = arrastaZoom;
  byId('zbox').onclick = (ev) => ev.stopPropagation();
  byId('zbox').title = t('arraste a moldura para ajustar o lugar do zoom');
  byId('zr').oninput = nivelZoom;
  byId('btnZoomPrev').onclick = previaZoom;
  byId('btnZoomOrig').onclick = original;
  byId('btnZoomDel').onclick = tiraZoom;
  byId('btnZoomIni').onclick = () => marcaZoom('ini');
  byId('btnZoomFim').onclick = () => marcaZoom('fim');
  byId('btnZoomIniDel').onclick = () => tiraMarcaZoom('ini');
  byId('btnZoomFimDel').onclick = () => tiraMarcaZoom('fim');
  byId('tlZi').onpointerdown = (ev) => arrastaMarcaZoom(ev, 'ini');
  byId('tlZf').onpointerdown = (ev) => arrastaMarcaZoom(ev, 'fim');
  byId('tl').onclick = (ev) => { if (ARRASTOU) { ARRASTOU = false; return; } if (PREVIA) return; const b = byId('tl').getBoundingClientRect(); v().currentTime = ((ev.clientX - b.left) / b.width) * rec().dur; };
  v().addEventListener('timeupdate', () => { if (PARA != null && v().currentTime >= PARA) { v().pause(); PARA = null; } desenha(); });
  v().addEventListener('loadedmetadata', () => { desenhaZoom(); desenhaCrop(); });
  window.addEventListener('resize', () => { desenhaZoom(); desenhaCrop(); });
  byId('shcrop').querySelector('.alca').onpointerdown = arrastaCrop;
  document.addEventListener('keydown', (ev) => {
    if (!byId('player').classList.contains('on') || ev.target.tagName === 'INPUT' && ev.target.type !== 'range') return;
    const k = ev.key.toLowerCase();
    if (k === 'escape') { if (MIRA) { MIRA = false; byId('zpick').style.display = 'none'; byId('zmsg').textContent = ''; } else fechaPlayer(); }
    else if (MODO === 'rec' && k === 'z') comecaMira();
    else if (MODO !== 'view' && k === 'i') marca('a');
    else if ((MODO === 'rec' || MODO === 'short') && k === 'o') marca('b');
    else if (MODO !== 'view' && k === 'p') verTrecho();
    else if (MODO === 'rec' && k === 'n') trocaTrecho('novo');
    else if (k === ' ') { ev.preventDefault(); v().paused ? v().play() : v().pause(); }
    else if (k === 'arrowleft' || k === 'arrowright') {
      ev.preventDefault(); v().pause(); v().currentTime += (k === 'arrowleft' ? -1 : 1) * (ev.shiftKey ? 1 : 1 / (rec().fps || 30));
    }
  });
}
