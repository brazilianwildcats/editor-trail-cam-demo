// Tela 6 · Revisar e editar: resumo antes de converter, conversão por fases e resultado.
import { byId, esc, mmss, tamanho, toast, join } from '../util.js';
import { S, emit, pedidoBase, textosParaServidor, avisoCapitulos, duracaoFim, videoFim, nomeEsp, temposCapitulos,
  shortsParaServidor, shortsValidos, rotulo, recDe, FIM_PADRAO, durShort, segsShort } from '../estado.js';
import { get, post, videoUrl, imgUrl } from '../api.js';
import { t, tp, idioma, locale } from '../i18n.js';

const FASES = () => [   // traduzidas ao desenhar (t() só depois que o idioma carregou)
  ['prep', t('Texto do YouTube, capa e sonoridade')], ['ov', t('Sobreposições: intro, etiquetas, avisos, contador REC')],
  ['p1', t('Conversão — passo 1 de 2')], ['p2', t('Conversão — passo 2 de 2')], ['sh', t('Shorts')], ['fim', t('Pronto')]];
let JOB = null, TIMER = null, GPU = null;   // GPU = {ok, nome, marca} da placa de vídeo (testada uma vez; NVIDIA, AMD, Intel ou Apple)

// tempo estimado (03/12/2026): pelo ritmo das últimas conversões deste PC (/api/tempos, mediana das 8 últimas de cada
// modo); sem histórico, os números medidos em 30/11–01/12/2026: CPU 2 passos ≈ 130 Mpx/s por passo; placa ≈ 480 Mpx/s;
// YouTube (processador, 1 passo, medium) ≈ 260 Mpx/s
let TEMPOS = null, TEMPOS_PEDIDO = false;
const PADRAO_ENC = { gpu: 480e6, yt: 260e6, max: 65e6, pv: 1500e6 }, PADRAO_FIXO = { gpu: 30, yt: 45, max: 60, pv: 20 };
function carregaTempos(depois) {
  if (TEMPOS_PEDIDO) return; TEMPOS_PEDIDO = true;
  get('/api/tempos').then((r) => { TEMPOS = r; if (depois) depois(); }).catch(() => { TEMPOS = {}; });
}
// segundos previstos de cada passo: preparo, sobreposições, conversão do vídeo principal e Shorts
function prevePassos(modo, w, h, fps, dur, shDur) {
  const T = TEMPOS || {}, px = w * h * fps, min = dur / 60, enc = (T.enc || {})[modo] || PADRAO_ENC[modo];
  const sh = (T.sh || {})[modo] || enc;
  return { prep: (T.prep || {})[modo] != null ? T.prep[modo] * min : PADRAO_FIXO[modo] / 2,
    ov: T.ov != null ? T.ov * min : PADRAO_FIXO[modo] / 2,
    enc: dur * px / enc, sh: shDur ? shDur * 810 * 1440 * fps / sh : 0, n: (T.n || {})[modo] || 0 };
}
function estimativa(modo) {
  const P = S.pasta, R = S.rascunho; if (!P || !R) return '';
  const [w, h, fps] = (P.principal || '1920x1080@30').split(/[x@]/).map(Number);
  const shDur = modo !== 'pv' && S.shorts.on ? shortsValidos().reduce((a, x) => a + durShort(x), 0) : 0;
  const e = prevePassos(modo, w, h, fps, R.total, shDur), s = e.prep + e.ov + e.enc + e.sh;
  const dica = e.n ? tp(e.n, 'pelo tempo da última conversão neste computador', 'pelo tempo das últimas {n} conversões neste computador')
    : t('estimativa padrão (fica mais certa depois da 1ª conversão)');
  return `<span title="${esc(dica)}">~${Math.max(1, Math.round(s / 60))} min · ${t('termina por volta de {h}', { h: horaTxt(Date.now() / 1000 + s) })}</span>`;
}

function formatoTxt(modo) {   // formato do arquivo que o botão gera, bem curto
  const [w, h, fps] = ((S.pasta && S.pasta.principal) || '1920x1080@30').split(/[x@]/).map(Number);
  return modo === 'pv' ? 'H.264 · MP4 · 960 px' : `${modo === 'gpu265' ? 'H.265' : 'H.264'} · MP4 · ${w}×${h} · ${fps} fps`;
}

