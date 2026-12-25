// Utilidades da página (ES Module).
import { idioma } from './i18n.js';
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const byId = (id) => document.getElementById(id);

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fx = (x) => (+x).toFixed(1);
export const mmss = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
export const fdt = (s) => { const [d, hh] = s.split(' '); const [y, m, dd] = d.split('-'); return idioma() === 'en' ? `${m}/${dd}/${y} ${hh.slice(0, 5)}` : idioma() === 'de' ? `${dd}.${m}.${y} ${hh.slice(0, 5)}` : `${dd}/${m}/${y} ${hh.slice(0, 5)}`; };
// vídeo de outra pasta da edição (várias pastas, 03/12/2026) já vem com o caminho completo
export const join = (dir, file) => /^([A-Za-z]:[\\/]|\\\\)/.test(file) ? file : dir.replace(/[\\/]+$/, '') + '\\' + file;
export const nomeArq = (r) => r.nome || String(r.file || '').split(/[\\/]/).pop();
export const tamanho = (b) => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : b < 1e3 ? '<1 kB' : Math.round(b / 1e3) + ' kB';

export function debounce(fn, ms) {
  let t = null;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

// lista (select) escolhida com o mouse devolve as teclas para a tela; quem escolhe pelo teclado continua nela até Enter ou Esc (25/12/2026)
let TECLA = false;
document.addEventListener('pointerdown', () => { TECLA = false; }, true);
document.addEventListener('keydown', (ev) => { TECLA = ev.key !== 'Enter'; }, true);
export const soltaLista = (s) => { if (!TECLA) s.blur(); };

export function toast(msg, tipo = 'info', ms = 4000) {
  const el = document.createElement('div');
  el.className = 'toast ' + tipo;
  el.textContent = msg;
  byId('toasts').append(el);
  setTimeout(() => el.remove(), ms);
}
