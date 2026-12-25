// Editor Trail Cam — página (ES Modules, sem etapa de compilação). Etapas, rodapé de ações e início.
import { byId, $$, toast, esc } from './util.js';
import { t, tp, locale, idioma, IDIOMAS, carregaIdioma, traduzPagina, trocaIdioma } from './i18n.js';
import { S, on, pendencias, nTrechos, pendenciasShorts, shortsValidos, fotoEstado } from './estado.js';
import { get, post } from './api.js';
import { iniciaPlayer } from './player.js';
import * as pasta from './telas/pasta.js';
import * as camera from './telas/camera.js';
import * as registros from './telas/registros.js';
import * as textos from './telas/textos.js';
import * as shorts from './telas/shorts.js';
import * as editar from './telas/editar.js';
import * as visual from './telas/visual.js';

// nomes das etapas: traduzidos ao desenhar (t() só funciona depois que o idioma carregou)
const ETAPAS = () => [t('Pasta'), t('Câmera'), t('Registros'), t('Textos e capa'), t('Shorts'), t('Revisar e editar')];
const FIM = 6;
let CONVERTENDO = false;

// ---- andamento salvo na pasta dos vídeos (01/12/2026): grava sozinho 1 s depois de cada mudança
let T_SALVA = null;
function salvaAndamento(ja = false) {
  if (!S.pasta || !S.dir) return;
  clearTimeout(T_SALVA);
  const grava = () => post('/api/estado', { dir: S.dir, estado: fotoEstado() })
    .then(() => { byId('salvoEm').textContent = t('salvo {h}', { h: new Date().toLocaleTimeString(locale(), { timeStyle: 'short' }) }); })
    .catch(() => { byId('salvoEm').textContent = t('não salvou — o programa está aberto?'); });
  if (ja) grava(); else T_SALVA = setTimeout(grava, 1000);
}

// o que falta para sair de cada etapa ('' = pode avançar)
function bloqueio(n) {
  if (n === 1) return !S.pasta ? t('Abra uma pasta') : !S.pasta.records.length ? t('A pasta não tem vídeos')
    : !S.pasta.formats_ok.includes(S.pasta.principal) ? t('Formato sem modelo de edição — use “Criar perfil automático”') : '';
  if (n === 2) return S.cam ? '' : t('Escolha a câmera');
  if (n === 3) { const p = pendencias(); return p.length ? p[0].msg + (p.length > 1 ? ` (+${p.length - 1})` : '') : ''; }
  if (n === 4) return S.textos && S.textos.title.trim() ? '' : t('Falta o título');
  if (n === 5) return pendenciasShorts();
  return '';
}
const alcancavel = (n) => { for (let k = 1; k < n; k++) if (bloqueio(k)) return false; return true; };

function desenhaEtapas() {
  byId('etapas').innerHTML = ETAPAS().map((nome, k) => {
    const n = k + 1, atual = n === S.etapa, pode = !CONVERTENDO && alcancavel(n);
    const feita = n < S.etapa && !bloqueio(n), aviso = n === 3 && S.pasta && pendencias().length && S.etapa >= 3;
    return `<button class="etapa ${atual ? 'atual' : ''} ${feita ? 'feita' : ''} ${aviso && !atual ? 'aviso' : ''}" data-n="${n}" title="${nome}" aria-label="${n} · ${nome}" ${atual ? 'aria-current="step"' : ''} ${pode || atual ? '' : 'disabled'}>
      <span class="num">${feita ? '✓' : n}</span><span class="nome">${nome}</span></button>`;
  }).join('');
  $$('.etapa').forEach((b) => (b.onclick = () => vai(+b.dataset.n)));
  cabeEtapas();
}
// as 6 etapas aparecem sempre, em qualquer largura e idioma (23/12/2026): sem espaço, a barra primeiro aperta ("justa")
// e depois mostra o nome só da etapa atual ("curta"; nas outras fica o número, com o nome ao passar o mouse); em janela muito estreita some o nome do programa ("minima")
function cabeEtapas() {
  const topo = document.querySelector('.topo'), e = byId('etapas');
  topo.classList.remove('justa', 'curta', 'minima');
  for (const c of ['justa', 'curta', 'minima']) if (e.scrollWidth > e.clientWidth) topo.classList.add(c);
}

function desenhaRodape() {
  const n = S.etapa, b = bloqueio(n);
  byId('btnVoltar').style.visibility = n > 1 && !CONVERTENDO ? 'visible' : 'hidden';
  const prox = byId('btnProx');
  prox.hidden = n === FIM;
  prox.disabled = !!b;
  prox.textContent = n === FIM - 1 ? t('Revisar →') : t('Próximo →');
  const st = byId('status');
  if (CONVERTENDO) st.innerHTML = '<span class="spinner"></span> ' + t('Convertendo — pode deixar rodando');
  else if (b) st.innerHTML = `<span style="color:var(--warn)">${b}</span>`;
  else if (n === 3) {
    const u = S.recs.filter((r) => r.sp && !r.sp.startsWith('x:')).length, k = nTrechos();
    st.innerHTML = (k > u ? t('<b>{k}</b> registros no vídeo (de {u} vídeos) · tudo escolhido', { k, u })
      : t('<b>{k}</b> registros no vídeo · tudo escolhido', { k }));
  }
  else if (n === 1 && S.pasta) st.innerHTML = t('<b>{n}</b> registros encontrados', { n: S.pasta.records.length });
  else if (n === 2) st.innerHTML = t('Câmera <b>{nome}</b>', { nome: esc(S.pasta.cameras[S.cam]) });
  else if (n === 5) { const q = shortsValidos().length; st.innerHTML = S.shorts.on ? `<b>${q}</b> Short${q > 1 ? 's' : ''}` : t('Sem Shorts'); }
  else st.textContent = '';
}