function item(tipo, html) { const ic = { ok: '✓', av: '!', er: '✕' }[tipo]; return `<li><span class="ic ${tipo}">${ic}</span><span>${html}</span></li>`; }

export function desenhaRevisao() {
  const R = S.rascunho, T = S.textos; if (!R || !T) return;
  if (!TEMPOS) carregaTempos(() => { if (!byId('revisao').hidden) desenhaRevisao(); });   // estimativas pelo histórico
  const usados = S.recs.filter((r) => r.sp && !r.sp.startsWith('x:'));
  const exc = S.recs.length - usados.length;
  const esp = [...new Set(usados.filter((r) => r.sp.startsWith('s:')).map((r) => r.sp))];
  const longos = usados.filter((r) => r.trechos.some((x) => x.b - x.a > S.pasta.max_len + 0.05));
  const zooms = usados.reduce((s, r) => s + r.trechos.filter((x) => x.zoom).length, 0);
  const nreg = R.timeline.length, varios = usados.filter((r) => r.trechos.length > 1).length;
  const temps = usados.filter((r) => String(r.temp).trim() !== '').length;
  const lf = duracaoFim();
  const avCap = avisoCapitulos();
  const cam = S.pasta.cameras[S.cam];
  const li = [], shs = S.shorts.on ? shortsValidos() : [];
  li.push(item('ok', t('Câmera <b>{c}</b> · {w}×{h} a {fps} fps', { c: esc(cam), w: S.recs[0].w, h: S.recs[0].h, fps: S.recs[0].fps })));
  li.push(item('ok', tp(nreg, '{n} registro em ordem cronológica', '{n} registros em ordem cronológica') + (varios ? ` (${tp(varios, '{n} vídeo com vários trechos', '{n} vídeos com vários trechos')})` : '') + (exc ? ` · ${tp(exc, '{n} excluído', '{n} excluídos')}` : '')));
  li.push(item(esp.length ? 'ok' : 'av', esp.length ? t('Espécies: {l}', { l: esp.map((s) => esc(nomeEsp(+s.slice(2)))).join(', ') }) : t('Nenhuma espécie com etiqueta')));
  if (longos.length) li.push(item('av', t('Trechos com mais de 20 s: {l}', { l: longos.map((r) => S.recs.indexOf(r) + 1).join(', ') })));
  const P = S.rascunho?.partes || {};
  if (P.encerramento === false) li.push(item('ok', t('Sem encerramento no fim do vídeo')));
  else li.push(item(lf < S.pasta.end_len[0] ? 'av' : 'ok', t('Encerramento: foto do registro {n} · {s} s', { n: S.recs.indexOf(videoFim()) + 1, s: lf.toFixed(1) }) + (lf < S.pasta.end_len[0] ? ' ' + t('(câmera lenta)') : '')));
  li.push(item('ok', S.showTemp ? t('Temperatura no vídeo: {a} de {b} vídeos', { a: temps, b: usados.length }) : t('Temperatura no vídeo: desligada')));
  if (!S.showRec) li.push(item('ok', t('Contador REC desligado')));
  if (!S.showMoon) li.push(item('ok', t('Fase da lua desligada')));
  if (!S.showEco) li.push(item('ok', t('Ficha ecológica desligada')));
  if (!S.showDays) li.push(item('ok', t('Sem o aviso de dias passados')));
  if (S.rascunho?.partes?.textos_yt === false) li.push(item('ok', t('Sem os textos do YouTube')));
  li.push(item('ok', zooms ? tp(zooms, 'Zoom gradual em {n} trecho', 'Zoom gradual em {n} trechos') : t('Sem zoom')));
  li.push(item(avCap && temposCapitulos().length ? 'av' : 'ok', avCap ? t('Capítulos: {c}', { c: esc(avCap) }) : t('Capítulos: {n}, todos válidos', { n: temposCapitulos().length })));
  li.push(item(T.title.trim() ? (T.title.length > 100 ? 'er' : 'ok') : 'er', T.title.trim() ? t('Título: “{t}”', { t: esc(T.title) }) : t('Falta o título')));
  li.push(item(T.tags.length > 500 ? 'av' : 'ok', t('Tags: {n} caracteres', { n: T.tags.length })));
  if (P.abertura === false) li.push(item('ok', t('Sem a abertura com a câmera')));
  if (P.capa === false) li.push(item('ok', t('Sem capa')));
  if (P.encerramento !== false && P.texto_fim === false) li.push(item('ok', t('Encerramento só com a imagem')));
  if (P.encerramento !== false && P.texto_fim !== false && S.voz && S.voz.tem) li.push(item('ok', S.voz.usa ? t('Voz no encerramento: ligada') : t('Voz no encerramento: desligada')));
  if (P.encerramento !== false && P.texto_fim !== false) li.push(item('ok', S.fimTxt.edit ? t('Encerramento: “{a}” / “{b}”', { a: esc(S.fimTxt.title.trim() || FIM_PADRAO.title), b: esc(S.fimTxt.sub.trim() || FIM_PADRAO.sub) }) : t('Encerramento: textos padrão')));
  li.push(item('ok', shs.length ? `Shorts (${shs.length}): ${shs.map((x, k) => `${k + 1} · ${esc(rotulo(recDe(x.file)))} (${durShort(x).toFixed(0)} s${segsShort(x).length > 1 ? ' · ' + t('{n} trechos', { n: segsShort(x).length }) : ''})`).join(', ')}${S.shorts.end.edit ? ' · ' + t('final editado') : ''} · ${t('texto final {s} s', { s: S.shorts.endDur })}` : t('Sem Shorts')));
  byId('revisao').innerHTML = `
    <div class="cab"><div><h1>${t('Revisar e editar')}</h1><p class="sub">${t('Confira o resumo. A edição gera o vídeo, a capa e o .txt do YouTube na pasta <b>Edição</b> (arquivos com o mesmo nome são substituídos; nada nos originais é alterado).')}</p></div></div>
    ${(() => { const falta = li.filter((x) => x.includes('class="ic er"')).length;
      return falta ? `<p class="pronto-conv er">${tp(falta, 'Falta resolver {n} item (marcado com ✕ abaixo)', 'Faltam resolver {n} itens (marcados com ✕ abaixo)')}</p>`
        : `<p class="pronto-conv ok">${t('Tudo certo para converter')}</p>`; })()}
    <div class="numeros">
      <div class="numero"><b>${nreg}</b><span>${t('registros no vídeo')}</span></div>
      <div class="numero"><b>${mmss(R.total)}</b><span>${t('duração do vídeo')}</span></div>
      <div class="numero"><b>${esp.length}</b><span>${t('espécies')}</span></div>
      <div class="numero"><b>${temposCapitulos().length}</b><span>${t('capítulos')}</span></div>
      <div class="numero"><b>${shs.length}</b><span>Shorts</span></div></div>
    <div class="revisao">
      <div class="painel"><div class="tit"><h2>${t('Checklist')}</h2></div><ul class="checklist">${li.join('')}</ul></div>
      <div class="painel"><div class="tit"><h2>${t('Capa')}</h2></div>${S.capaUrl ? `<img src="${S.capaUrl}" style="width:100%;border-radius:8px" alt="">` : `<p class="mut">${t('abra a tela 4 para gerar')}</p>`}
        <p class="small mut quebra" style="margin:10px 0 0">${t('Saída: {p}', { p: esc(join(S.dir, 'Edição')) })}</p></div>
    </div>
    <div class="conv-botoes">
      <div class="conv-op"><button class="btn prim grande" id="btnGpu">${t('▶ Rápido')}</button>
        <span class="small" id="txtGpu">${t('Placa de vídeo')} · <b>${formatoTxt('gpu')}</b> · ${t('ótima qualidade')} · ${estimativa('gpu')}</span></div>
      <div class="conv-op" id="opGpu265" hidden><button class="btn grande" id="btnGpu265">${t('▶ Rápido e menor')}</button>
        <span class="small mut">${t('Placa de vídeo')} · <b>${formatoTxt('gpu265')}</b> · ${t('arquivo menor; nem todo player toca')} · ${estimativa('gpu')}</span></div>
      <div class="conv-op"><button class="btn grande" id="btnYt">${t('▶ Processador')}</button>
        <span class="small mut">${t('Sem placa de vídeo')} · <b>${formatoTxt('yt')}</b> · ${t('boa qualidade')} · ${estimativa('yt')}</span></div>
      <div class="conv-op"><button class="btn grande" id="btnEditar">${t('▶ Qualidade máxima')}</button>
        <span class="small mut">${t('Processador, mais lento')} · <b>${formatoTxt('max')}</b> · ${t('para arquivar ou reeditar')} · ${estimativa('max')}</span></div>
      <div class="conv-op"><button class="btn grande fantasma" id="btnPrevia">${t('👁 Prévia')}</button>
        <span class="small mut">${t('Baixa resolução')} · <b>${formatoTxt('pv')}</b> · ${t('para conferir antes')} · ${estimativa('pv')}</span></div>
    </div>
    <p class="mut small" style="margin:6px 0 0">${t('a conversão continua mesmo se você fechar a janela do programa')}</p>
    <label class="chk small" style="margin-top:8px"><input type="checkbox" id="bipesOn"> ${t('Tocar 3 bipes quando terminar')}</label>`;
  post('/api/bipes', {}).then((r) => { if (byId('bipesOn')) byId('bipesOn').checked = r.on; }).catch(() => {});
  byId('bipesOn').onchange = () => post('/api/bipes', { on: byId('bipesOn').checked }).catch((e) => toast(e.message, 'err'));
  byId('btnGpu').onclick = () => editar(false, 'gpu');
  byId('btnGpu265').onclick = () => editar(false, 'gpu265');
  byId('btnYt').onclick = () => editar(false, 'yt');
  byId('btnEditar').onclick = () => editar(false, 'max');
  byId('btnPrevia').onclick = () => editar(true);
  confereGpu();
}

