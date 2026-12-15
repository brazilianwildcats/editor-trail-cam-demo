// Tela 1 · Pasta dos vídeos
import { byId, esc, fdt, toast, nomeArq } from '../util.js';
import { S, carregaPasta, emit, caminho, aplicaEstado } from '../estado.js';
import { get, post, thumbUrl } from '../api.js';
import { abrePlayer } from '../player.js';
import { t, tp, locale, idioma } from '../i18n.js';

// --- várias pastas numa edição (03/12/2026): a mais recente é a principal (a edição fica nela);
// o servidor põe as pastas em ordem de data e junta os vídeos de todas em ordem cronológica
async function juntar() {
  if (!S.pasta) { toast(t('Abra antes a primeira pasta'), 'err'); return; }
  byId('btnJuntar').disabled = true;
  try {
    const j = await get('/api/pick'); if (!j.path) return;
    if (S.pasta.grupo.some((g) => g.dir.toLowerCase() === j.path.toLowerCase())) { toast(t('Esta pasta já está na edição'), 'err'); return; }
    await mudaGrupo([...S.pasta.grupo.map((g) => g.dir), j.path], t('Pasta juntada'));
  } catch (e) { toast(e.message, 'err'); }
  finally { byId('btnJuntar').disabled = false; }
}

async function mudaGrupo(pastas, msg) {
  byId('pastaInfo').innerHTML = '<div class="painel"><span class="spinner"></span> ' + t('Lendo as pastas e pondo em ordem de data…') + '</div>';
  try {
    const j = await post('/api/grupo', { pastas, atual: S.dir });
    byId('dir').value = j.dir;
    await abrir();
    toast(`${msg} — ${pastas.length > 1 ? t('edição salva na pasta mais recente: {p}', { p: j.dir.split(/[\\/]/).pop() }) : t('edição de uma pasta só')}`, 'ok', 6000);
  } catch (e) { toast(e.message, 'err'); await abrir(); }
}

const dia = (s) => (s ? fdt(s).slice(0, 10) : '');
function usos(u) {   // "já usada em 03/12/2026 — título"
  if (!u || !u.length) return '';
  const x = u.at(-1);
  return `<span class="selo err" title="${esc(u.map((y) => `${dia(y.data.replace('T', ' '))} · ${y.titulo || t('(sem título)')} · ${y.video || ''}`).join('\n'))}">${u.length > 1 ? t('⚠ já usada {n}× em {d}', { n: u.length, d: esc(dia(x.data.replace('T', ' '))) }) : t('⚠ já usada em {d}', { d: esc(dia(x.data.replace('T', ' '))) })}${x.titulo ? ` — “${esc(x.titulo)}”` : ''}</span>`;
}

function painelGrupo(P) {
  const G = P.grupo || [];
  let h = '';
  if (P.parte_de) h += `<div class="painel" style="border-color:var(--amber)"><b>${t('Esta pasta faz parte de uma edição com várias pastas.')}</b>
    <span class="small mut">${t('A edição está salva na pasta mais recente: {p}', { p: esc(P.parte_de) })}</span>
    <div class="linha" style="margin-top:8px"><button class="btn prim peq" id="btnAbreGrupo">${t('Abrir a edição com várias pastas')}</button>
    <span class="small mut">${t('ou siga aqui para editar só esta pasta')}</span></div></div>`;
  if (G.length > 1 || (P.grupo_faltando || []).length) h += `<div class="painel"><div class="tit"><h2>${t('Pastas desta edição ({n})', { n: G.length })}</h2>
      <p>${t('em ordem de data — os registros de todas entram em ordem cronológica; a edição fica salva na mais recente')}</p></div>
    <ul class="checklist">${G.map((g, k) => `<li><span class="ic ok">${k + 1}</span><span><b>${esc(g.nome)}</b>
      <span class="mut small">· ${tp(g.n, '{n} registro', '{n} registros')} · ${esc(dia(g.de))} → ${esc(dia(g.ate))}${g.cam ? ` · ${t('câmera {n}', { n: g.cam })}` : ''}</span>
      ${g.principal ? `<span class="selo amb">${t('principal')}</span>` : ''} ${usos(g.usada)}
      <button class="btn peq fantasma" data-tira="${k}" title="${t('tirar esta pasta da edição (nada é apagado)')}">${t('✕ Tirar')}</button></span></li>`).join('')}</ul>
    ${(P.grupo_faltando || []).map((p) => `<div class="small err">${t('Pasta não encontrada (ficou de fora): {p}', { p: esc(p) })}</div>`).join('')}
    ${(P.grupo_avisos || []).map((a) => `<div class="small" style="color:var(--amber);margin-top:6px">⚠ ${esc(a)}</div>`).join('')}</div>`;
  else if (G.length === 1 && G[0].usada && G[0].usada.length) h += `<div class="painel" style="border-color:var(--err)">
    <b>${t('Esta pasta já foi usada em vídeo')}</b> ${usos(G[0].usada)}
    <div class="small mut" style="margin-top:6px">${G[0].usada.map((u) => `${esc(dia(u.data.replace('T', ' ')))} · ${esc(u.titulo || t('(sem título)'))}${u.pastas > 1 ? ` (${tp(u.pastas - 1, 'junto com outra {n} pasta', 'junto com outras {n} pastas')})` : ''} · ${tp(u.registros.length, '{n} registro', '{n} registros')}`).join('<br>')}</div></div>`;
  return h;
}

