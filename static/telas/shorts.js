// Tela 5 · Shorts (30/11/2026): marcado por padrão; a pessoa escolhe de 1 a 5 vídeos (um Short por vídeo)
// ou marca "Não quero fazer Shorts". Recorte vertical 9:16 arrastável, trecho, capa e título; texto final editável.
import { byId, esc, fx, toast, nomeArq } from '../util.js';
import { S, emit, on, caminho, rotulo, podeShort, recDe, shortsValidos, primeiro, fimMax,
  SHORT_MAX, SHORT_LEN, SHORT_FIM_PADRAO, segsShort, durShort, novoTrechoShort, tvid } from '../estado.js';
import { thumbUrl } from '../api.js';
import { abrePlayer } from '../player.js';
import { t } from '../i18n.js';

const cropW = (r) => Math.round(r.h * 9 / 16 / 2) * 2;
const enDe = (r) => (r.sp.startsWith('s:') ? S.pasta.species[+r.sp.slice(2)][0] : '');
const videoPt = () => (S.pasta.idioma_video || 'en') === 'pt';
// nome da espécie no idioma do vídeo (português: nome popular cadastrado; sem ele, o inglês)
const nomeVid = (r) => {   // alemão (08/12/2026): nome alemão do iNaturalist; sem ele, o inglês
  const en = enDe(r), lv = S.pasta.idioma_video || 'en'; if (!en || lv === 'en') return en;
  const sci = S.pasta.species[+r.sp.slice(2)][1]; return ((lv === 'de' ? S.pasta.de : S.pasta.pt) || {})[sci] || en;
};

function novo(r) {
  const p = primeiro(r), a = +p.a || 0, b = Math.min(+p.b || r.dur, a + SHORT_LEN[1], fimMax(r));
  const en = nomeVid(r);   // nome no idioma do vídeo (03/12/2026)
  const cx = p.zoom && p.zoom.cx != null ? p.zoom.cx : r.w / 2;   // começa no animal marcado no zoom, se houver
  return { file: r.file, a: +fx(a), b: +fx(b), cx: Math.round(cx), segs: [{ a: +fx(a), b: +fx(b), cx: Math.round(cx) }],
    t: +fx(a + Math.min(2, (b - a) / 2)),
    l1: (en ? (videoPt() ? en.split(' ')[0] : en.split(' ').slice(-1)[0]) : tvid('WILDLIFE')).toUpperCase(),
    l2: tvid(r.night ? 'AT NIGHT' : 'UP CLOSE'), side: 'right',
    title: tvid('{n} on the Trail Camera #Shorts').replace('{n}', en || tvid('Wildlife')), tag: 'alto' };
}

export function desenha() {
  if (!S.pasta) return;
  const on = S.shorts.on;
  byId('shOn').checked = on; byId('shOff').checked = !on;
  byId('shCorpo').hidden = !on;
  const fe = S.shorts.end;
  byId('shFimEdit').checked = fe.edit;
  byId('shF1').value = fe.edit ? fe.l1 || SHORT_FIM_PADRAO.l1 : SHORT_FIM_PADRAO.l1;
  byId('shF2').value = fe.edit ? fe.l2 || SHORT_FIM_PADRAO.l2 : SHORT_FIM_PADRAO.l2;
  byId('shF1').disabled = byId('shF2').disabled = !fe.edit;
  previaFim();
  byId('shDur').textContent = `${S.shorts.endDur} s`; byId('shDurMenos').disabled = S.shorts.endDur <= 3;
  if (!on) return;
  const sel = shortsValidos();
  const cands = S.recs.map((r, i) => [r, i]).filter(([r]) => podeShort(r));
  byId('shQtd').textContent = t('{n} de {m} escolhidos', { n: sel.length, m: SHORT_MAX });
  byId('shLista').innerHTML = cands.length ? cands.map(([r, i]) => {
    const k = sel.findIndex((x) => x.file === r.file);
    return `<div class="mini ${k >= 0 ? 'sel' : ''}" data-f="${esc(r.file)}"><img loading="lazy" src="${thumbUrl(caminho(r.file), (+primeiro(r).a || 0) + 1, 360)}" alt="">
      ${k >= 0 ? `<span class="selo amb marca-sh">Short ${k + 1}</span>` : ''}
      <div class="b"><span class="n">${i + 1}</span> · ${esc(rotulo(r))}<br><span class="mut">${r.dur.toFixed(0)} s${r.night ? ' · ' + t('noite') : ''}</span></div></div>`;
  }).join('') : `<div class="vazio">${t('Nenhum registro com animal para Shorts.')}</div>`;
  byId('shLista').querySelectorAll('.mini').forEach((m) => (m.onclick = () => alterna(m.dataset.f)));
  byId('shEditores').innerHTML = sel.map((x, k) => editor(x, k)).join('');
  sel.forEach((x, k) => liga(x, k));
}