async function confereGpu() {   // sem placa compatível: o botão rápido fica desligado e o "YouTube (processador)" vira o principal
  if (!GPU) { try { GPU = await get('/api/gpu'); } catch { GPU = { ok: false }; } }
  if (!byId('btnGpu')) return;
  if (byId('opGpu265')) byId('opGpu265').hidden = !(GPU.ok && GPU.hevc);
  if (GPU.ok) { byId('txtGpu').title = GPU.nome || GPU.marca || ''; return; }
  byId('btnGpu').disabled = true; byId('btnGpu').classList.remove('prim');
  byId('txtGpu').innerHTML = `<span class="err">${t('placa de vídeo compatível (NVIDIA, AMD, Intel ou Apple) não encontrada — use o processador')}</span>`;
  byId('btnYt').classList.add('prim');
}

async function editar(previa, modo = 'max') {   // modo: 'gpu' (placa de vídeo, H.264) · 'gpu265' (placa, H.265) · 'yt' (processador) · 'max' (processador, 2 passos)
  if (!S.textos.title.trim()) { toast(t('Falta o título (tela 4)'), 'err'); return; }
  for (const id of ['btnEditar', 'btnPrevia', 'btnGpu', 'btnGpu265', 'btnYt']) if (byId(id)) byId(id).disabled = true;
  try {
    const j = await post('/api/edit', { ...pedidoBase(), texts: textosParaServidor(), show_temp: S.showTemp, show_rec: S.showRec, show_moon: S.showMoon, show_eco: S.showEco, show_days: S.showDays, shorts: shortsParaServidor(), preview: !!previa, modo });
    if (j.aviso) toast(t('Aviso: {a}', { a: j.aviso }), 'info', 7000);
    mostraConversao(); acompanha();
  } catch (e) { toast(e.message, 'err', 7000); for (const id of ['btnEditar', 'btnPrevia', 'btnGpu', 'btnGpu265', 'btnYt']) if (byId(id)) byId(id).disabled = false; confereGpu(); }
}