async function procurar() {
  byId('btnProcurar').disabled = true;
  try { const j = await get('/api/pick'); if (j.path) { byId('dir').value = j.path; await abrir(); } }
  catch (e) { toast(e.message, 'err'); }
  finally { byId('btnProcurar').disabled = false; }
}

export async function abrir() {
  const d = byId('dir').value.trim(); if (!d) { byId('dir').focus(); return; }
  byId('pastaInfo').innerHTML = '<div class="painel"><span class="spinner"></span> ' + t('Lendo a pasta e as datas de gravação…') + '</div>';
  try {
    const j = await get('/api/scan', { dir: d });
    carregaPasta(j, d);
    diagnostico(d);   // espaço no disco dos vídeos
    const volta = j.estado && aplicaEstado(j.estado);   // andamento salvo na pasta: continua de onde parou
    S.retomado = volta ? j.estado.salvo : '';
    desenha();
    emit('pasta');
    if (volta) {
      const quando = j.estado.salvo && !isNaN(new Date(j.estado.salvo)) ? ` (${t('salvo em {d}', { d: new Date(j.estado.salvo).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' }) })})` : '';
      toast(t('Continuando de onde você parou') + quando, 'ok', 6000);
      emit('retoma', Math.max(1, Math.min(5, +j.estado.etapa || 1)));
    }
  } catch (e) { byId('pastaInfo').innerHTML = `<div class="painel err">${esc(e.message)}</div>`; }
}

