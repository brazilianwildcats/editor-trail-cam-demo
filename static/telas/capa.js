// Capa: nove modelos, três textos, câmera (foto, nome ou nada). A prévia é a mesma função do script (K.capa_modelo).
import { byId, esc, debounce, fx, nomeArq } from '../util.js';
import { S, on, emit, caminho } from '../estado.js';
import { post } from '../api.js';
import { abrePlayer } from '../player.js';
import { t } from '../i18n.js';

let BOX = {}, N = 0;

// câmera e posição de cada modelo (as mesmas de K.CAPA_CAM)
const PADRAO = { 2: 'photo', 4: 'name', 5: 'photo', 6: 'none', 9: 'photo', 10: 'photo', 11: 'photo', 14: 'none', 15: 'photo' };
const R_ = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const A = '#f2b024', B = '#fff';
const DESENHO = {   // miniatura esquemática de cada modelo (96 x 54)
  2: R_(0, 34, 96, 20, '#0007') + R_(6, 37, 3, 13, A) + R_(12, 38, 52, 7, B) + R_(12, 48, 38, 3, '#ccc') + R_(80, 6, 10, 14, '#8a8'),
  4: '<path d="M3 11V3h8M85 3h8v8M93 43v8h-8M11 51H3v-8" stroke="#fff" fill="none" stroke-width="1.5"/>' + '<circle cx="11" cy="10" r="2.5" fill="#e83030"/>' + R_(8, 39, 50, 7, B) + R_(8, 48, 30, 2, A),
  5: R_(0, 0, 32, 54, '#10281c') + R_(5, 9, 18, 2, A) + R_(5, 15, 22, 6, B) + R_(5, 23, 14, 6, A) + R_(7, 36, 10, 14, '#8a8'),
  6: R_(0, 0, 96, 26, '#0007') + R_(32, 4, 32, 2, A) + R_(20, 9, 56, 8, B) + R_(43, 19, 10, 2, A) + R_(28, 23, 40, 3, '#ccc'),
  9: R_(0, 37, 96, 17, '#f0ebde') + R_(0, 37, 96, 1.5, A) + R_(5, 41, 42, 6, '#1e261c') + R_(5, 49, 30, 2, '#667') + R_(75, 39, 9, 13, '#8a8'),
  10: R_(0, 0, 96, 30, '#0007') + R_(68, 5, 23, 2, A) + R_(40, 9, 51, 8, B) + R_(62, 20, 29, 1.5, A) + R_(52, 24, 39, 3, '#ccc') + R_(5, 5, 9, 13, '#8a8'),
  11: '<path d="M0 39L96 44V54H0z" fill="#10281c"/><path d="M0 39L96 44" stroke="#f2b024" stroke-width="1.5"/>' + R_(5, 43, 42, 5, B) + R_(5, 50, 28, 2, A) + R_(79, 42, 7, 10, '#8a8'),
  14: R_(0, 0, 96, 6, '#080a09') + R_(36, 2, 24, 2, A) + R_(0, 41, 96, 13, '#080a09') + R_(24, 43, 48, 5, B) + R_(34, 50, 28, 2, '#ccc'),
  15: '<path d="M68 0H96V54H61z" fill="#10281c"/><path d="M67 0L60 54" stroke="#f2b024" stroke-width="1.5"/>' + R_(78, 5, 14, 2, A) + R_(73, 12, 19, 6, B) + R_(80, 20, 12, 6, A) + R_(79, 37, 9, 13, '#8a8'),
};

function marca() {
  const C = S.capa;
  for (const b of byId('cvmod').children) b.classList.toggle('sel', +b.dataset.m === C.model);
  const modo = C.cammode === 'auto' ? (C.texts ? PADRAO[C.model] : 'none') : C.cammode;
  byId('ccm').value = modo;
  byId('ctx').checked = C.texts; byId('ctxCampos').hidden = !C.texts; byId('ccmCampos').hidden = modo === 'none';
  byId('ccp').value = C.cam.corner; byId('ccz').value = C.cam.size;
}

export function desenha() {
  const C = S.capa, R = S.rascunho; if (!C || !R) return;
  byId('cvf').innerHTML = R.timeline.map((r) => `<option value="${esc(r.file)}" data-a="${r.start}" data-d="${r.dur}">${r.n} · ${esc(r.label)}${r.trecho ? ` (${t('trecho {n}', { n: r.trecho })})` : ''} · ${esc(nomeArq(r))}</option>`).join('');
  byId('cvf').value = C.file;
  byId('cvt').value = fx(C.t || 0);
  byId('cln').checked = !!C.night;
  const L = C.lines || ['', '', ''];
  byId('cl1').value = L[0] || ''; byId('cl2').value = L[1] || ''; byId('cl3').value = L[2] || '';
  marca();
  renderiza();
}

function leCampos() {
  const C = S.capa;
  C.file = byId('cvf').value; C.t = +byId('cvt').value || 0; C.night = byId('cln').checked;
  C.lines = [byId('cl1').value, byId('cl2').value, byId('cl3').value];
  C.texts = byId('ctx').checked;
}

// data e temperatura do registro escolhido (modelo 4)
function dadosDoQuadro() {
  const r = S.recs.find((x) => x.file === S.capa.file);
  S.capa.when = r?.dt || null;
  S.capa.temp = S.showTemp && r && String(r.temp).trim() !== '' ? +r.temp : null;
}