export function mostraConversao() { byId('revisao').hidden = true; byId('conversao').hidden = false; emit('conversao', true); }
export function mostraRevisao() { byId('revisao').hidden = false; byId('conversao').hidden = true; emit('conversao', false); }

export async function acompanha() {
  clearTimeout(TIMER);
  try { JOB = await get('/api/job'); } catch (e) { byId('conversao').innerHTML = `<div class="painel err">${esc(e.message)}</div>`; return; }
  desenhaConversao();
  if (JOB.status === 'rodando') TIMER = setTimeout(acompanha, 1500);
  else { emit('conversao', false); if (JOB.status === 'pronto') { TEMPOS = null; TEMPOS_PEDIDO = false; } }
}

function fasesDe(j) {   // sem Shorts a fase some; com Shorts mostra qual está sendo feito
  const sh = j.stage === 'sh' ? t('Shorts — {x}', { x: esc(String(j.phase || '').replace('Short ', '')) }) : t('Shorts ({n})', { n: j.nsh });
  return fasesDe0(j).map(([id, nome]) => [id, id === 'sh' ? sh : nome]);
}
function fasesDe0(j) {
  if (j.gpu || j.yt) return [['prep', t('Texto do YouTube, capa e sonoridade')], ['ov', t('Sobreposições: intro, etiquetas, avisos, contador REC')],
    j.yt ? ['yt', t('Conversão no processador')] : ['gpu', t('Conversão na placa de vídeo')], ...(j.nsh ? [['sh', '']] : []), ['fim', t('Pronto')]];
  if (j.previa) return [['prep', t('Sonoridade')], ['ov', t('Sobreposições: intro, etiquetas, avisos, contador REC')], ['pv', t('Prévia em baixa resolução')], ['fim', t('Pronto')]];
  return FASES().filter(([id]) => id !== 'sh' || j.nsh);
}

