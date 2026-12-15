// Tela 2 · Câmera. Cadastro de câmera nova (nome, foto — o fundo sai sozinho: branco liso ou IA local —, modo de gravação
// lido pelo ffprobe) e edição só das câmeras que o usuário cadastrou (as do kit, 1–11, ficam fixas; 01/12/2026).
import { byId, esc, toast } from '../util.js';
import { S, emit, caminho } from '../estado.js';
import { camUrl, get, post } from '../api.js';
import { t } from '../i18n.js';

let FOTO = '', ORIG = '', VER = 0, EDITA = null;   // EDITA = nº da câmera em edição (null = câmera nova)

export function desenha() {
  const P = S.pasta; if (!P) return;
  const r0 = P.records[0], cr = (P.cam_res || {})[S.cam], info = P.cam_info || {};
  const difere = r0 && cr && (cr[0] !== r0.w || cr[1] !== r0.h);   // cartão 1080p com vídeo 4K (ou o contrário)
  byId('camPorque').innerHTML = (P.cam ? t('Sugestão: <b>câmera {n}</b> — {why}', { n: P.cam, why: esc(P.why) }) : '') +
    (difere ? `<br><span class="err">${t('Atenção: o cartão {c} é para vídeos {a}, mas os desta pasta são {b} — escolha o cartão do mesmo modelo para {q}.', { c: S.cam, a: `${cr[0]}×${cr[1]}`, b: `${r0.w}×${r0.h}`, q: r0.h >= 2160 ? '4K' : r0.h + 'p' })}</span>` : '');
  byId('cameras').innerHTML = Object.entries(P.cameras).map(([n, nome]) => `
    <div class="camcard ${+n === +S.cam ? 'sel' : ''}" data-n="${n}">
      <span class="n">${n}</span>${+n === +P.cam ? `<span class="selo amb sug">${t('sugerida')}</span>` : ''}
      <img src="${camUrl(n)}&v=${VER}" alt=""><div class="nome">${esc(nome)}</div>
      ${info[n] && info[n].res ? `<div class="small mut">${info[n].res[0]}×${info[n].res[1]} · ${info[n].fps} fps · ${info[n].mbps} Mbps</div>` : ''}
      ${info[n] && info[n].editavel ? `<button class="btn peq fantasma edita" data-ed="${n}">${t('✎ Editar')}</button>` : ''}</div>`).join('') +
    `<div class="camcard nova" id="camNova"><div style="display:grid;place-items:center;height:150px;font-size:48px;color:var(--faint)">+</div>
      <div class="nome">${t('Câmera nova')}</div></div>`;
  byId('cameras').querySelectorAll('.camcard[data-n]').forEach((c) => (c.onclick = (ev) => {
    if (ev.target.closest('[data-ed]')) { abreForm(+ev.target.closest('[data-ed]').dataset.ed); return; }
    S.cam = +c.dataset.n; S.sujoRegs = true; desenha(); emit('mudou');   // tela 4 refaz a capa e as tags da câmera
  }));
  byId('camNova').onclick = () => abreForm(null);
}

function abreForm(n) {
  EDITA = n; FOTO = ''; ORIG = '';
  const i = n ? (S.pasta.cam_info || {})[n] || {} : {};
  byId('camTit').textContent = n ? t('Editar câmera {n}', { n }) : t('Câmera nova');
  byId('btnCamSalvar').textContent = n ? t('Salvar alterações') : t('Cadastrar câmera');
  byId('btnCamApagar').hidden = !n;
  byId('camNome').value = n ? S.pasta.cameras[n] : '';
  byId('camArq').value = '';
  byId('camPrev').hidden = !n; if (n) byId('camPrev').src = `${camUrl(n)}&v=${VER}`;
  byId('camOrig').hidden = true; byId('camRecorteLinha').hidden = true; byId('camRecorte').value = 'auto'; PREV_ID++;
  byId('camFotoMsg').textContent = n ? t('escolha outra foto só se quiser trocar') : '';
  byId('camW').value = i.res ? i.res[0] : ''; byId('camH').value = i.res ? i.res[1] : '';
  byId('camFps').value = i.fps || ''; byId('camMbps').value = i.mbps || '';
  byId('camSonda').textContent = t('o ffprobe lê o arquivo e preenche os números');
  byId('camMsg').textContent = '';
  byId('formCam').hidden = false; byId('camNome').focus();
  byId('formCam').scrollIntoView({ block: 'center', behavior: 'smooth' });
}