export function desenha() {
  const P = S.pasta; if (!P) { byId('pastaInfo').innerHTML = `<div class="vazio">${t('Nenhuma pasta aberta ainda.')}</div>`; return; }
  const fm = [...new Set(P.records.map((r) => `${r.w}×${r.h} · ${r.fps} fps`))];
  const dias = P.records.length ? Math.round((new Date(P.records.at(-1).dt.replace(' ', 'T')) - new Date(P.records[0].dt.replace(' ', 'T'))) / 864e5) + 1 : 0;
  const noites = P.records.filter((r) => r.night).length;
  const cont = {}; P.records.forEach((r) => { const f = `${r.w}x${r.h}@${r.fps}`; cont[f] = (cont[f] || 0) + 1; });
  const outros = Object.entries(cont).filter(([f]) => f !== P.principal);
  const varias = (P.grupo || []).length > 1;
  byId('pastaInfo').innerHTML = painelGrupo(P) + `
    <div class="resumo-pasta">
      ${varias ? `<span class="selo amb">${t('{n} pastas', { n: P.grupo.length })}</span>` : ''}
      <span class="selo amb">${tp(P.records.length, '{n} registro', '{n} registros')}</span>
      ${P.records.length ? `<span class="selo">${fdt(P.records[0].dt).slice(0, 10)} → ${fdt(P.records.at(-1).dt).slice(0, 10)} · ${tp(dias, '{n} dia', '{n} dias')}</span>` : ''}
      ${fm.map((f) => `<span class="selo">${esc(f)}</span>`).join('')}
      ${noites ? `<span class="selo noite">${t('{n} à noite', { n: noites })}</span>` : ''}
      <span class="selo">${t('{n} ignorados (fotos, .json…)', { n: P.ignored })}</span>
      ${P.formats_ok.includes(P.principal) ? '' : `<span class="selo err">${t('formato sem modelo de edição')}</span>`}
      ${S.retomado ? `<span class="selo ok">${t('andamento salvo')} · ${esc(new Date(S.retomado).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' }))}</span>
        <button class="btn peq fantasma" id="btnZero">${t('Descartar e começar do zero')}</button>`
        : P.saved ? `<span class="selo ok">${t('escolhas salvas da última edição')}</span>` : ''}
    </div>
    ${(P.defeitos || []).length ? `<div class="painel" style="border-color:var(--err)"><b>${tp(P.defeitos.length, '{n} vídeo ficou de fora por defeito', '{n} vídeos ficaram de fora por defeito')}</b>
      <ul class="checklist">${P.defeitos.map((x) => `<li><span class="ic er">✕</span><span><b>${esc(x.nome || x.file)}</b> — ${esc(x.motivo)}</span></li>`).join('')}</ul></div>` : ''}
    ${P.records.some((r) => r.audio === false) ? `<div class="painel" style="border-color:var(--amber)"><b>${t('{n} vídeo(s) sem áudio', { n: P.records.filter((r) => r.audio === false).length })}</b>
      <span class="small mut">${t('entram no vídeo com silêncio no lugar do som:')} ${esc(P.records.filter((r) => r.audio === false).map((r) => nomeArq(r)).join(', '))}</span></div>` : ''}
    ${outros.length ? `<div class="painel" style="border-color:var(--amber)"><b>${t('Vídeos em mais de um formato.')}</b>
      <span class="small mut">${t('O vídeo sai em {f} (o maior);', { f: esc(P.principal.replace('x', '×').replace('@', ' · ') + ' fps') })}
      ${outros.map(([f, n]) => tp(n, '{n} vídeo em {f} fps', '{n} vídeos em {f} fps', { f: esc(f.replace('x', '×').replace('@', ' · ')) })).join(', ')}
      ${outros.reduce((s, [, n]) => s + n, 0) > 1 ? t('serão ampliados para ele na conversão (cor e velocidade não mudam; se a proporção for outra, como 4:3, entram faixas pretas nas laterais).') : t('será ampliado para ele na conversão (cor e velocidade não mudam; se a proporção for outra, como 4:3, entram faixas pretas nas laterais).')}
      ${t('Comum em câmeras que gravam com menos resolução à noite.')}</span></div>` : ''}
    ${P.records.length && !P.formats_ok.includes(P.principal) ? `<div class="painel" style="border-color:var(--amber)">
      <div class="tit"><h2>${t('Formato novo: {f}', { f: esc(fm.join(', ')) })}</h2><p>${t('ainda não há perfil de conversão nem modelo de edição para ele')}</p></div>
      <p class="small mut" style="margin:0 0 10px">${t('O programa lê os vídeos desta pasta (resolução, fps, bitrate, áudio) e cria o perfil e o modelo automaticamente, a partir do modelo mais parecido. Fica salvo para as próximas pastas.')}</p>
      <button class="btn prim" id="btnFormato">${t('Criar perfil automático')}</button> <span id="fmtMsg" class="small"></span></div>` : ''}
    ${P.records.length ? `<div class="miniaturas">${P.records.map((r, i) => `
      <div class="mini" data-i="${i}"><img loading="lazy" src="${thumbUrl(caminho(r.file), 1, 360)}" alt="">
        <div class="b"><span class="n">${i + 1}</span> · ${esc(nomeArq(r))}${varias ? ` <span class="selo" title="${esc(P.grupo[r.pasta] ? P.grupo[r.pasta].dir : '')}">${t('pasta {n}', { n: r.pasta + 1 })}</span>` : ''}<br><span class="mut">${fdt(r.dt)} · ${r.dur.toFixed(0)} s</span>
          ${r.night ? ` <span class="selo noite">${t('noite')}</span>` : ''}${seloData(r)}</div></div>`).join('')}</div>`
      : `<div class="vazio">${t('Nenhum vídeo nesta pasta.')}</div>`}`;
  byId('pastaInfo').querySelectorAll('.mini').forEach((m) => (m.onclick = () => abrePlayer(+m.dataset.i, 'view')));
  if (byId('btnFormato')) byId('btnFormato').onclick = criaFormato;
  if (byId('btnAbreGrupo')) byId('btnAbreGrupo').onclick = () => { byId('dir').value = P.parte_de; abrir(); };
  byId('pastaInfo').querySelectorAll('[data-tira]').forEach((b) => (b.onclick = () => {
    const g = P.grupo[+b.dataset.tira];
    if (!confirm(t('Tirar a pasta “{n}” desta edição?\nNada é apagado; os registros dela saem do vídeo.', { n: g.nome }))) return;
    mudaGrupo(P.grupo.filter((_, k) => k !== +b.dataset.tira).map((x) => x.dir), t('Pasta tirada'));
  }));
  if (byId('btnZero')) byId('btnZero').onclick = async () => {
    if (!confirm(t('Descartar o andamento salvo desta pasta e começar do zero?\n(o arquivo fica guardado como “descartado” na pasta Edição)'))) return;
    try { await post('/api/estado/apagar', { dir: S.dir }); S.retomado = ''; await abrir(); toast(t('Começando do zero'), 'ok'); }
    catch (e) { toast(e.message, 'err'); }
  };
}

async function criaFormato() {
  byId('btnFormato').disabled = true; byId('fmtMsg').innerHTML = '<span class="spinner"></span> ' + t('lendo os vídeos e criando o perfil…');
  try {
    const j = await post('/api/formato', { dir: S.dir });
    toast(t('Perfil criado: {f} → saída {s}, {v} Mbps', { f: j.formato, s: j.saida, v: j.vbr }) + (j.nativo ? '' : ' ' + t('(reescalado)')), 'ok', 8000);
    await abrir();
  } catch (e) { byId('fmtMsg').innerHTML = `<span class="err">${esc(e.message)}</span>`; byId('btnFormato').disabled = false; }
}

// diagnóstico do sistema (01/12/2026): só aparece se algo precisa de atenção
export async function diagnostico(dir = '') {
  let j; try { j = await get('/api/diagnostico', dir ? { dir } : {}); } catch { return; }
  const ruins = j.itens.filter((x) => !x.ok);
  if (!ruins.length) { byId('diag').innerHTML = `<span class="selo ok" title="${t('ffmpeg, Node/HyperFrames, placa de vídeo e espaço em disco conferidos')}">${t('✓ sistema pronto')}</span>`; return; }
  const grave = ruins.some((x) => x.grave);
  byId('diag').innerHTML = `<div class="painel ${grave ? 'diag-grave' : 'diag-aviso'}"><b>${grave ? t('O programa precisa de atenção antes de editar') : t('Avisos do sistema')}</b>
    <ul class="checklist">${ruins.map((x) => `<li><span class="ic ${x.grave ? 'er' : 'av'}">${x.grave ? '✕' : '!'}</span><span><b>${esc(x.item)}:</b> ${esc(x.detalhe)}</span></li>`).join('')}</ul></div>`;
}

// opção escondida (03/12/2026): idioma do vídeo e do YouTube diferente do idioma do programa
async function opcaoIdiomaVideo() {
  let j; try { j = await get('/api/idioma_video'); } catch { return; }
  const sel = byId('idiomaVideo'), prog = j.idiomas_video.find((x) => x.code === idioma());
  sel.innerHTML = `<option value="">${t('Igual ao programa ({n})', { n: prog ? prog.nome : 'English' })}</option>`
    + j.idiomas_video.map((x) => `<option value="${x.code}">${esc(x.nome)}</option>`).join('');
  sel.value = j.idioma_video_pref || '';
  if (j.idioma_video_pref) byId('avancado').open = true;   // diferente do programa: fica à vista
  sel.onchange = async () => {
    try {
      const r = await post('/api/idioma_video', { code: sel.value });
      if (S.pasta) Object.assign(S.pasta, r);
      const nome = (r.idiomas_video.find((x) => x.code === r.idioma_video) || {}).nome || r.idioma_video;
      toast(t('O vídeo e os textos do YouTube vão sair em: {n}', { n: nome }), 'ok', 4500);
      emit('mudou');
    } catch (e) { toast(e.message, 'err'); }
  };
}

export function inicia() {
  diagnostico();
  opcaoIdiomaVideo();
  byId('btnProcurar').onclick = procurar;
  byId('btnAbrir').onclick = abrir;
  byId('btnJuntar').onclick = juntar;
  byId('dir').addEventListener('keydown', (e) => { if (e.key === 'Enter') abrir(); });
  desenha();
}

// de onde veio a data (03/12/2026): arquivo = sem selo; tarja = lida por OCR; modificação = incerta
export function seloData(r) {
  if (r.dt_fonte === 'arquivo_ajustada') return ` <span class="selo" title="${t('a câmera guarda no arquivo a hora com {h} h de diferença da tarja (fuso UTC); o programa acertou pela tarja', { h: Math.abs(r.dt_ajuste_h) })}">${t('hora acertada pela tarja')}</span>`;
  if (r.dt_fonte === 'tarja') return ` <span class="selo" title="${t('data e hora lidas na tarja da câmera (o vídeo não guarda a data)')}">${t('data da tarja')}</span>`;
  if (r.dt_tag === false || r.dt_fonte === 'modificacao') return ` <span class="selo err" title="${t('o vídeo não guarda a data e a tarja não pôde ser lida: vale a data de modificação do arquivo, que pode estar errada')}">${t('data do arquivo')}</span>`;
  return '';
}