function restante() {
  const j = JOB; if (!j.total || !j.speed || !['p1', 'p2', 'gpu', 'yt'].includes(j.stage)) return '';
  const s = ((j.total - j.t) + (j.stage === 'p1' ? j.total : 0)) / j.speed;
  return s > 0 ? t('faltam ~{t}', { t: mmss(s) }) : '';
}

// tempo de cada passo (03/12/2026): o servidor guarda início e fim de cada passo (j.passos) e manda a hora dele (j.agora)
const durTxt = (x) => { x = Math.max(0, Math.round(x || 0)); const h = Math.floor(x / 3600);
  return h ? `${h}:${String(Math.floor(x % 3600 / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` : mmss(x); };
const horaTxt = (ts) => new Date(ts * 1000).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
const COM_PCT = ['p1', 'p2', 'sh', 'pv', 'gpu', 'yt'];

function tempoPasso(j, id, n, k, cl) {
  const p = (j.passos || []).find((x) => x.id === id), agora = j.t_fim || j.agora || Date.now() / 1000;
  if (id === 'fim') return j.status === 'pronto' && j.t0 ? `<span class="small tempo">${t('total {x}', { x: durTxt(agora - j.t0) })}</span>` : '<span></span>';
  if (n === k && j.status === 'rodando') {   // passo atual: barra própria + tempo correndo
    const ini = p ? p.ini : (j.t0 || agora), det = j.frac != null && COM_PCT.includes(id);
    const pct = det ? Math.round(Math.min(1, j.frac) * 100) : 0, falta = det && id !== 'sh' ? restante() : '';
    return `<span class="passo-prog"><span class="mini-barra${det ? '' : ' indet'}"><i style="${det ? `width:${pct}%` : `animation-delay:-${((Date.now() / 1000) % 1.4).toFixed(2)}s`}"></i></span>`
      + `<span class="small tempo">${det ? `${pct}% · ` : ''}${durTxt(agora - ini)}${falta ? ` · ${falta}` : ''}</span></span>`;
  }
  if (p && (cl === 'feita' || n === k)) return `<span class="small tempo">${p.aprox ? '~' : ''}${durTxt((p.fim || agora) - p.ini)}</span>`;
  return '<span></span>';
}

// quanto falta para terminar TUDO (s): o passo atual pelo ritmo de agora (ou pelo histórico) + os próximos pelo histórico
function faltaTudo(j) {
  const dur = j.total || j.dur; if (!j.fmt || !dur) return null;
  if (!TEMPOS) { carregaTempos(); return null; }
  const modo = j.previa ? 'pv' : j.gpu ? 'gpu' : j.yt ? 'yt' : 'max';
  const P = prevePassos(modo, j.fmt[0], j.fmt[1], j.fmt[2], dur, j.sh_total || 0);
  const prev = { prep: P.prep, ov: P.ov, p1: P.enc / 2, p2: P.enc / 2, gpu: P.enc, yt: P.enc, pv: P.enc, sh: P.sh };
  const ids = fasesDe0(j).map(([id]) => id).filter((id) => id !== 'fim');
  const k = ids.indexOf(j.stage); if (k < 0) return null;
  const p = (j.passos || []).find((x) => x.id === j.stage), dec = p ? (j.agora - p.ini) : 0;
  let r = j.frac > 0.02 && dec > 15 && COM_PCT.includes(j.stage) ? dec * (1 - j.frac) / j.frac : Math.max(prev[j.stage] - dec, 10);
  for (const id of ids.slice(k + 1)) r += prev[id] || 0;
  return r;
}