function alterna(file) {
  const it = S.shorts.items, k = it.findIndex((x) => x.file === file);
  if (k >= 0) it.splice(k, 1);
  else {
    if (it.length >= SHORT_MAX) { toast(t('No máximo {n} Shorts', { n: SHORT_MAX }), 'err'); return; }
    it.push(novo(recDe(file)));
    const ord = (f) => S.recs.findIndex((r) => r.file === f);   // Shorts em ordem cronológica
    it.sort((p, q) => ord(p.file) - ord(q.file));
  }
  desenha(); emit('mudou');
}

function aviso(x) {
  const d = durShort(x), n = segsShort(x).length;
  const tot = n > 1 ? t('{d} s no total ({n} trechos)', { d: fx(d), n }) : `${fx(d)} s`;
  if (d < 3) return `<span class="selo err">${t('curto demais')}</span>`;
  if (d < SHORT_LEN[0]) return `<span class="selo">${tot} · ${t('menos de {n} s', { n: SHORT_LEN[0] })}</span>`;
  if (d > SHORT_LEN[1]) return `<span class="selo">${tot} · ${t('mais de {n} s', { n: SHORT_LEN[1] })}</span>`;
  return `<span class="selo ok">${tot}</span>`;
}

const ativo = (x) => { const ss = segsShort(x); x._j = Math.max(0, Math.min(ss.length - 1, x._j || 0)); return ss[x._j]; };
const quadro = (x) => (ativo(x).a <= x.t && x.t <= ativo(x).b ? x.t : ativo(x).a + Math.min(1, (ativo(x).b - ativo(x).a) / 2));

// trechos do Short (03/12/2026): uma linha por trecho; o ativo é o que aparece no quadro e o que o retângulo enquadra
function linhasTrechos(x) {
  const ss = segsShort(x), um = ss.length === 1;
  return ss.map((g, j) => `<div class="linha sh-trecho ${j === x._j ? 'on' : ''}" data-j="${j}">
      <button class="btn peq ${j === x._j ? 'prim' : 'fantasma'}" data-acao="ativa" title="${t('ver e enquadrar este trecho')}">${um ? t('Trecho') : `T${j + 1}`}</button>
      <input type="number" class="campo" data-s="a" step="0.1" min="0" value="${g.a}">
      <span class="mut small">${t('até')}</span><input type="number" class="campo" data-s="b" step="0.1" min="0" value="${g.b}"><span class="mut small">s</span>
      <button class="btn peq" data-acao="ver" title="${t('Marcar início e fim no vídeo')}">${um ? t('Marcar início e fim no vídeo') : '▶'}</button>
      ${um ? '' : `<button class="btn peq fantasma" data-acao="apaga" title="${t('tirar este trecho')}">✕</button>`}</div>`).join('') +
    `<div class="linha"><button class="btn peq" data-acao="novo">${t('+ Trecho')}</button>
      <span data-av>${aviso(x)}</span>
      <span class="small faint">${t('trechos do mesmo vídeo, emendados com corte seco — pule o tempo vazio')}</span></div>`;
}

