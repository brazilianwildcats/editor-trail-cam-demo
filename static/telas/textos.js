// Tela 4 · Textos do YouTube (.txt) e capa (legendas retiradas em 30/11/2026)
import { byId, esc, mmss, toast } from '../util.js';
import { S, emit, pedidoBase, textosDeSalvos, avisoCapitulos, temposCapitulos, normCapa, FIM_PADRAO } from '../estado.js';
import { post } from '../api.js';
import * as capa from './capa.js';
import { t, locale } from '../i18n.js';

// Câmera trocada (03/12/2026): nos textos já revisados, as tags da câmera antiga (modelo, "Spartan trail camera", visão
// noturna) viram as da câmera escolhida, no mesmo lugar; o resto que o usuário escreveu fica como está.
export function trocaTagsCamera(T, d) {
  const atual = d.cam_tags || [], outras = new Set(d.cam_tags_outras || []);
  if (!atual.length || !T.tags) return;
  const lista = T.tags.split(',').map((x) => x.trim()).filter(Boolean);
  const pos = lista.findIndex((x) => outras.has(x));
  if (pos < 0) return;   // nenhuma tag de outra câmera: nada a trocar (o usuário pode ter tirado de propósito)
  const resto = lista.filter((x) => !outras.has(x) && !atual.includes(x));
  const antes = lista.slice(0, pos).filter((x) => resto.includes(x));
  T.tags = [...antes, ...atual, ...resto.slice(antes.length)].join(', ');
}

// busca o rascunho (linha do tempo atualizada); refazer = descarta os textos revisados
export async function prepara(refazer = false) {
  if (!refazer && S.rascunho && !S.sujoRegs) return true;
  try {
    const d = await post('/api/drafts', pedidoBase());
    S.rascunho = d; S.sujoRegs = false;
    if (refazer || !S.textos) S.textos = textosDeSalvos(d);
    else trocaTagsCamera(S.textos, d);   // trocou de câmera depois de revisar: só as tags da câmera mudam
    if (refazer || !S.capa) S.capa = normCapa(d.cover);
    // o registro da capa saiu do vídeo: volta ao quadro sugerido, mantendo os textos da capa
    if (!S.recs.some((r) => r.file === S.capa.file && r.sp && !r.sp.startsWith('x:'))) S.capa = { ...normCapa(d.cover), lines: S.capa.lines };
    return true;
  } catch (e) { toast(e.message, 'err', 8000); return e.message; }
}

function conta() {
  const n = byId('tt').value.length, g = byId('tg').value.length;
  byId('ttn').textContent = `${n}/100`; byId('ttn').className = 'contador' + (n > 100 ? ' err' : '');
  byId('tgn').textContent = t('{g}/500 caracteres', { g }); byId('tgn').className = 'contador' + (g > 500 ? ' err' : '');
}
function avisoCap() {
  const w = avisoCapitulos();
  byId('chw').innerHTML = w ? `<span class="selo ${temposCapitulos().length ? 'err' : ''}">${esc(w)}</span>` : `<span class="selo ok">${t('capítulos válidos')}</span>`;
}