const minTxt = (x) => x < 3600 ? `${Math.max(1, Math.round(x / 60))} min` : `${Math.floor(x / 3600)} h ${String(Math.round(x % 3600 / 60)).padStart(2, '0')} min`;

function rodape(j) {   // "Começou às 14:03 · Terminou às 14:31 · Total 28:12"
  if (!j.t0) return '';
  const ini = t('Começou às {h}', { h: horaTxt(j.t0) }), agora = j.t_fim || j.agora || Date.now() / 1000;
  if (j.status === 'rodando') {
    const f = faltaTudo(j);
    return `${ini} · ${t('{x} até agora', { x: durTxt(agora - j.t0) })}` + (f != null ? ` · <b>${t('termina por volta de {h} (faltam ~{x})', { h: horaTxt(agora + f), x: minTxt(f) })}</b>` : '');
  }
  const fim = j.status === 'pronto' ? t('Terminou às {h}', { h: horaTxt(agora) }) : j.status === 'cancelado' ? t('Cancelada às {h}', { h: horaTxt(agora) }) : t('Parou às {h}', { h: horaTxt(agora) });
  return `${ini} · ${fim} · <b>${t('Total {x}', { x: durTxt(agora - j.t0) })}</b>`;
}

async function desenhaConversao() {
  const j = JOB, fs0 = fasesDe(j), k = fs0.findIndex(([id]) => id === j.stage);
  const erro = j.status === 'erro';
  const fases = fs0.map(([id, nome], n) => {
    const cl = j.status === 'pronto' || n < k ? 'feita' : n === k ? (erro ? 'erro' : 'atual') : '';
    const extra = tempoPasso(j, id, n, k, cl);
    return `<li class="${cl}"><span class="ic">${cl === 'feita' ? '✓' : cl === 'erro' ? '✕' : ''}</span><span>${nome}</span>${extra}</li>`;
  }).join('');
  const aberto = !!document.querySelector('#conversao details[open]');
  const canc = j.status === 'cancelado';
  const titulo = canc ? (j.previa ? t('Prévia cancelada') : t('Conversão cancelada'))
    : j.previa ? (j.status === 'pronto' ? t('Prévia pronta') : erro ? t('A prévia parou') : t('Fazendo a prévia…'))
    : j.status === 'pronto' ? t('Edição pronta') : erro ? t('A edição parou') : t('Editando…');
  let html = `<div class="cab"><div><h1>${titulo}</h1><p class="sub quebra">${esc(j.dir || '')}</p></div>
      ${j.status !== 'rodando' ? `<button class="btn" id="btnNova">${t('← Voltar à revisão')}</button>`
        : `<button class="btn perigo" id="btnCancelar">${t('✕ Cancelar conversão')}</button>`}</div>
    <div class="painel"><ul class="fases">${fases}</ul><div class="barra"><i style="width:${j.pct}%"></i></div>
      ${j.t0 ? `<div class="rodape-conv"><p class="small mut">${rodape(j)}</p>${j.relatorio && j.status !== 'rodando' ? `<button class="btn" id="btnRelatorio">${t('📄 Relatório da conversão')}</button>` : ''}</div>` : ''}
      ${j.aviso ? `<p class="small" style="color:var(--warn)">${t('Aviso: {a}', { a: esc(j.aviso) })}</p>` : ''}
      ${erro ? `<div class="erro-claro"><b>${t('O que aconteceu:')}</b> ${esc(j.erro_claro || j.phase)}</div>` : ''}
      ${canc ? `<p class="mut">${esc(j.phase)}</p>` : ''}
      <details ${erro || aberto ? 'open' : ''}><summary>${t('registro técnico (log)')}</summary><pre class="log" id="log"></pre></details></div>
    <div id="resultado"></div>`;
  byId('conversao').innerHTML = html;
  byId('log').textContent = j.log.join('\n'); byId('log').scrollTop = 1e9;
  if (byId('btnNova')) byId('btnNova').onclick = mostraRevisao;
  if (byId('btnRelatorio')) byId('btnRelatorio').onclick = async () => { try { await get('/api/open', { p: j.relatorio }); } catch (e) { toast(e.message, 'err'); } };
  if (byId('btnCancelar')) byId('btnCancelar').onclick = async () => {
    if (!confirm(t('Cancelar a conversão? O que já foi feito pela metade será apagado (os vídeos originais não são tocados).'))) return;
    byId('btnCancelar').disabled = true;
    try { const r = await post('/api/cancelar', {}); toast(t('Conversão cancelada') + (r.apagados.length ? ` · ${t('{n} arquivo(s) pela metade apagado(s)', { n: r.apagados.length })}` : ''), 'ok'); }
    catch (e) { toast(e.message, 'err'); }
  };
  if (j.status === 'pronto') (j.previa ? resultadoPrevia(j.out) : resultado(j.out || join(j.dir, 'Edição')));
}