function editor(x, k) {
  const r = recDe(x.file), i = S.recs.indexOf(r);
  ativo(x);
  return `<div class="painel sh-ed" data-k="${k}">
    <div class="tit"><h2>Short ${k + 1} · ${esc(rotulo(r))}</h2><p>${t('registro {n}', { n: i + 1 })} · ${esc(nomeArq(r))}</p>
      <button class="btn peq fantasma" data-acao="tira" style="margin-left:auto">${t('Tirar')}</button></div>
    <div class="sh-grade">
      <div><div class="sh-palco" data-palco><img draggable="false" src="${thumbUrl(caminho(r.file), quadro(x), 640)}" alt="">
        <div class="sh-crop" style="width:${cropW(r) / r.w * 100}%"><div class="sh-tag ${x.tag === 'baixo' ? 'baixo' : ''}">${t('etiqueta')}</div></div></div>
        <p class="small faint" style="margin:6px 0 0" data-dica>${segsShort(x).length > 1 ? t('arraste o retângulo para o animal no trecho {j} — cada trecho tem o seu enquadramento', { j: x._j + 1 })
          : t('arraste o retângulo para o animal — é o que aparece no Short (vertical)')}</p></div>
      <div class="sh-campos">
        <div data-trechos>${linhasTrechos(x)}</div>
        <label class="rot">${t('Título do YouTube')}<input class="campo" data-c="title" maxlength="100" value="${esc(x.title)}"></label>
        <div class="linha"><b class="small">${t('Capa')}</b>
          <input class="campo" data-c="l1" placeholder="${t('linha 1 (amarela)')}" value="${esc(x.l1)}">
          <input class="campo" data-c="l2" placeholder="${t('linha 2 (branca)')}" value="${esc(x.l2)}"></div>
        <div class="linha"><span class="mut small">${t('quadro da capa em')}</span><input type="number" class="campo" data-c="t" step="0.1" min="0" value="${x.t}">
          <span class="mut small">${t('s · câmera')}</span><select class="campo" data-c="side"><option value="right">${t('à direita')}</option><option value="left" ${x.side === 'left' ? 'selected' : ''}>${t('à esquerda')}</option></select></div>
        <div class="linha"><b class="small">${t('Etiqueta')}</b><select class="campo" data-c="tag">
          <option value="alto">${t('no alto (padrão)')}</option><option value="baixo" ${x.tag === 'baixo' ? 'selected' : ''}>${t('embaixo — animal no alto')}</option></select>
          <span class="small faint">${t('fora das áreas que o YouTube cobre no celular')}</span></div>
      </div></div></div>`;
}

function posCrop(x, el) {
  const r = recDe(x.file), cw = cropW(r), g = ativo(x);
  const left = Math.max(0, Math.min(r.w - cw, (g.cx ?? r.w / 2) - cw / 2));
  el.querySelector('.sh-crop').style.left = (left / r.w * 100) + '%';
}

function redesenhaTrechos(x, k) {   // depois de criar/apagar/ativar um trecho: só o editor deste Short
  const el = byId('shEditores').querySelector(`.sh-ed[data-k="${k}"]`);
  el.outerHTML = editor(x, k); liga(x, k);
}