export async function vai(n) {
  if (visual.estaAberta()) visual.fecha();   // tela "Etiquetas e cores" aberta: fecha sem guardar
  if (n > S.etapa && !alcancavel(n)) { toast(bloqueio(S.etapa) || t('Complete a etapa atual'), 'err'); return; }
  if (n >= 4 && (S.sujoRegs || !S.rascunho)) {
    byId('btnProx').disabled = true;
    byId('status').innerHTML = '<span class="spinner"></span> ' + t('Montando o rascunho dos textos…');
    const erro = await textos.prepara();
    if (erro !== true) {   // mostra o erro no rodapé (fica até a próxima mudança) em vez de ficar "montando…"
      desenhaRodape();
      byId('status').innerHTML = `<span class="err">${t('Não deu para montar o rascunho: {erro}', { erro: esc(erro) })}</span>`;
      return;
    }
  }
  S.etapa = n;
  salvaAndamento();
  $$('.tela').forEach((t) => t.classList.toggle('on', +t.dataset.tela === n));
  if (n === 1) pasta.desenha();
  if (n === 2) camera.desenha();
  if (n === 3) registros.desenha();
  if (n === 4) textos.desenha();
  if (n === 5) shorts.desenha();
  if (n === FIM && !CONVERTENDO) { editar.mostraRevisao(); editar.desenhaRevisao(); }
  window.scrollTo({ top: 0 });
  if (n === 3) registros.voltaOndeParou();
  desenhaEtapas(); desenhaRodape();
}

function seletorIdioma() {   // seletor no topo (03/12/2026): troca e recarrega; a pasta aberta reabre sozinha
  const s = byId('idioma');
  s.innerHTML = Object.entries(IDIOMAS).map(([k, nome]) => `<option value="${k}" ${k === idioma() ? 'selected' : ''}>${nome}</option>`).join('');
  s.onchange = () => {
    if (CONVERTENDO) { /* a conversão continua sozinha no servidor; a página volta para ela */ }
    if (S.pasta && S.dir) salvaAndamento(true);
    setTimeout(() => trocaIdioma(s.value, S.pasta ? S.dir : ''), 300);
  };
}

// tema claro (padrão) ou escuro (23/12/2026): só a aparência do programa, nada muda nos vídeos; a escolha fica no navegador (static/tema.js)
function botaoTema() {
  const b = byId('btnTema'), dica = () => {   // o ícone mostra o tema para onde o clique leva: lua = escuro, sol = claro
    const x = document.documentElement.dataset.tema === 'escuro' ? t('Mudar para o tema claro') : t('Mudar para o tema escuro');
    b.title = x; b.setAttribute('aria-label', x);
  };
  b.onclick = () => { window.trocaTema(); dica(); };
  dica();
}