export async function renderiza() {
  if (!S.capa || !S.capa.file) return;
  dadosDoQuadro();
  const meu = ++N; byId('cvm').hidden = false; byId('cvm').innerHTML = `<span class="spinner"></span> ${t('atualizando')}`;
  try {
    const j = await post('/api/coverpreview', { p: caminho(S.capa.file), cover: S.capa, cam: S.cam });
    if (meu !== N) return;   // chegou uma resposta mais nova: ignora esta
    BOX = j.boxes || {};
    const im = byId('cvimg');
    if (im.getAttribute('src') !== j.url) { im.onload = molduras; im.src = j.url; } else molduras();
    S.capaUrl = j.url;
    if (meu === N) byId('cvm').hidden = true;
  } catch (e) {   // o erro fica à vista (antes sumia e a capa antiga continuava na tela)
    if (meu === N) { byId('cvm').hidden = false; byId('cvm').innerHTML = `<span class="err">${t('Não deu para montar a capa: {e}', { e: esc(e.message) })}</span>`; }
  }
}
const renderizaLogo = debounce(renderiza, 300);

function molduras() {
  const s = byId('cvimg').clientWidth / 1280;
  for (const [id, b] of [['bxCam', BOX.cam]]) {
    const e = byId(id); if (!b) { e.style.display = 'none'; continue; }
    const x0 = Math.max(0, b[0]), y0 = Math.max(0, b[1]), x1 = Math.min(1280, b[2]), y1 = Math.min(720, b[3]);
    Object.assign(e.style, { display: 'block', left: x0 * s + 'px', top: y0 * s + 'px', width: Math.max(10, (x1 - x0) * s) + 'px', height: Math.max(10, (y1 - y0) * s) + 'px' });
  }
}

function arrastavel(id, pega, poe) {
  const e = byId(id); let st = null;
  e.addEventListener('pointerdown', (ev) => {
    e.setPointerCapture(ev.pointerId); e.classList.add('arrastando');
    st = { x: ev.clientX, y: ev.clientY, l: e.offsetLeft, t: e.offsetTop, v: pega() }; ev.preventDefault();
  });
  e.addEventListener('pointermove', (ev) => { if (!st) return; e.style.left = st.l + ev.clientX - st.x + 'px'; e.style.top = st.t + ev.clientY - st.y + 'px'; });
  e.addEventListener('pointerup', (ev) => {
    if (!st) return; e.classList.remove('arrastando');
    const s = byId('cvimg').clientWidth / 1280;
    poe(Math.round((st.v[0] ?? 0) + (ev.clientX - st.x) / s), Math.round((st.v[1] ?? 0) + (ev.clientY - st.y) / s));
    st = null; renderiza(); emit('mudou');
  });
}

export function inicia() {
  byId('cvmod').innerHTML = Object.keys(DESENHO).map((m, i) => `<button type="button" class="mod-capa" data-m="${m}">
    <svg viewBox="0 0 96 54" aria-hidden="true">${R_(0, 0, 96, 54, '#3b4a40')}${DESENHO[m]}</svg><span>${i + 1}</span></button>`).join('');
  for (const b of byId('cvmod').children) b.onclick = () => {   // outro modelo: a câmera volta para o lugar dele
    S.capa.model = +b.dataset.m; S.capa.cammode = 'auto'; S.capa.cam = { ...S.capa.cam, corner: 'auto', x: null, y: null };
    marca(); renderiza(); emit('mudou');
  };
  for (const id of ['cvt', 'cln', 'cl1', 'cl2', 'cl3', 'ctx'])
    byId(id).addEventListener(['cl1', 'cl2', 'cl3'].includes(id) ? 'input' : 'change', () => { leCampos(); if (id === 'ctx') marca(); renderizaLogo(); emit('mudou'); });
  byId('ccm').onchange = () => { S.capa.cammode = byId('ccm').value; marca(); renderiza(); emit('mudou'); };
  byId('ccp').onchange = () => {
    const v = byId('ccp').value;
    S.capa.cam = { ...S.capa.cam, corner: v, x: v === 'free' && BOX.cam ? BOX.cam[0] : null, y: v === 'free' && BOX.cam ? BOX.cam[1] : null };
    renderiza(); emit('mudou');
  };
  byId('ccz').onchange = () => { S.capa.cam = { ...S.capa.cam, size: byId('ccz').value }; renderiza(); emit('mudou'); };
  byId('cvf').onchange = () => {   // outro registro: quadro no meio do trecho
    const r = S.recs.find((x) => x.file === byId('cvf').value), o = byId('cvf').selectedOptions[0];
    byId('cvt').value = fx(+o.dataset.a + +o.dataset.d / 2); byId('cln').checked = !!r.night;
    leCampos(); renderiza();
  };
  byId('btnCapaVideo').onclick = () => { const i = S.recs.findIndex((r) => r.file === S.capa.file); if (i >= 0) abrePlayer(i, 'cover'); };
  byId('btnCapaSalvar').onclick = async () => {
    if (!S.capa || !S.capa.file) return;
    const b = byId('btnCapaSalvar'), av = byId('capaSalva'); b.disabled = true; av.textContent = t('salvando');
    try {
      const j = await post('/api/coversave', { dir: S.dir, p: caminho(S.capa.file), cover: S.capa, cam: S.cam });
      av.textContent = t('Capa salva ({w} × {h}): {a}', { w: j.w, h: j.h, a: j.arquivo });
    } catch (e) { av.innerHTML = `<span class="err">${t('Não deu para salvar a capa: {e}', { e: esc(e.message) })}</span>`; }
    b.disabled = false;
  };
  arrastavel('bxCam', () => (BOX.cam ? [BOX.cam[0], BOX.cam[1]] : [0, 0]), (x, y) => { S.capa.cam = { ...S.capa.cam, corner: 'free', x, y }; marca(); });
  window.addEventListener('resize', molduras);
  on('capaQuadro', () => { byId('cvt').value = fx(S.capa.t); renderiza(); });
}
