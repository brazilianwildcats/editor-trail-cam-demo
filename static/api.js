// Comunicação com o servidor local (JSON). Erros do servidor viram exceções com a mensagem dele.
// X-Idioma: o servidor responde mensagens e avisos no idioma da página (03/12/2026).
import { idioma, t } from './i18n.js';

async function pede(url, opts = {}) {
  let r;
  try { r = await fetch(url, { ...opts, headers: { ...(opts.headers || {}), 'X-Idioma': idioma() } }); }
  catch { throw new Error(t('O servidor está fechado — abra de novo pelo atalho "Editor Trail Cam".')); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 404 && j.erro === t('não encontrado')) throw new Error(t('Esta função é nova: feche o programa e abra de novo.'));
  if (!r.ok) throw new Error(j.erro || t('erro {n}', { n: r.status }));
  return j;
}
export const get = (path, params = {}) => pede(path + (Object.keys(params).length ? '?' + new URLSearchParams(params) : ''));
export const post = (path, body) => pede(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const thumbUrl = (path, t = 1) => window.DEMO.thumb(path, t);
export const videoUrl = (path) => window.DEMO.video(path);
export const imgUrl = (path) => path;
export const camUrl = (n) => `media/cam/${n}.png?x=1`;