// textos salvos noutro idioma (o idioma do programa ou a opção escondida mudou, 03/12/2026): avisa e oferece refazer
function avisoIdioma() {
  const lv = (S.pasta && S.pasta.idioma_video) || 'en', lt = (S.textos && S.textos.lang) || 'en';
  const nome = (c) => ((S.pasta && S.pasta.idiomas_video) || []).find((x) => x.code === c)?.nome || c;
  const el = byId('txtIdioma');
  if (lt === lv) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="painel aviso-idioma"><b>${t('Estes textos estão em {a}, mas o vídeo vai sair em {b}.', { a: esc(nome(lt)), b: esc(nome(lv)) })}</b>
    <button class="btn prim peq" id="btnRedoIdioma">${t('Refazer os textos e a capa em {b}', { b: esc(nome(lv)) })}</button></div>`;
  byId('btnRedoIdioma').onclick = async () => {
    if ((await prepara(true)) === true) { S.capa = { ...S.capa, lines: normCapa(S.rascunho.cover).lines }; capa.desenha?.(); desenha(); emit('mudou'); toast(t('Rascunho refeito'), 'ok'); }
  };
}

export function desenha() {
  const T = S.textos, R = S.rascunho; if (!T || !R) return;
  avisoIdioma();
  byId('tt').value = T.title; byId('ta').value = T.alts.join('\n'); byId('ti').value = T.intro; byId('tn').value = T.notes;
  byId('tg').value = T.tags; byId('th').value = T.hashtags;
  const last = R.timeline.length + 1;
  const primeiro = [...R.timeline.map((r) => r.n), last].find((n) => T.chapters[n]?.on);   // o 1º capítulo começa em 0:00
  const linhaCap = (n, off, rot, nome) => {   // nome = sugestão do nome do capítulo (inglês)
    const c = T.chapters[n] || { on: false, name: nome };
    return `<tr class="${c.on ? '' : 'off'}" data-n="${n}"><td class="tempo">${mmss(n === primeiro ? 0 : off)}</td>
      <td style="width:240px"><label class="chk small"><input type="checkbox" data-c="on" ${c.on ? 'checked' : ''}> ${esc(rot)}</label></td>
      <td><input class="campo" data-c="name" value="${esc(c.name ?? nome)}"></td></tr>`;
  };
  byId('tch').innerHTML = `<tr><th>${t('início')}</th><th>${t('registro')}</th><th>${t('nome do capítulo (inglês)')}</th></tr>` +
    R.timeline.map((r) => linhaCap(r.n, r.off, `${r.n} · ${r.label}${r.trecho ? ` (${t('trecho {n}', { n: r.trecho })})` : ''}`, r.label)).join('') +
    (R.partes?.encerramento === false ? '' : linhaCap(last, R.end_off, t('encerramento'), FIM_PADRAO.title));
  conta(); avisoCap();
  fimTxt();
  byId('perOn').checked = R.periodo !== false;
  partes(R.partes);
  vozEstado();
  capa.desenha();
}

const CAIXAS = { pCapa: 'capa', pAbertura: 'abertura', pFim: 'encerramento', pTexto: 'texto_fim', pTextos: 'textos_yt' };

function partes(p) {   // o que entra no vídeo: desmarcado, os controles daquela parte somem
  if (!p) return;
  S.partes = p;
  for (const [id, k] of Object.entries(CAIXAS)) byId(id).checked = p[k] !== false;
  const capaBox = byId('cvmod').parentElement;
  for (const e of capaBox.children) if (!e.classList.contains('tit')) e.hidden = p.capa === false;
  byId('ytCorpo').hidden = p.textos_yt === false;
  byId('fimCorpo').hidden = byId('fimCorpoOp').hidden = p.encerramento === false;
  byId('textoCorpo').hidden = p.texto_fim === false;
}

let vozLigada = true;   // a escolha guardada da caixa (vale para todas as edições)

async function vozEstado(extra = {}) {   // voz no encerramento: a caixa só aparece se houver gravação no idioma do vídeo
  const v = await post('/api/voz', extra);
  byId('vozBox').hidden = !v.tem; vozLigada = v.on; S.voz = { tem: v.tem, usa: false };
  vozCaixa();
}

function vozCaixa() {   // texto do encerramento alterado: a gravação fala o padrão, então a caixa trava e a voz não entra
  const F = S.fimTxt, mudou = (v, pad) => !!v.trim() && v.trim() !== pad;
  const alterado = F.edit && (mudou(F.title, FIM_PADRAO.title) || mudou(F.sub, FIM_PADRAO.sub));
  byId('vozOn').disabled = alterado;
  byId('vozOn').checked = vozLigada && !alterado;
  if (S.voz) S.voz.usa = vozLigada && !alterado;
  byId('vozNota').textContent = alterado ? t('O texto foi alterado, então a gravação não é usada neste vídeo')
    : t('A gravação fala o texto padrão; o som do vídeo abaixa enquanto ela toca');
}

function fimTxt() {   // textos do encerramento: padrão até marcar a caixa
  const F = S.fimTxt;
  byId('fimEdit').checked = F.edit;
  byId('fimT').value = F.edit ? F.title : FIM_PADRAO.title; byId('fimS').value = F.edit ? F.sub : FIM_PADRAO.sub;
  byId('fimT').disabled = byId('fimS').disabled = !F.edit;
  vozCaixa();
}

export function inicia() {
  const liga = (id, f, conv = (x) => x) => byId(id).addEventListener('input', () => { S.textos[f] = conv(byId(id).value); conta(); emit('mudou'); });
  liga('tt', 'title'); liga('ta', 'alts', (v) => v.split('\n')); liga('ti', 'intro'); liga('tn', 'notes'); liga('tg', 'tags'); liga('th', 'hashtags');
  byId('tch').addEventListener('input', (ev) => {
    const tr = ev.target.closest('tr[data-n]'); if (!tr) return;
    const n = +tr.dataset.n, c = (S.textos.chapters[n] ||= { on: false, name: tr.querySelector('[data-c=name]').value });
    if (ev.target.dataset.c === 'on') { c.on = ev.target.checked; tr.classList.toggle('off', !c.on); }
    else c.name = ev.target.value;
    avisoCap(); emit('mudou');
  });
  byId('btnRedo').onclick = async () => {
    if (!confirm(t('Refazer o rascunho? Os textos revisados nesta tela serão substituídos (a capa continua).'))) return;
    if ((await prepara(true)) === true) { desenha(); toast(t('Rascunho refeito'), 'ok'); }
  };
  byId('fimEdit').onchange = () => {
    const F = S.fimTxt; F.edit = byId('fimEdit').checked;
    if (F.edit && !F.title && !F.sub) { F.title = FIM_PADRAO.title; F.sub = FIM_PADRAO.sub; }
    fimTxt(); emit('mudou');
  };
  byId('perOn').onchange = async () => {   // 2ª intro (10/12/2026): muda o começo do vídeo, então os tempos dos capítulos mudam
    try {
      await post('/api/periodo', { on: byId('perOn').checked });
      S.sujoRegs = true;
      if ((await prepara()) === true) desenha();
      toast(byId('perOn').checked ? t('Período dos registros ligado') : t('Período dos registros desligado'), 'ok');
    } catch (e) { toast(e.message, 'err', 8000); }
  };
  for (const [id, k] of Object.entries(CAIXAS)) byId(id).onchange = async () => {
    try {
      const p = await post('/api/partes', { [k]: byId(id).checked });
      partes(p);
      if (k === 'abertura' || k === 'encerramento') {   // muda a duração: os tempos dos capítulos mudam
        S.sujoRegs = true;
        if ((await prepara()) === true) desenha();
      } else if (k === 'capa' && p.capa) capa.desenha();
      emit('mudou');
    } catch (e) { toast(e.message, 'err', 8000); }
  };
  byId('vozOn').onchange = async () => {
    try {
      await vozEstado({ on: byId('vozOn').checked });
      emit('mudou');
      toast(byId('vozOn').checked ? t('Voz no encerramento ligada') : t('Voz no encerramento desligada'), 'ok');
    } catch (e) { toast(e.message, 'err', 8000); }
  };
  byId('fimT').oninput = () => { S.fimTxt.title = byId('fimT').value; vozCaixa(); emit('mudou'); };
  byId('fimS').oninput = () => { S.fimTxt.sub = byId('fimS').value; vozCaixa(); emit('mudou'); };
  capa.inicia();
}
