// Demo online do Editor Trail Cam: responde no lugar do servidor local (dados prontos em demo-dados.js). Nada é convertido.
(() => {
  const D = window.DEMO_DADOS;
  let lg = 'pt';
  try { const x = localStorage.getItem('idioma'); if (x && D.lang[x]) lg = x; } catch { /* sem storage */ }
  const L = D.lang[lg];
  const TXT = {
    pt: { faixa: 'DEMONSTRAÇÃO · dados de exemplo, nada é convertido', baixar: 'Baixar o programa', video: 'Ver vídeo de exemplo', so: 'Disponível no programa instalado.', pronto: 'Na demo, a prévia da capa é pronta: mudar os textos não altera a imagem.', fechar: 'Fechar' },
    en: { faixa: 'DEMO · sample data, nothing gets converted', baixar: 'Get the program', video: 'Watch a sample video', so: 'Available in the installed program.', pronto: 'In the demo the cover preview is ready-made: changing the texts does not change the picture.', fechar: 'Close' },
    de: { faixa: 'DEMO · Beispieldaten, es wird nichts konvertiert', baixar: 'Programm herunterladen', video: 'Beispielvideo ansehen', so: 'Im installierten Programm verfügbar.', pronto: 'In der Demo ist die Titelbild-Vorschau vorgefertigt: Textänderungen ändern das Bild nicht.', fechar: 'Schließen' },
  }[lg];
  const nomeDe = (p) => String(p).split(/[\\/]/).pop();
  const base = (p) => nomeDe(p).replace(/\.[^.]+$/, '');
  window.DEMO = {
    thumb: (p, t) => {
      const n = D.thumbs[nomeDe(p)] || 1;
      return `media/t/${base(p)}/${Math.max(1, Math.min(n, Math.round(+t) + 1))}.jpg`;
    },
    video: (p) => `media/${base(p)}.mp4`,
  };
  try { sessionStorage.setItem('reabrir', D.dir); } catch { /* sem storage */ }   // abre a pasta de exemplo sozinha

  const partes = { ...L.partes };
  let periodo = L.drafts.periodo !== false, voz = { ...L.voz }, visual = L.visual, avisou = false;
  try { if (localStorage.getItem('demo_visto')) visual = { ...visual, visto: true }; } catch { /* sem storage */ }
  const sens = [...(L.scan.sensiveis || [])];

  let gravando = false;
  const opcoes = () => gravando;   // escolheu ou cancelou a tela das etiquetas: não abre mais sozinha
  function responde(path, corpo) {
    if (path === '/api/scan') return L.scan;
    if (path === '/api/diagnostico') return { itens: [{ ok: true }] };
    if (path === '/api/novidade') return { nova: '' };
    if (path === '/api/versao') return { novo: false, pid: 1, rodando: false };
    if (path === '/api/job') return L.job;
    if (path === '/api/tempos') return L.tempos;
    if (path === '/api/gpu') return { ok: true, nome: 'GPU', marca: 'nvidia', hevc: true };   // hevc: mostra o botão "Rápido e menor" (H.265)
    if (path === '/api/temp') { const r = L.drafts.timeline.find((x) => x.file === nomeDe(corpo.p)); return { temp: r && r.temp != null ? r.temp : null }; }
    if (path === '/api/visual') { if (corpo && opcoes(corpo)) { visual = { ...visual, visto: true }; try { localStorage.setItem('demo_visto', '1'); } catch { /* */ } } if (corpo && corpo.visual) visual = { ...visual, visual: corpo.visual }; if (corpo && corpo.marca) visual = { ...visual, marca: corpo.marca }; return visual; }
    if (path === '/api/idioma_video' && !corpo.code && corpo.code !== '') return L.idioma_video;
    if (path === '/api/drafts') return { ...L.drafts, partes: { ...partes }, periodo };
    if (path === '/api/coverpreview') {
      const c = corpo.cover || {};
      if (!avisou && c.lines && JSON.stringify(c.lines) !== JSON.stringify(L.linhas)) { avisou = true; aviso(TXT.pronto); }
      return L.capas[c.model] || L.capas[2];
    }
    if (path === '/api/partes') { Object.assign(partes, corpo); return { ...partes }; }
    if (path === '/api/periodo') { periodo = !!corpo.on; return { periodo }; }
    if (path === '/api/voz') { if ('on' in corpo) voz = { ...voz, on: !!corpo.on }; return voz; }
    if (path === '/api/sensiveis') { sens.splice(0, sens.length, ...(corpo.lista || [])); return { sensiveis: [...sens] }; }
    if (path === '/api/bipes') return { on: corpo.on !== false };
    if (path === '/api/estado' || path === '/api/paineis_padrao') return { ok: true };
    if (path === '/api/ficha_trad') return { idiomas: [] };
    if (path === '/api/outfiles') return { files: [] };
    return null;   // converter, abrir pastas, cadastrar etc.: só no programa instalado
  }

  const real = window.fetch.bind(window);
  window.fetch = (url, opts = {}) => {
    const u = new URL(url, location.href), i = u.pathname.indexOf('/api/');
    if (i < 0) return real(url, opts);
    let corpo = Object.fromEntries(u.searchParams);
    if (opts.body) try { corpo = JSON.parse(opts.body); } catch { /* */ }
    gravando = opts.method === 'POST';
    const r = responde(u.pathname.slice(i), corpo);
    return Promise.resolve(new Response(JSON.stringify(r ?? { erro: TXT.so }), { status: r ? 200 : 403, headers: { 'Content-Type': 'application/json' } }));
  };
  navigator.sendBeacon = () => true;

  function aviso(texto) {
    const d = document.createElement('div');
    d.textContent = texto;
    d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99999;background:#243026;color:#fff;border:1px solid #f2b024;border-radius:8px;padding:12px 18px;font:14px system-ui;max-width:90vw';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 6000);
  }

  function video() {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000d;display:grid;place-items:center';
    d.innerHTML = `<div style="width:min(960px,94vw)"><video src="${D.video}" controls autoplay playsinline style="width:100%;border-radius:8px"></video>
      <div style="text-align:right;margin-top:8px"><button class="btn">${TXT.fechar}</button></div></div>`;
    d.querySelector('button').onclick = () => d.remove();
    document.body.appendChild(d);
  }

  addEventListener('DOMContentLoaded', () => {
    const f = document.createElement('div');
    f.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;padding:8px 12px;background:#f2b024;color:#14180f;font:600 14px system-ui';
    f.innerHTML = `<span>${TXT.faixa}</span>
      <a href="${D.link}" target="_blank" rel="noopener" style="background:#14180f;color:#fff;border-radius:6px;padding:5px 12px;text-decoration:none">${TXT.baixar}</a>
      ${D.video ? `<button type="button" style="background:#fff;border:0;border-radius:6px;padding:5px 12px;font:inherit;cursor:pointer">${TXT.video}</button>` : ''}`;
    if (D.video) f.querySelector('button').onclick = video;
    document.body.prepend(f);
  });
})();