async function sonda(p) {   // ffprobe: resolução, fps e bitrate do vídeo
  byId('camSonda').innerHTML = '<span class="spinner"></span> ' + t('lendo o vídeo…');
  try {
    const j = await get('/api/sonda', { p });
    ORIG = j.orig || '';
    byId('camW').value = j.w; byId('camH').value = j.h; byId('camFps').value = j.fps;
    byId('camMbps').value = Math.round(j.mbps * 2) / 2 || '';
    byId('camSonda').innerHTML = `<span class="ok">${t('lido de {a}: {w}×{h} · {fps} fps · {m} Mbps', { a: esc(j.arquivo), w: j.w, h: j.h, fps: j.fps, m: j.mbps })}</span><br><span class="mut">${t('A intro vai mostrar as informações deste arquivo: {s}', { s: esc(ORIG) })}</span>`;
  } catch (e) { byId('camSonda').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
}

let PREV_ID = 0;
async function previa() {   // recorte da foto (03/12/2026): fundo branco liso, IA local (rembg) ou PNG já sem fundo
  if (!FOTO) return;
  const id = ++PREV_ID, modo = byId('camRecorte').value;
  byId('camRecorteLinha').hidden = false; byId('btnCamSalvar').disabled = true;
  byId('camRecorteMsg').innerHTML = '<span class="spinner"></span> ' + t('tirando o fundo…') +
    (modo !== 'branco' ? ` <span class="mut">${t('(IA: na 1ª vez baixa o modelo, ~180 MB)')}</span>` : '');
  try {
    const j = await post('/api/camera/recorte', { foto: FOTO, modo });
    if (id !== PREV_ID) return;
    byId('camPrev').src = j.png; byId('camPrev').hidden = false;
    byId('camRecorteMsg').innerHTML = `<span class="ok">${t('fundo tirado: {n}', { n: esc(j.nome) })}</span>` +
      (j.metodo !== 'ia' ? ` <span class="mut">${t('— se sobrou fundo, escolha “IA”')}</span>` : ` <span class="mut">${t('— se cortou parte da câmera, use uma foto em fundo branco')}</span>`);
  } catch (e) {
    if (id !== PREV_ID) return;
    byId('camPrev').hidden = true;
    byId('camRecorteMsg').innerHTML = `<span class="err">${esc(e.message)}</span>`;
  } finally { if (id === PREV_ID) byId('btnCamSalvar').disabled = false; }
}

async function cadastra() {
  const nome = byId('camNome').value.trim();
  if (!nome) { toast(t('Escreva o nome da câmera'), 'err'); return; }
  if (!FOTO && !EDITA) { toast(t('Escolha a foto da câmera'), 'err'); return; }
  const w = +byId('camW').value, h = +byId('camH').value;
  const modo = w && h ? { res: [w, h], fps: +byId('camFps').value || 30, mbps: +byId('camMbps').value || 0 } : {};
  if (w && h && !modo.mbps) { toast(t('Falta o bitrate (Mbps) — ou use “Ler de um vídeo”'), 'err'); return; }
  byId('btnCamSalvar').disabled = true;
  byId('camMsg').innerHTML = `<span class="spinner"></span> ${FOTO ? (EDITA ? t('recortando o fundo e salvando…') : t('recortando o fundo e cadastrando…')) : (EDITA ? t('salvando…') : t('cadastrando…'))}`;
  try {
    const j = await post('/api/camera', { nome, foto: FOTO || undefined, recorte: byId('camRecorte').value,
      editar: EDITA || undefined, orig: ORIG || undefined, ...modo });
    Object.assign(S.pasta, { cameras: j.cameras, cam_res: j.cam_res, cam_info: j.cam_info });
    S.cam = j.n; S.sujoRegs = true; VER++;   // câmera nova/editada: tela 4 refaz a capa e as tags
    byId('formCam').hidden = true; byId('camArq').value = ''; byId('camPrev').hidden = true; FOTO = '';
    byId('camOrig').hidden = true; byId('camRecorteLinha').hidden = true;
    toast(EDITA ? t('Câmera {n} atualizada: {nome}', { n: j.n, nome }) : t('Câmera {n} cadastrada: {nome}', { n: j.n, nome }), 'ok');
    EDITA = null; desenha(); emit('mudou');
  } catch (e) { byId('camMsg').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  finally { byId('btnCamSalvar').disabled = false; }
}

export function inicia() {
  byId('camArq').onchange = () => {
    const f = byId('camArq').files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      FOTO = rd.result; byId('camFotoMsg').textContent = ''; byId('camRecorte').value = 'auto';
      byId('camOrig').src = FOTO; byId('camOrig').hidden = false; previa();
    };
    rd.readAsDataURL(f);
  };
  byId('camRecorte').onchange = previa;
  byId('btnCamPasta').onclick = () => {
    const r = S.pasta && S.pasta.records[0];
    if (!r) { toast(t('Abra antes uma pasta com vídeos desta câmera (tela 1)'), 'err'); return; }
    sonda(caminho(r.file));
  };
  byId('btnCamArq').onclick = async () => {
    byId('camSonda').innerHTML = '<span class="spinner"></span> ' + t('escolha o vídeo na janela que abriu…');
    try { const j = await get('/api/pickfile'); if (j.path) sonda(j.path); else byId('camSonda').textContent = t('nenhum arquivo escolhido'); }
    catch (e) { byId('camSonda').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  };
  byId('btnCamSalvar').onclick = cadastra;
  byId('btnCamCancelar').onclick = () => { byId('formCam').hidden = true; EDITA = null; };
  byId('btnCamApagar').onclick = async () => {   // só câmeras do usuário (o botão só aparece no "Editar" delas)
    const n = EDITA; if (!n) return;
    if (!confirm(t('Apagar a câmera {n} ({nome})?\nAs fotos vão para a pasta Câmeras\\Apagadas e o cadastro fica guardado (dá para recuperar).', { n, nome: S.pasta.cameras[n] }))) return;
    try {
      const j = await post('/api/camera/apagar', { n });
      Object.assign(S.pasta, { cameras: j.cameras, cam_res: j.cam_res, cam_info: j.cam_info });
      if (+S.cam === +n) S.cam = S.pasta.cameras[S.pasta.cam] ? S.pasta.cam : null;
      byId('formCam').hidden = true; EDITA = null; VER++;
      toast(t('Câmera {n} apagada', { n }), 'ok'); desenha(); emit('mudou');
    } catch (e) { byId('camMsg').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  };
}