function liga(x, k) {
  const el = byId('shEditores').querySelector(`.sh-ed[data-k="${k}"]`), r = recDe(x.file);
  posCrop(x, el);
  const palco = el.querySelector('[data-palco]');
  palco.onpointerdown = (ev) => {
    try { palco.setPointerCapture(ev.pointerId); } catch {}
    const move = (e) => {
      const b = palco.getBoundingClientRect(), cw = cropW(r);
      ativo(x).cx = Math.round(Math.max(cw / 2, Math.min(r.w - cw / 2, (e.clientX - b.left) / b.width * r.w)));
      segsShort(x); posCrop(x, el);
    };
    move(ev);
    palco.onpointermove = move;
    palco.onpointerup = () => { palco.onpointermove = null; emit('mudou'); };
  };
  el.querySelectorAll('[data-c]').forEach((c) => (c.oninput = c.onchange = () => {
    const f = c.dataset.c;
    x[f] = f === 't' ? Math.max(0, +c.value || 0) : c.value;
    if (f === 't' && c.type === 'number' && x.t > r.dur) x.t = r.dur;
    if (f === 't' && (c.type === 'number')) {   // quadro da capa: mostra o trecho em que ele cai
      const j = segsShort(x).findIndex((g) => g.a <= x.t && x.t <= g.b);
      if (j >= 0 && j !== x._j) { x._j = j; emit('mudou'); redesenhaTrechos(x, k); return; }
      el.querySelector('[data-palco] img').src = thumbUrl(caminho(r.file), quadro(x), 640);
    }
    if (f === 'tag') el.querySelector('.sh-tag').classList.toggle('baixo', x.tag === 'baixo');
    emit('mudou');
  }));
  el.querySelectorAll('.sh-trecho').forEach((ln) => {
    const j = +ln.dataset.j, g = segsShort(x)[j];
    ln.querySelectorAll('[data-s]').forEach((c) => (c.onchange = () => {
      g[c.dataset.s] = Math.max(0, Math.min(fimMax(r), +c.value || 0));
      x._j = j; segsShort(x); x._j = x.segs.indexOf(g);
      emit('mudou'); redesenhaTrechos(x, k);
    }));
    ln.querySelector('[data-acao=ativa]').onclick = () => { x._j = j; redesenhaTrechos(x, k); };
    ln.querySelector('[data-acao=ver]').onclick = () => { x._j = j; abrePlayer(S.recs.indexOf(r), 'short', 0, g, x); };
    const ap = ln.querySelector('[data-acao=apaga]');
    if (ap) ap.onclick = () => { x.segs.splice(j, 1); x._j = Math.max(0, j - 1); segsShort(x); emit('mudou'); redesenhaTrechos(x, k); };
  });
  el.querySelector('[data-acao=novo]').onclick = () => {
    const j = novoTrechoShort(x, r);
    if (j < 0) { toast(t('Não há espaço livre de 1 s neste vídeo para outro trecho'), 'err', 3500); return; }
    x._j = j; emit('mudou'); redesenhaTrechos(x, k);
    toast(t('Trecho {n} criado — ajuste o início e o fim e o enquadramento', { n: j + 1 }), 'ok', 3000);
  };
  el.querySelector('[data-acao=tira]').onclick = () => alterna(x.file);
}

function previaFim() {
  const fe = S.shorts.end;
  byId('shPrevFim').innerHTML = `<b>${esc((fe.edit && fe.l1.trim()) || SHORT_FIM_PADRAO.l1)}</b><span>${esc((fe.edit && fe.l2.trim()) || SHORT_FIM_PADRAO.l2)}</span><i></i>`;
}

export function inicia() {
  on('short', () => { desenha(); emit('mudou'); });   // início/fim marcados no player
  const modo = () => { S.shorts.on = byId('shOn').checked; desenha(); emit('mudou'); };
  byId('shOn').onchange = modo; byId('shOff').onchange = modo;
  byId('shFimEdit').onchange = () => {
    const fe = S.shorts.end; fe.edit = byId('shFimEdit').checked;
    if (fe.edit && !fe.l1 && !fe.l2) { fe.l1 = SHORT_FIM_PADRAO.l1; fe.l2 = SHORT_FIM_PADRAO.l2; }
    desenha(); emit('mudou');
  };
  const dur = (k) => { S.shorts.endDur = Math.max(3, Math.min(20, S.shorts.endDur + k)); desenha(); emit('mudou'); };
  byId('shDurMenos').onclick = () => dur(-1); byId('shDurMais').onclick = () => dur(1);
  byId('shF1').oninput = () => { S.shorts.end.l1 = byId('shF1').value; previaFim(); emit('mudou'); };
  byId('shF2').oninput = () => { S.shorts.end.l2 = byId('shF2').value; previaFim(); emit('mudou'); };
}