function resultadoPrevia(arq) {   // prévia: só assistir; se estiver bom, editar de verdade
  byId('resultado').innerHTML = `<div class="painel"><video controls autoplay src="${videoUrl(arq)}&v=${Date.now()}" style="width:100%;max-height:62vh;background:#000;border-radius:8px"></video>
    <p class="small mut" style="margin:8px 0 0">${t('Prévia em baixa resolução (960 px), sem Shorts — só para conferir. Nada foi gravado na pasta Edição.')}</p>
    <div class="linha" style="margin-top:12px"><button class="btn" id="btnPvVolta">${t('← Ajustar (voltar à revisão)')}</button>
      <button class="btn prim grande" id="btnPvEdita">${!GPU || GPU.ok ? t('▶ Está bom — converter (rápido)') : t('▶ Está bom — converter (processador)')}</button></div></div>`;
  byId('btnPvVolta').onclick = mostraRevisao;
  byId('btnPvEdita').onclick = () => { mostraRevisao(); editar(false, !GPU || GPU.ok ? 'gpu' : 'yt'); };
}

async function resultado(pasta) {
  let fs = [];
  try { fs = (await get('/api/outfiles', { dir: pasta })).files; } catch {}
  const mp4 = fs.filter((f) => f.name.toLowerCase().endsWith('.mp4')).sort((a, b) => b.mtime - a.mtime)[0];   // o desta edição = o mais novo
  const base = mp4 ? mp4.name.replace(/\.mp4$/i, '') : '';
  const capa = fs.find((f) => f.name.endsWith(' - capa.jpg') && mp4 && f.name.startsWith(mp4.name.replace(/\.mp4$/i, '')));
  byId('resultado').innerHTML = `<div class="resultado">
      <div class="painel">${mp4 ? `<video controls id="vidFinal" src="${videoUrl(mp4.path)}"></video><p class="small mut" id="vidAviso" hidden>${t('Este navegador não toca este vídeo aqui (H.265), mas o arquivo está certo: abra a pasta Edição e use o player do computador.')}</p><p class="small mut" style="margin:8px 0 0">${esc(mp4.name)} · ${tamanho(mp4.size)}</p>` : `<p class="mut">${t('vídeo não encontrado')}</p>`}</div>
      <div class="painel">${capa ? `<img src="${imgUrl(capa.path)}" alt="">` : ''}
        <div class="linha" style="margin:12px 0"><button class="btn prim" id="btnAbrePasta">${t('Abrir pasta Edição')}</button>${JOB.nsh ? `<button class="btn" id="btnAbreShorts">${t('Abrir pasta dos Shorts ({n})', { n: JOB.nsh })}</button>` : ''}</div>${base ? `<p class="small mut quebra" style="margin:0 0 6px">${esc(base)}</p>` : ''}
        <ul class="arquivos">${fs.filter((f) => !mp4 || f.mtime >= mp4.mtime - 3600).sort((a, b) => a.name.localeCompare(b.name)).map((f) => `<li><span title="${esc(f.name)}">${esc(base && f.name.startsWith(base) ? '…' + f.name.slice(base.length) : f.name)}</span><span class="faint">${tamanho(f.size)}</span></li>`).join('')}</ul></div></div>`;
  if (byId('vidFinal')) byId('vidFinal').onerror = () => { byId('vidAviso').hidden = false; };
  byId('btnAbrePasta').onclick = async () => { try { await get('/api/open', { p: pasta }); } catch (e) { toast(e.message, 'err'); } };
  if (byId('btnAbreShorts')) byId('btnAbreShorts').onclick = async () => { try { await get('/api/open', { p: join(pasta, 'Shorts') }); } catch (e) { toast(e.message, 'err'); } };
}

export function inicia() {}