let PID_ATUAL = 0;
async function vigiaVersao() {   // o programa foi atualizado depois que abriu: avisa e oferece reiniciar (11/12/2026)
  try {
    const v = await get('/api/versao'); PID_ATUAL = PID_ATUAL || v.pid;
    const av = byId('avisoNovo');
    if (v.novo && av.hidden) {
      av.hidden = false;
      av.innerHTML = `<span>${t('O programa foi atualizado. Reinicie para usar as novidades.')}${v.rodando ? ' ' + t('A conversão em andamento continua.') : ''}</span><button class="btn peq prim" id="btnReinicia">${t('Reiniciar agora')}</button>`;
      byId('btnReinicia').onclick = reiniciaPrograma;
    }
  } catch { /* servidor fechado ou reiniciando: tenta de novo daqui a pouco */ }
  setTimeout(vigiaVersao, 30000);
}
// saiu versão nova (15/12/2026): barra no topo com o que mudou; "Depois" esconde até sair outra
async function vigiaNovidade() {
  let v;
  try { v = await get('/api/novidade'); } catch { v = null; }
  const av = byId('avisoVersao');
  let dispensada = ''; try { dispensada = localStorage.getItem('versao_dispensada') || ''; } catch { /* sem storage */ }
  if (v && v.nova && v.nova !== dispensada) {
    const nov = v.novidades || {}, txt = nov[idioma()] || nov.en || nov.pt || '';
    av.hidden = false;
    av.innerHTML = `<span>${t('Nova versão {v} disponível', { v: esc(v.nova) })}</span>
      ${txt ? `<button class="btn peq" id="btnNovidades">${t('O que mudou')}</button>` : ''}
      <button class="btn peq prim" id="btnAtualiza"${v.rodando ? ` disabled title="${esc(t('Há uma conversão em andamento. Atualize quando ela terminar.'))}"` : ''}>${t('Atualizar agora')}</button>
      <button class="btn peq" id="btnDepois">${t('Depois')}</button>
      ${txt ? `<div class="novidades" id="txtNovidades" hidden>${esc(txt)}</div>` : ''}`;
    if (txt) byId('btnNovidades').onclick = () => { byId('txtNovidades').hidden = !byId('txtNovidades').hidden; };
    byId('btnDepois').onclick = () => { av.hidden = true; try { localStorage.setItem('versao_dispensada', v.nova); } catch { /* sem storage */ } };
    byId('btnAtualiza').onclick = async () => {
      try { await post('/api/atualizar', {}); toast(t('Abriu uma janela com o atualizador. Siga o que aparece nela; depois o programa pede para reiniciar.'), 'info', 9000); }
      catch (e) { toast(e.message, 'err', 7000); }
    };
  } else av.hidden = true;
  setTimeout(vigiaNovidade, 3 * 3600 * 1000);
}
async function reiniciaPrograma() {
  const av = byId('avisoNovo'); av.innerHTML = `<span class="spinner"></span> ${t('Reiniciando…')}`;
  try { salvaAndamento(true); await post('/api/reiniciar', {}); } catch (e) { av.textContent = e.message; return; }
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 700));
    try { const v = await get('/api/versao'); if (v.pid && v.pid !== PID_ATUAL) { location.reload(); return; } } catch { /* ainda fechando/abrindo */ }
  }
  av.textContent = t('Não deu para reiniciar. Feche o programa e abra de novo.');
}

// vídeo que ficou pela metade porque o computador desligou no meio (17/12/2026): só avisa, não apaga
async function avisaIncompletos() {
  let v; try { v = (await get('/api/incompletos')).videos; } catch { return; }
  if (!v || !v.length) return;
  const av = byId('avisoCorte'); av.hidden = false;
  av.innerHTML = `<span>${t('A conversão foi interrompida e o vídeo ficou pela metade. Converta de novo.')}</span>
    <button class="btn peq prim" id="btnCorte">${t('Entendi')}</button>
    <div class="novidades" data-sem-traducao>${v.map(esc).join('<br>')}</div>`;
  byId('btnCorte').onclick = async () => { av.hidden = true; try { await post('/api/incompletos/entendi', {}); } catch { /* avisa de novo na próxima vez */ } };
}

async function inicia() {
  await carregaIdioma();
  traduzPagina();
  seletorIdioma();
  botaoTema();
  iniciaPlayer();
  pasta.inicia(); camera.inicia(); registros.inicia(); textos.inicia(); shorts.inicia(); editar.inicia();
  visual.inicia(() => CONVERTENDO);
  new ResizeObserver(cabeEtapas).observe(document.querySelector('.topo .in'));   // a janela mudou de tamanho: a barra se ajusta
  byId('btnVoltar').onclick = () => vai(S.etapa - 1);
  byId('btnProx').onclick = () => vai(S.etapa + 1);
  on('pasta', () => { desenhaEtapas(); desenhaRodape(); byId('salvoEm').textContent = ''; });
  on('retoma', (n) => { let k = 1; while (k < n && !bloqueio(k)) k++; vai(k); });   // volta à etapa onde parou (ou à 1ª pendente)
  for (const ev of ['mudou', 'rec', 'capaQuadro', 'fim', 'short']) on(ev, () => salvaAndamento());
  window.addEventListener('beforeunload', () => {   // fechou a janela: grava na hora
    if (S.pasta && S.dir) navigator.sendBeacon('/api/estado', new Blob([JSON.stringify({ dir: S.dir, estado: fotoEstado() })], { type: 'text/plain' }));
  });
  setInterval(() => salvaAndamento(true), 60000);   // e a cada minuto, por garantia
  vigiaVersao();
  avisaIncompletos();
  setTimeout(vigiaNovidade, 4000);   // sem atrasar a abertura
  on('mudou', () => { desenhaEtapas(); desenhaRodape(); });
  on('rec', () => { desenhaEtapas(); desenhaRodape(); });
  on('conversao', (sim) => { CONVERTENDO = sim && editar && true; desenhaEtapas(); desenhaRodape(); });
  vai(1);
  // conversão em andamento (inclusive retomada depois de reabrir o programa): vai direto para ela
  get('/api/job').then((j) => {
    if (j.status === 'rodando') {
      S.etapa = FIM; $$('.tela').forEach((t) => t.classList.toggle('on', +t.dataset.tela === FIM));
      editar.mostraConversao(); editar.acompanha();
    } else {   // trocou de idioma com uma pasta aberta: reabre (o andamento salvo leva de volta à etapa)
      let d = ''; try { d = sessionStorage.getItem('reabrir') || ''; sessionStorage.removeItem('reabrir'); } catch { /* */ }
      if (d) { byId('dir').value = d; pasta.abrir(); }
    }
  }).catch(() => {});
}
inicia();
