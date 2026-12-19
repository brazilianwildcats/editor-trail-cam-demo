// Tela "🎨 Etiquetas e cores" (04/12/2026): tema da etiqueta das espécies, tamanho e cores.
// Abre pelo botão no topo (e sozinha uma vez, na 1ª vez que o programa abre). A escolha vale para todos os vídeos
// convertidos daqui para frente (preferencias.json → "visual"; o script gerado passa ao kit por TRAILCAM_TEMA).
// O desenho dos temas é o mesmo do render: Etiquetas animadas HyperFrames/temas-motor.js (servido em /hf/).
// O motor é um script comum: TEMAS, PALETAS, construir, rgba e hx são globais dele (usados aqui pelo nome).
// 07/12/2026 — do WildTag Studio: animação dos temas pela Anime.js local (sem internet; o Carimbo continua com o GSAP),
// "Tamanho no vídeo" (60% a 150%), "Ajuste fino" (velocidade, borda, detalhe, fontes, entrada, barra de tempo) e
// "🧩 Personalize peça por peça" (miniaturas de cada peça; Desfazer; Surpreenda-me). gerador-temas.js dá PECAS,
// corrige() (peças coerentes) e gerarOpcoes() (Surpreenda-me). O Carimbo continua travado como sempre.
/* global TEMAS, PALETAS, construir, rgba, hx, ICONES, DECO, PECAS, corrige, gerarOpcoes */
import { byId, $$, toast, esc } from '../util.js';
import { t } from '../i18n.js';
import { get, post } from '../api.js';
import { S } from '../estado.js';

let M = null, MC_FOTO = '';   // marca do canal (05/12/2026): a escolha e a última imagem escolhida (para tirar o fundo)
let INFO = null, P = null, MOTOR = null, linhaPrev = null, tPrev = 0, ultimo = 0, animando = false, aberta = false;
const GRUPOS = () => [['Padrão', t('Padrão')], ['Natureza', t('Natureza')], ['Câmera de trilha', t('Câmera de trilha')],
  ['Minimalistas (de autoria)', t('Minimalistas')], ['Expedição na floresta', t('Expedição')]];
const nomeTema = (x) => t(x.nome.replace(/^\d+ · /, ''));

// opções que vieram do WildTag Studio (iguais a tema_visual.EXTRAS): o valor de sempre não muda nada
const EXTRAS = { escala: 1, fonteNome: 'Lato Black', fonteSci: 'Segoe UI Italic', vel: 1, entrada: 'abre', barra: false };
const MANTER = ['escala', 'vel', 'barra'];   // ao trocar de tema, isso continua (fontes e entrada voltam ao de sempre)
const FONTES_SCI = ['Segoe UI Italic', 'Inter SBI', 'Inter BI', 'DejaVu Serif I', 'DejaVu Sans I', 'STIX I'];
const NOMES = {
  forma: { pill: 'Cápsula', round: 'Arredondada', rect: 'Retângulo', hex: 'Ponta em hexágono', chevron: 'Ponta em seta', wave: 'Onda',
    brush: 'Pincelada', fita: 'Fita', tag: 'Etiqueta de papel', sd: 'Cartão SD', none: 'Sem painel' },
  borda: { acc: 'Cor de destaque', acc2: 'Segunda cor', grad: 'Degradê', none: 'Sem borda' },
  icone: { bussola: 'Bússola', folha: 'Folha', onda: 'Onda', sol: 'Sol', flor: 'Flor', bandeira: 'Bandeira', lupa: 'Lupa',
    lanterna: 'Lanterna', barraca: 'Barraca', remo: 'Remo', remos: 'Dois remos', rede: 'Rede', mosquetao: 'Mosquetão', mira: 'Mira',
    camera: 'Câmera', led: 'LED', pir: 'Sensor de movimento', sd: 'Cartão SD', lua: 'Lua', binoculo: 'Binóculo', pino: 'Pino de mapa',
    termometro: 'Termômetro', fivela: 'Fivela' },
  deco: { nenhuma: 'Nenhum', palmeira: 'Palmeira', samambaia: 'Samambaia', planta: 'Planta', lirio: 'Lírio', savana: 'Savana', rio: 'Rio',
    folhas: 'Folhas', seca: 'Árvores secas', lago: 'Lago', faixas: 'Faixas', prensada: 'Folha prensada', lanterna: 'Facho de lanterna',
    acampamento: 'Acampamento', canoa: 'Canoa', rede: 'Rede na mata', corda: 'Corda', visor: 'Visor da câmera', tarja: 'Tarja de dados',
    leds: 'LEDs', pir: 'Zonas do sensor', camuflagem: 'Camuflagem', sd: 'Contatos do cartão', correia: 'Correia na árvore',
    noturna: 'Visão noturna', binoculo: 'Vista do binóculo', mapa: 'Curvas de nível' },
  extra: { '': 'Nenhum', chevrons: 'Setas na ponta', cantos: 'Cantos de visor', risco: 'Risco embaixo', sublinhado: 'Sublinhado',
    barra: 'Barra e ponto', pautas: 'Pautas de caderno', listras: 'Listras', barbante: 'Barbante' },
  selo: { 'circle|solid': 'Cheio', 'circle|dark': 'Escuro com aro', 'hex|dark': 'Hexágono', 'circle|anel': 'Só o aro',
    'circle|carimbo': 'Carimbo', 'hex|colmeia': 'Colmeia', 'circle|solid|folhas': 'Cheio com folhas', '|nenhum': 'Sem selo' },
  fonte: { 'Lato Black': 'Lato Black', 'Inter B': 'Inter Bold', 'DejaVu Sans B': 'DejaVu Sans Bold', 'DejaVu Serif B': 'DejaVu Serif Bold',
    'STIX B': 'STIX Bold', 'Segoe UI Italic': 'Segoe UI Italic', 'Inter SBI': 'Inter Italic', 'Inter BI': 'Inter Bold Italic',
    'DejaVu Serif I': 'DejaVu Serif Italic', 'DejaVu Sans I': 'DejaVu Sans Oblique', 'STIX I': 'STIX Italic' },
  entrada: { abre: 'Painel abre da esquerda', sobe: 'Sobe de baixo', surge: 'Surge crescendo' },
};
const chaveSelo = (m) => [m.forma || '', m.estilo, m.folhas ? 'folhas' : ''].filter((x, i) => i < 2 || x).join('|');
const seloDe = (k) => { const [forma, estilo, f] = k.split('|'); const m = { estilo }; if (forma) m.forma = forma; if (f) m.folhas = true; return m; };
const copia = (o) => JSON.parse(JSON.stringify(o));

// linhas do tempo: a dos temas é da Anime.js (ms), a do Carimbo é do GSAP (s)
const ehGsap = (tl) => tl && typeof tl.totalDuration === 'function';
const vaiPara = (tl, s) => (ehGsap(tl) ? tl.seek(s, false) : tl.seek(s * 1000));
const para = (tl) => { if (!tl) return; if (ehGsap(tl)) tl.kill(); else tl.pause(); };

// motor dos temas (script comum, globais TEMAS/construir/PALETAS), Anime.js, gerador de peças e fontes — carregados uma vez.
// O GSAP (da internet) só para o Carimbo; sem internet, os temas novos funcionam do mesmo jeito.
function carregaMotor() {
  if (MOTOR) return MOTOR;
  const script = (src) => new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  // o CSS do motor (com as @font-face) carregado antes de pedir as fontes: senão o pedido volta vazio e as miniaturas
  // são medidas com a letra errada
  const css = new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'hf/temas-motor.css'; l.onload = l.onerror = ok; document.head.appendChild(l); });
  MOTOR = css.then(() => (window.anime ? null : script('hf/anime.umd.min.js')))
    .then(() => script('hf/temas-motor.js'))
    .then(() => script('static/gerador-temas.js'))
    .then(() => (TEMAS.some((x) => x.tipo === 'e6') && !window.gsap ? script('https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js').catch(() => {}) : null))
    .then(() => Promise.all(['900 56px "Lato Black"', '600 17px "Inter SB"', '500 30px "Inter M"', 'italic 31px "Segoe UI Italic"',
      ...['Inter B', 'Inter SBI', 'Inter BI', 'DejaVu Sans B', 'DejaVu Serif B', 'DejaVu Serif I', 'DejaVu Sans I', 'STIX I', 'STIX B'].map((f) => `40px "${f}"`)]
      .map((f) => document.fonts.load(f).catch(() => {}))))
    .then(() => {
      let g = 'Padrão';
      TEMAS.forEach((x) => { if (x.grupo) g = x.grupo; x._g = x.tipo === 'e6' ? 'Padrão' : g; });
    })
    .catch((e) => { MOTOR = null; throw e; });
  return MOTOR;
}

const base = () => TEMAS.find((x) => x.id === P.tema) || TEMAS[0];
const carimbo = () => base().tipo === 'e6';
// peças de um tema (o que o "Personalize" troca); as do usuário vão por cima das do tema escolhido
const pecasDe = (x) => { const p = { forma: x.forma, borda: x.borda, med: copia(x.med), icone: x.icone, deco: x.deco }; for (const k of ['extra', 'tinta', 'spTxt']) if (x[k]) p[k] = x[k]; return p; };
const pecasAtuais = () => P.pecas || pecasDe(base());
const comPecas = (x, p) => ({ ...x, extra: undefined, tinta: undefined, spTxt: undefined, ...p });
const tema = () => (carimbo() || !P.pecas ? base() : comPecas(base(), P.pecas));
// o Carimbo é a etiqueta original do canal: cores e tamanho fixos (04/12/2026)
const coresDe = (x) => (x.tipo !== 'e6' && x.id === P.tema && P.cores ? P.cores : { ...x.cores });
const extras = () => (carimbo() ? { ...EXTRAS } : { escala: P.escala, fonteNome: P.fonteNome, fonteSci: P.fonteSci, vel: P.vel, entrada: P.entrada, barra: P.barra });
// etiqueta de exemplo no idioma do vídeo (o servidor manda nome, aba e selo traduzidos, como saem na conversão)
const EX = () => INFO.exemplo || { nome: 'Puma', sci: 'Puma concolor', iucn: 'LC', spLbl: 'SPECIES', iucnLbl: 'LEAST CONCERN', dia: 'NEXT DAY' };
function cfgDe(x, estilo = P.estilo, cores = coresDe(x), ex = extras()) {
  const e = EX();
  return { ...cores, estilo, nome: e.nome, sci: e.sci, iucn: e.iucn, spLbl: e.spLbl, iucnLbl: e.iucnLbl, iucnCor: false, dur: 5.5,
    barra: x.tipo === 'e6' ? false : ex.barra, fonteNome: ex.fonteNome, fonteSci: ex.fonteSci, vel: ex.vel, entrada: ex.entrada };
}
const fundo = () => (INFO.fundos.includes(P.fundo === 'noite' ? 2 : 1) ? `<img src="hf/fundo-${P.fundo === 'noite' ? 2 : 1}" alt="">` : '');

// ---------- desfazer (até 40 passos) ----------
const ESTADO = ['tema', 'pecas', 'estilo', 'cores', 'escala', 'fonteNome', 'fonteSci', 'vel', 'entrada', 'barra'];
function lembra() { P.hist.push(copia(Object.fromEntries(ESTADO.map((k) => [k, P[k]])))); if (P.hist.length > 40) P.hist.shift(); }
function desfaz() { const h = P.hist.pop(); if (!h) return; Object.assign(P, h); tudo(); }

const MC_PALETA = ['#ffffff', '#f2f2ee', '#c9ccc8', '#8d928e', '#3a3f3b', '#000000',
  '#ffe14d', '#f2b024', '#ff8a00', '#ff4d3d', '#ff6fa5', '#b455ff',
  '#4d7cff', '#27c4ff', '#2ee6c3', '#3ddc6a', '#a6e22e', '#d9a066'];   // paleta da marca do canal (19/12/2026)
function esqueleto() {
  byId('telaVisual').innerHTML = `
    <div class="cab"><div><h1>${t('Etiquetas e cores')}</h1>
      <p class="sub">${t('Escolha como a etiqueta das espécies e os avisos aparecem nos seus vídeos. <b>O tema escolhido vale para todos os vídeos</b> que você converter daqui para frente. Você pode voltar aqui e trocar quando quiser, pelo botão <b>🎨 Etiquetas e cores</b> no topo.')}</p></div></div>
    <div class="vz-boasvindas" id="vzBoas" hidden><span style="font-size:22px">👋</span>
      <div>${INFO.pacote ? t('<b>Primeira vez aqui?</b> Escolha um tema abaixo, ou continue com o <b>Mapa da trilha</b>, o visual que já vem escolhido. Esta tela só abre sozinha uma vez.') : t('<b>Primeira vez aqui?</b> Escolha um tema abaixo, ou continue com o <b>Carimbo</b>, o visual de hoje. Esta tela só abre sozinha uma vez.')}</div>
      <button class="btn peq" id="vzEntendi" style="margin-left:auto">${t('Entendi')}</button></div>
    <div class="vz-topo">
      <div>
        <div class="vz-previa" id="vzPrevia"><span class="vz-rotulo selo amb">${t('Prévia · como vai aparecer no vídeo')}</span><div class="vz-palco" id="vzPalco"></div></div>
        <div class="vz-ctrl">
          <button class="btn peq" id="vzDeNovo">↺ ${t('Ver de novo')}</button><span class="vz-sep"></span>
          <button class="btn peq" data-fundo="dia">☀ ${t('Dia')}</button><button class="btn peq" data-fundo="noite">☾ ${t('Noite')}</button><span class="vz-sep"></span>
          <label class="chk"><input type="checkbox" id="vzResto"> ${t('Mostrar contador, aviso de dia e temperatura')}</label>
        </div>
        <div class="painel" style="margin:12px 0 0">
          <div class="tit"><div><h2>${t('Cores do tema')}</h2><p>${t('As cores do tema vão para a etiqueta, o contador, os avisos, a ficha e o encerramento.')}</p></div>
            <button class="btn peq" id="vzRestaurar">${t('Voltar às cores do tema')}</button></div>
          <div class="vz-paletas" id="vzPaletas"></div>
          <div class="vz-cores">
            <label class="vz-cor"><input type="color" id="vzAcc"> ${t('Destaque')}</label>
            <label class="vz-cor" id="vzLAcc2"><input type="color" id="vzAcc2"> <span id="vzRotAcc2"></span></label>
            <label class="vz-cor"><input type="color" id="vzPanel"> ${t('Fundo do painel')}</label>
            <label class="vz-cor">${t('Transparência')} <input type="range" id="vzAlpha" min="0.3" max="1" step="0.01"></label>
          </div>
          <div class="vz-fixo" id="vzFixoCor" hidden>🔒 ${t('O Carimbo é a etiqueta original do canal: as cores ficam as de sempre. Para mudar as cores, escolha outro tema.')}</div>
          <div class="vz-aviso" id="vzContraste" hidden>⚠ ${t('Com esse fundo, o texto pode ficar difícil de ler no vídeo. Escureça o fundo ou aumente a transparência.')}</div>
        </div>
        <div class="painel" style="margin:12px 0 0">
          <div class="tit"><div><h2>${t('Marca do canal no vídeo')}</h2><p>${t('O nome ou o logotipo do seu canal no canto de baixo, à direita, logo acima da faixa de data e hora da câmera. Aparece do 1º ao último registro; fica fora da abertura e do encerramento.')}</p></div></div>
          <label class="chk"><input type="checkbox" id="mcAtiva"> ${t('Mostrar o nome ou o logotipo do canal no vídeo')}</label>
          <div id="mcCampos" class="vz-mc" hidden>
            <div class="vz-mc-tipos">
              <label class="chk"><input type="radio" name="mcTipo" value="texto"> ${t('Nome do canal')}</label>
              <label class="chk"><input type="radio" name="mcTipo" value="logo"> ${t('Logotipo')}</label>
            </div>
            <div id="mcTexto" class="vz-mc-linha">
              <input class="campo" id="mcNome" maxlength="60" placeholder="@meucanal">
              <label class="vz-cor">${t('Tamanho da letra')} <input type="range" id="mcFonte" min="14" max="90" step="1"></label>
              <label class="chk"><input type="checkbox" id="mcNegrito"> <b>${t('Negrito')}</b></label>
              <label class="chk"><input type="checkbox" id="mcItalico"> <i>${t('Itálico')}</i></label>
              <span class="vz-pal-wrap">
                <button type="button" class="btn peq vz-pal-btn" id="mcCorBtn"><i class="vz-sw-am" id="mcCorAm"></i> ${t('Cor do texto')}</button>
                <div class="vz-pal" id="mcPal" hidden>
                  ${MC_PALETA.map((c) => `<button type="button" class="vz-sw" data-c="${c}" style="background:${c}" title="${c}" aria-label="${c}"></button>`).join('')}
                  <label class="vz-sw-outra">${t('Outra cor…')} <input type="color" id="mcCorLivre"></label>
                </div>
              </span>
            </div>
            <div id="mcLogo" class="vz-mc-linha">
              <span class="vz-mc-logo"><img id="mcLogoImg" alt=""></span>
              <button class="btn peq" id="mcEscolher">${t('Escolher imagem…')}</button>
              <button class="btn peq" id="mcFundo" hidden>${t('Tirar o fundo do logo')}</button>
              <input type="file" id="mcArq" accept="image/png,image/jpeg,image/webp" hidden>
              <label class="vz-cor">${t('Tamanho do logo')} <input type="range" id="mcLarg" min="40" max="480" step="2"></label>
            </div>
            <div class="vz-mc-linha">
              <label class="vz-cor">${t('Transparência')} <input type="range" id="mcAlpha" min="0.15" max="1" step="0.01"></label>
              <label class="vz-cor">${t('Sombra')} <input type="range" id="mcSombra" min="0" max="100" step="1"></label>
              <label class="chk"><input type="checkbox" id="mcShorts"> ${t('Também nos Shorts (no alto, à direita)')}</label>
            </div>
            <div class="vz-aviso" id="mcFalta" hidden>⚠ <span id="mcFaltaTxt"></span></div>
          </div>
        </div>
      </div>
      <div class="vz-lado">
        <div class="painel" style="margin:0">
          <div class="tit"><div><h2>${t('Tamanho da etiqueta')}</h2><p>${t('Compare os dois no mesmo tamanho do vídeo. Vale para todos os temas.')}</p></div></div>
          <div class="vz-opcoes" id="vzTamanhos">
            <div class="vz-opcao" data-v="mini"><div class="vz-cena-tam"><div class="vz-cena"></div></div>
              <div class="vz-txt-op"><b>${t('Minimalista')}</b> <span class="selo ok">${t('Recomendado')}</span><span class="vz-medida"></span><br><small>${t('Ocupa pouco espaço e deixa o animal à vista.')}</small></div></div>
            <div class="vz-opcao" data-v="completo"><div class="vz-cena-tam"><div class="vz-cena"></div></div>
              <div class="vz-txt-op"><b>${t('Completo')}</b><span class="vz-medida"></span><br><small>${t('Maior, com mais detalhe no desenho.')}</small></div></div>
          </div>
          <div class="vz-tam" id="vzTamCaixa">
            <div class="vz-tam-cab"><span>${t('Tamanho no vídeo')}</span> <b id="vzTamV">100%</b></div>
            <div class="vz-tam-trilho"><div class="vz-tam-pontos" id="vzTamPontos"></div><input type="range" id="vzTam" min="60" max="150" step="1" value="100"></div>
            <div class="vz-tam-nomes" id="vzTamNomes"></div>
          </div>
          <p class="mut small" style="margin:8px 0 0">${t('Escolha aqui primeiro: os temas abaixo aparecem no tamanho escolhido.')}</p>
          <div class="vz-fixo" id="vzFixoTam" hidden>🔒 ${t('O Carimbo tem um tamanho só, o original do canal. O tamanho escolhido aqui vale para os outros temas.')}</div>
        </div>
        <div class="painel" style="margin:0">
          <span class="selo ok">✓ ${t('Escolhido')}</span>
          <div class="vz-nome" id="vzNome"></div><div class="mut small" id="vzSub"></div><div class="vz-amostras" id="vzAmostras"></div>
          <div class="vz-bloco">
            <details><summary>${t('O que muda com o tema')}</summary><ul>
              <li>${t('Etiqueta com o nome da espécie')}</li><li>${t('Contador ● REC e aviso "NEXT DAY / 7 DAYS LATER"')}</li>
              <li>${t('Painel de temperatura e lua')}</li><li>${t('Ficha ecológica e encerramento')}</li><li>${t('Final dos Shorts (na cor do tema)')}</li></ul></details>
            <details><summary>${t('O que não muda')}</summary><ul>
              <li>${t('O vídeo, a cor original da câmera e o som')}</li><li>${t('A capa, no estilo do canal')}</li><li>${t('Os vídeos que você já converteu')}</li></ul></details>
          </div>
        </div>
      </div>
    </div>
    <div class="painel" style="margin-top:16px">
      <div class="tit"><div><h2>${t('Escolha o tema')}</h2><p>${INFO.pacote ? t('São {n} temas em {g} grupos. Clique num tema para ver na prévia.', { n: TEMAS.length, g: new Set(TEMAS.map((x) => x._g)).size }) : t('São 31 temas em 5 grupos. Clique num tema para ver na prévia. O Carimbo é o visual de hoje.')}</p></div></div>
      <div class="vz-abas" id="vzAbas"></div>
      <div class="vz-grade" id="vzGrade"></div>
      <details class="vz-fino" id="vzFino">
        <summary>${t('Ajuste fino')} <small>${t('velocidade, borda, detalhe, fontes, entrada e barra de tempo')}</small></summary>
        <div class="vz-fixo" id="vzFixoFino" hidden>🔒 ${t('O Carimbo é a etiqueta original do canal e fica sempre igual. Para ajustar, escolha outro tema.')}</div>
        <div class="vz-ajustes" id="vzAjustes"></div>
      </details>
    </div>
    <div class="painel vz-criar fechado" id="vzCriar">
      <div class="tit vz-abre" id="vzCriarAbre" role="button" tabindex="0">
        <div><h2><span class="seta">▸</span> ${t('🧩 Personalize peça por peça')}</h2>
        <p>${t('Monte o seu tema misturando peças dos 30 temas. Cada miniatura já mostra a etiqueta com aquela troca, nas suas cores e no seu tamanho: clique para usar. A prévia lá em cima muda na hora.')}</p></div>
        <span class="faint small so-fechado">${t('clique para abrir')}</span></div>
      <div class="vz-criar-corpo">
        <div class="vz-fixo" id="vzFixoPecas" hidden>🔒 ${t('O Carimbo é a etiqueta original do canal e fica sempre igual. Para personalizar, escolha outro tema.')}</div>
        <div class="linha" style="margin-bottom:6px">
          <button class="btn fantasma peq" id="vzVoltar">↶ ${t('Desfazer')}</button>
          <button class="btn peq" id="vzSurpresa">🎲 ${t('Surpreenda-me')}</button>
        </div>
        <div id="vzPecas"></div>
      </div>
    </div>
    <footer class="acoes vz-acoes"><div class="in">
      <div class="status">${t('Vale para os <b>próximos vídeos</b>; os que já estão prontos não mudam. Na 1ª conversão com um tema novo, as etiquetas são preparadas — leva alguns minutos a mais, só nessa vez.')}</div>
      <button class="btn fantasma" id="vzCancelar">${t('Cancelar')}</button>
      <button class="btn prim" id="vzUsar">${t('Usar este visual em todos os vídeos')}</button>
    </div></footer>`;
  byId('vzEntendi').onclick = () => { byId('vzBoas').hidden = true; };
  byId('vzDeNovo').onclick = () => { tPrev = 0; };
  $$('#telaVisual [data-fundo]').forEach((b) => (b.onclick = () => { P.fundo = b.dataset.fundo; desenhaLado(); montaPrevia(); }));
  byId('vzResto').onchange = (e) => { P.resto = e.target.checked; montaPrevia(); };
  const muda = (k, v) => {
    if (!muda.lembrou) { lembra(); muda.lembrou = true; }
    P.cores = { ...coresDe(base()), [k]: v };
    if (k === 'panel' && P.pecas) ajustaPecas();
    desenhaLado(); montaPrevia(); clearTimeout(muda.t); muda.t = setTimeout(() => { muda.lembrou = false; montaGrade(); montaPecas(); }, 250);
  };
  byId('vzAcc').oninput = (e) => muda('acc', e.target.value);
  byId('vzAcc2').oninput = (e) => muda('acc2', e.target.value);
  byId('vzPanel').oninput = (e) => muda('panel', e.target.value);
  byId('vzAlpha').oninput = (e) => muda('alpha', +e.target.value);
  byId('vzRestaurar').onclick = () => { lembra(); P.cores = null; if (P.pecas) ajustaPecas(); tudo(); };
  byId('vzPaletas').innerHTML = PALETAS.map((p, i) => `<button data-i="${i}" title="${esc(t(p.nome))}"><i><b style="background:${p.acc}"></b><b style="background:${p.acc2}"></b></i>${esc(t(p.nome))}</button>`).join('');
  $$('#vzPaletas button').forEach((b) => (b.onclick = () => { lembra(); const p = PALETAS[+b.dataset.i]; P.cores = { ...coresDe(base()), acc: p.acc, acc2: p.acc2 }; tudo(); }));
  $$('#vzTamanhos .vz-opcao').forEach((o) => (o.onclick = () => { if (P.estilo !== o.dataset.v) lembra(); P.estilo = o.dataset.v; tudo(); }));
  ligaTamanho();
  const abreCriar = () => { const c = byId('vzCriar'); c.classList.toggle('fechado'); montaPecas(); };
  byId('vzCriarAbre').onclick = abreCriar;
  byId('vzCriarAbre').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abreCriar(); } };
  byId('vzVoltar').onclick = desfaz;
  byId('vzSurpresa').onclick = surpresa;
  ligaMarca();
  byId('vzCancelar').onclick = () => { post('/api/visual', {}).catch(() => {}); fecha(); };
  byId('vzUsar').onclick = usar;
}

// peças coerentes com as cores (papel claro = letra escura…), como no WildTag Studio
function ajustaPecas() {
  const d = { pecas: copia(pecasAtuais()), ajustes: { ...coresDe(base()) } };
  corrige(d, true);
  P.pecas = JSON.stringify(d.pecas) === JSON.stringify(pecasDe(base())) ? null : d.pecas;
}

// ---------- prévia (palco 1920×1080 reduzido para no máximo 854×480) ----------
function montaPrevia() {
  const palco = byId('vzPalco'), x = tema(), c = coresDe(base());
  palco.innerHTML = fundo();
  palco.style.setProperty('--acc', c.acc); palco.style.setProperty('--pn', rgba(c.panel, Math.min(c.alpha, 0.78)));
  if (P.resto) palco.insertAdjacentHTML('beforeend', `<div class="resto">
    <div id="rec"><div class="dot"></div><div class="lbl">REC</div><div class="n">08</div><div class="tot">/ 21</div></div>
    <div id="cond"><span>16°C</span><b>·</b><span>61°F</span></div>
    <div id="dias"><div class="hl"></div><div class="pill">${esc(EX().dia)}</div><div class="hl"></div></div></div>`);
  const slot = document.createElement('div'); slot.className = 'slot'; palco.appendChild(slot);
  para(linhaPrev); linhaPrev = null;
  try {
    const { el, linha } = construir(x, cfgDe(x)); slot.appendChild(el);
    const grande = x.tipo === 'e6', k = grande ? 1 : extras().escala;
    slot.style.cssText = `left:${grande ? 70 : Math.round(52 * k)}px;bottom:${grande ? 96 : Math.round(70 * k)}px;transform:scale(${Math.min(k, 1750 / Math.max(el.offsetWidth, 1))})`;
    linhaPrev = linha(); if (ehGsap(linhaPrev)) linhaPrev.pause();
  } catch (e) { slot.textContent = '⚠ ' + e.message; }
  tPrev = 0; ajusta(); desenhaMarca();
}

// ---------- marca do canal (05/12/2026): mesma conta do kit (px de um vídeo 1080p; acima da tarja) ----------
function mcRgb(hex) { return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); }
function mcEscura(hex) {   // luminância relativa < 0,12 (a mesma conta do kit): só preto e cinzas bem escuros ganham sombra clara
  const [r, g, b] = mcRgb(hex).map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.12;
}   // igual ao kit: letra escura = sombra clara
function mcSombraCss(M) {   // text-shadow da prévia, com a mesma força do kit (sombra 0–100; 78 = o visual de sempre)
  const s = Math.max(0, Math.min(100, M.sombra)) / 100; if (s <= 0) return 'none';
  const c = mcEscura(M.cor) ? '245,245,240' : '8,10,9', g = mcEscura(M.cor) ? '255,255,255' : '0,0,0';
  return `0 0 1px rgb(${c}), 0 0 2px rgb(${c}), 0 0 3px rgb(${c}), 0 2px 8px rgba(${g},${Math.min(1, .85 * s / .78).toFixed(2)}), 0 0 16px rgba(${g},${Math.min(1, .55 * s / .78).toFixed(2)})`;
}
function marcaPronta() { return M.ativa && (M.tipo === 'logo' ? !!INFO.marca_logo : !!M.texto.trim()); }
function desenhaMarca() {
  const palco = byId('vzPalco'); if (!palco || !M) return;
  let el = palco.querySelector('.vz-marca'); if (el) el.remove();
  if (!marcaPronta()) return;
  const livre = (INFO.marca_livre || {})[P.fundo === 'noite' ? '2' : '1'] || 0.958;
  el = document.createElement('div'); el.className = 'vz-marca';
  el.style.cssText = `right:34px;bottom:${Math.round((1 - livre) * 1080 + 14)}px;opacity:${M.alpha}`;
  if (M.tipo === 'logo') el.innerHTML = `<img src="${esc(INFO.marca_logo)}" alt="" style="width:${M.logo_larg}px;filter:${M.sombra > 0 ? `drop-shadow(0 2px 4px rgba(0,0,0,${Math.min(1, .55 * M.sombra / 78).toFixed(2)}))` : 'none'}">`;
  else {
    el.textContent = M.texto.trim(); el.style.fontSize = M.fonte + 'px';
    el.style.color = M.cor; el.style.textShadow = mcSombraCss(M);
    el.style.fontWeight = M.negrito ? 700 : 600; el.style.fontStyle = M.italico ? 'italic' : 'normal';   // as mesmas fontes Inter do kit
  }
  palco.appendChild(el);
}
function mostraMarca() {
  byId('mcAtiva').checked = M.ativa; byId('mcCampos').hidden = !M.ativa;
  $$('#telaVisual input[name=mcTipo]').forEach((r) => (r.checked = r.value === M.tipo));
  byId('mcTexto').hidden = M.tipo !== 'texto'; byId('mcLogo').hidden = M.tipo !== 'logo';
  byId('mcNome').value = M.texto; byId('mcFonte').value = M.fonte; byId('mcNegrito').checked = !!M.negrito; byId('mcItalico').checked = !!M.italico; byId('mcLarg').value = M.logo_larg;
  byId('mcAlpha').value = M.alpha; byId('mcShorts').checked = M.shorts;
  byId('mcSombra').value = M.sombra; byId('mcCorAm').style.background = M.cor; byId('mcCorLivre').value = M.cor;
  const img = byId('mcLogoImg'); img.hidden = !INFO.marca_logo; if (INFO.marca_logo) img.src = INFO.marca_logo;
  byId('mcFundo').hidden = !MC_FOTO;
  const falta = M.ativa && !marcaPronta();
  byId('mcFalta').hidden = !falta;
  byId('mcFaltaTxt').textContent = M.tipo === 'logo' ? t('Escolha a imagem do logotipo — sem ela, nada aparece no vídeo.') : t('Escreva o nome do canal — sem ele, nada aparece no vídeo.');
  desenhaMarca();
}
async function enviaLogo(recorte) {
  try {
    byId('mcEscolher').disabled = byId('mcFundo').disabled = true;
    const r = await post('/api/marca/logo', { foto: MC_FOTO, recorte });
    INFO.marca_logo = r.marca_logo; mostraMarca();
  } catch (e) { toast(e.message, 'err'); } finally { byId('mcEscolher').disabled = byId('mcFundo').disabled = false; }
}
function ligaMarca() {
  const muda = (k, v) => { M[k] = v; mostraMarca(); };
  byId('mcAtiva').onchange = (e) => muda('ativa', e.target.checked);
  $$('#telaVisual input[name=mcTipo]').forEach((r) => (r.onchange = () => muda('tipo', r.value)));
  byId('mcNome').oninput = (e) => { M.texto = e.target.value; byId('mcFalta').hidden = !(M.ativa && !marcaPronta()); desenhaMarca(); };
  byId('mcFonte').oninput = (e) => muda('fonte', +e.target.value);
  byId('mcNegrito').onchange = (e) => muda('negrito', e.target.checked);
  byId('mcItalico').onchange = (e) => muda('italico', e.target.checked);
  byId('mcLarg').oninput = (e) => muda('logo_larg', +e.target.value);
  byId('mcAlpha').oninput = (e) => muda('alpha', +e.target.value);
  byId('mcShorts').onchange = (e) => muda('shorts', e.target.checked);
  byId('mcSombra').oninput = (e) => muda('sombra', +e.target.value);
  byId('mcCorBtn').onclick = (e) => { e.stopPropagation(); byId('mcPal').hidden = !byId('mcPal').hidden; };   // paleta: abre e fecha no botão
  $$('#mcPal .vz-sw').forEach((b) => (b.onclick = () => { byId('mcPal').hidden = true; muda('cor', b.dataset.c); }));
  byId('mcCorLivre').oninput = (e) => muda('cor', e.target.value);
  byId('mcPal').onclick = (e) => e.stopPropagation();
  document.addEventListener('click', () => { const p = byId('mcPal'); if (p) p.hidden = true; });   // clicar fora fecha a paleta
  byId('mcEscolher').onclick = () => byId('mcArq').click();
  byId('mcArq').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader(); rd.onload = () => { MC_FOTO = rd.result; enviaLogo('nenhum'); }; rd.readAsDataURL(f);
    e.target.value = '';
  };
  byId('mcFundo').onclick = () => enviaLogo('auto');
  mostraMarca();
}
function ajusta() { const p = byId('vzPrevia'); if (p) byId('vzPalco').style.transform = `scale(${p.clientWidth / 1920})`; }
function quadro(ts) {
  if (!aberta) { animando = false; return; }
  const dt = Math.min(0.1, (ts - ultimo) / 1000 || 0); ultimo = ts; tPrev += dt; if (tPrev > 6.6) tPrev = 0;
  if (linhaPrev) vaiPara(linhaPrev, Math.min(tPrev, 5.5));
  requestAnimationFrame(quadro);
}

// miniatura parada no meio da animação
function miniatura(cena, x, cfg) {
  const slot = document.createElement('div'); slot.className = 'slot'; cena.appendChild(slot);
  const { el, linha } = construir(x, cfg); slot.appendChild(el);
  const tl = linha(); if (ehGsap(tl)) tl.pause(); vaiPara(tl, 3.2);
  return { el, slot };
}

// ---------- tamanho: o mesmo pedaço do quadro 1080p, na MESMA escala nos dois, com o vídeo atrás ----------
function montaTamanhos() {
  const x = carimbo() ? TEMAS.find((y) => y.tipo !== 'e6') : tema();   // o Carimbo não muda de tamanho: compara num tema novo
  const cores = carimbo() ? { ...x.cores } : coresDe(base());
  $$('#vzTamanhos .vz-opcao').forEach((o) => {
    o.classList.toggle('on', o.dataset.v === P.estilo);
    const cena = o.querySelector('.vz-cena'), caixa = o.querySelector('.vz-cena-tam');
    cena.innerHTML = fundo();
    const { el, slot } = miniatura(cena, x, cfgDe(x, o.dataset.v, cores));
    slot.style.cssText = 'left:52px;bottom:70px;transform:scale(1)';
    const k = caixa.clientWidth / 1300; cena.style.transform = `scale(${k})`; caixa.style.height = Math.round(330 * k) + 'px';
    o._slot = slot; o._w = el.offsetWidth;
  });
  ajustaTamanhos(); montaTamanhoBarra();
}
// os dois cartões acompanham o tamanho escolhido, sem redesenhar a etiqueta
function ajustaTamanhos() {
  const e = carimbo() ? 1 : P.escala;
  $$('#vzTamanhos .vz-opcao').forEach((o) => {
    if (!o._slot) return;
    o._slot.style.transform = `scale(${e})`;
    o.querySelector('.vz-medida').textContent = t('~{p}% da largura', { p: Math.round(o._w * e / 19.2) });
  });
}
// "Tamanho no vídeo": barra de 60% a 150% com 3 pontos prontos; perto de um ponto, a barra "gruda" nele
const TAM_PONTOS = [[70, 'Pequeno'], [100, 'Médio'], [130, 'Grande']], TAM_MIN = 60, TAM_MAX = 150, TAM_IMA = 3;
const posTam = (v) => { const p = (v - TAM_MIN) / (TAM_MAX - TAM_MIN); return `calc(${(p * 100).toFixed(2)}% + ${((0.5 - p) * 16).toFixed(1)}px)`; };
function ligaTamanho() {
  byId('vzTamPontos').innerHTML = TAM_PONTOS.map(([v]) => `<i data-e="${v}" style="left:${posTam(v)}"></i>`).join('');
  byId('vzTamNomes').innerHTML = TAM_PONTOS.map(([v, n]) => `<button data-e="${v}" style="left:${posTam(v)}">${esc(t(n))}</button>`).join('');
  $$('#vzTamNomes button').forEach((b) => (b.onclick = () => { lembra(); trocaTamanho(+b.dataset.e); }));
  const bar = byId('vzTam');
  bar.onpointerdown = () => { if (!bar._lembrou) { lembra(); bar._lembrou = true; } };
  bar.oninput = () => { let v = +bar.value; const p = TAM_PONTOS.find(([x]) => Math.abs(v - x) <= TAM_IMA); if (p) v = p[0]; trocaTamanho(v); };
  bar.onchange = () => { bar._lembrou = false; };
}
function montaTamanhoBarra() {
  const v = Math.round((carimbo() ? 1 : P.escala) * 100);
  byId('vzTam').value = v; byId('vzTamV').textContent = v + '%';
  $$('#vzTamCaixa [data-e]').forEach((e) => e.classList.toggle('on', +e.dataset.e === v));
  byId('vzTamCaixa').classList.toggle('vz-off', carimbo());
  byId('vzTam').disabled = carimbo();
}
function trocaTamanho(v) {
  P.escala = Math.max(TAM_MIN, Math.min(TAM_MAX, v)) / 100;
  montaTamanhoBarra(); ajustaTamanhos();
  clearTimeout(trocaTamanho.t); trocaTamanho.t = setTimeout(montaPrevia, 30);   // a prévia refaz no máximo ~30 vezes por segundo
}

// ---------- temas em abas, com miniaturas paradas no meio da animação ----------
function montaAbas() {
  byId('vzAbas').innerHTML = GRUPOS().filter(([v]) => TEMAS.some((x) => x._g === v)).map(([v, n]) => `<button class="vz-aba ${P.filtro === v ? 'on' : ''}" data-v="${esc(v)}">${esc(n)}<span class="q">${TEMAS.filter((x) => x._g === v).length}</span>${base()._g === v ? '<span class="pt">●</span>' : ''}</button>`).join('');
  $$('#vzAbas button').forEach((b) => (b.onclick = () => { P.filtro = b.dataset.v; montaAbas(); montaGrade(); }));
}
function escolheTema(id) {
  if (P.tema === id) return;
  lembra();
  P.tema = id; P.cores = null; P.pecas = null;
  for (const k of Object.keys(EXTRAS)) if (!MANTER.includes(k)) P[k] = EXTRAS[k];
  tudo();
}
function montaGrade() {
  const grade = byId('vzGrade'); grade.innerHTML = '';
  const med = [];
  TEMAS.filter((x) => x._g === P.filtro).forEach((x) => {
    const on = x.id === P.tema, mod = on && !!P.pecas;
    const card = document.createElement('div'); card.className = 'vz-cartao' + (on ? ' on' : '');
    card.innerHTML = `<div class="vz-mini"><div class="vz-cena"></div></div>
      <div class="b"><b>${esc(nomeTema(x))}${x.tipo === 'e6' ? ` <span class="selo amb">${t('padrão')}</span>` : ''}${on ? ` <span class="selo ok">✓ ${t('Escolhido')}</span>` : ''}</b><small>${esc(mod ? t('modificado') : t(x.sub))}</small></div>`;
    card.onclick = () => escolheTema(x.id);
    grade.appendChild(card);
    const cena = card.querySelector('.vz-cena');
    const ex = on ? extras() : { ...EXTRAS, ...Object.fromEntries(MANTER.map((k) => [k, P[k]])) };
    const { el, slot } = miniatura(cena, on ? tema() : x, cfgDe(x, P.estilo, coresDe(x), ex));
    med.push({ card, cena, slot, el, e6: x.tipo === 'e6' });
  });
  for (const m of med) {   // lê os tamanhos de uma vez e só depois escreve (um cálculo de página só)
    m.w = m.card.clientWidth; m.ew = m.el.offsetWidth; m.eh = m.el.offsetHeight;
  }
  for (const m of med) {
    const k = Math.min((m.w - 14) / m.ew, 54 / m.eh);
    m.slot.style.cssText = `left:7px;bottom:${m.e6 ? 12 : 6}px;transform:scale(1)`;
    m.cena.style.transform = `scale(${k})`; m.cena.style.top = `${62 - 300 * k}px`;
  }
}

// ---------- ajuste fino (no fim do quadro dos temas, recolhido) ----------
// cada linha: rótulo, valores, como aplicar e se o valor está em uso; só aparecem os valores que combinam com o resto
const TODAS = () => [
  { rot: 'Forma do painel', vals: PECAS.formas, nome: (v) => NOMES.forma[v] || v, usa: (p) => (v) => p.forma === v, aplica: (p, v) => { p.forma = v; }, peca: true },
  { rot: 'Borda', vals: Object.keys(NOMES.borda), nome: (v) => NOMES.borda[v], usa: (p) => (v) => p.borda === v, aplica: (p, v) => { p.borda = v; }, peca: true },
  { rot: 'Selo', vals: Object.keys(NOMES.selo), nome: (v) => NOMES.selo[v], usa: (p) => (v) => chaveSelo(p.med) === v, aplica: (p, v) => { p.med = seloDe(v); }, peca: true },
  { rot: 'Ícone do selo', vals: Object.keys(ICONES), nome: (v) => NOMES.icone[v] || v, usa: (p) => (v) => p.icone === v, aplica: (p, v) => { p.icone = v; }, peca: true },
  { rot: 'Desenho do painel', vals: ['nenhuma', ...Object.keys(DECO)], nome: (v) => NOMES.deco[v] || v, usa: (p) => (v) => p.deco === v, aplica: (p, v) => { p.deco = v; }, peca: true },
  { rot: 'Detalhe', vals: Object.keys(NOMES.extra), nome: (v) => NOMES.extra[v], usa: (p) => (v) => (p.extra || '') === v, aplica: (p, v) => { if (v) p.extra = v; else delete p.extra; }, peca: true },
];
const VISUAIS = ['Forma do painel', 'Selo', 'Ícone do selo', 'Desenho do painel'];
function valores(L) {
  const p0 = pecasAtuais(), cores = coresDe(base());
  return L.vals.filter((v) => {
    if (L.usa(p0)(v)) return true;
    const d = { pecas: copia(p0), ajustes: { ...cores } }; L.aplica(d.pecas, v); corrige(d, true); return L.usa(d.pecas)(v);
  });
}
function trocaPeca(L, v) {
  lembra();
  const d = { pecas: copia(pecasAtuais()), ajustes: { ...coresDe(base()) } };
  L.aplica(d.pecas, v); corrige(d, true);
  P.pecas = JSON.stringify(d.pecas) === JSON.stringify(pecasDe(base())) ? null : d.pecas;
  desenhaLado(); montaPrevia(); montaTamanhos(); montaGrade(); montaPecas(); montaAjustes();
}
const opts = (mapa, lista, atual) => lista.map((k) => `<option value="${esc(k)}"${k === atual ? ' selected' : ''}>${esc(t(mapa[k] || k))}</option>`).join('');
const nomeVel = (v) => (v < 0.9 ? t('lenta') : v > 1.15 ? t('rápida') : t('normal'));
function montaAjustes() {
  const fixo = carimbo();
  byId('vzFixoFino').hidden = !fixo;
  const caixa = byId('vzAjustes'); caixa.classList.toggle('vz-off', fixo);
  if (fixo) { caixa.innerHTML = ''; return; }
  const finos = TODAS().filter((L) => !VISUAIS.includes(L.rot)), p = pecasAtuais();
  caixa.innerHTML = `
    <div class="grupo">${esc(t('Animação'))}</div>
    <label>${esc(t('Velocidade'))} <span id="vzVelN">${esc(nomeVel(P.vel))}</span><input type="range" data-a="vel" min="0.6" max="1.6" step="0.05" value="${P.vel}"></label>
    <label>${esc(t('Entrada'))}<select data-a="entrada">${opts(NOMES.entrada, PECAS.entradas, P.entrada)}</select></label>
    <div class="grupo">${esc(t('Peças do desenho'))}</div>
    ${finos.map((L, i) => `<label>${esc(t(L.rot))}<select data-p="${i}">${valores(L).map((v) => `<option value="${esc(String(v))}"${L.usa(p)(v) ? ' selected' : ''}>${esc(t(L.nome(v)))}</option>`).join('')}</select></label>`).join('')}
    <div class="grupo">${esc(t('Letras'))}</div>
    <label>${esc(t('Fonte do nome'))}<select data-a="fonteNome">${opts(NOMES.fonte, PECAS.fontesNome, P.fonteNome)}</select></label>
    <label>${esc(t('Fonte do nome científico'))}<select data-a="fonteSci">${opts(NOMES.fonte, FONTES_SCI, P.fonteSci)}</select></label>
    <div class="grupo">${esc(t('Mostrar'))}</div>
    <label class="chk"><input type="checkbox" data-a="barra"${P.barra ? ' checked' : ''}> ${esc(t('Barra de tempo'))}</label>`;
  $$('#vzAjustes [data-a]').forEach((el) => {
    el.onpointerdown = () => { if (!el._lembrou) { lembra(); el._lembrou = true; } };
    el.oninput = () => {
      const k = el.dataset.a;
      if (el.type !== 'range') lembra();
      P[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
      if (k === 'vel') byId('vzVelN').textContent = nomeVel(P.vel);
      montaPrevia();
      clearTimeout(montaAjustes.t); montaAjustes.t = setTimeout(() => { montaTamanhos(); montaGrade(); montaPecas(); }, 250);
    };
    el.onchange = () => { el._lembrou = false; };
  });
  $$('#vzAjustes [data-p]').forEach((el) => (el.onchange = () => {
    const L = finos[+el.dataset.p], v = L.vals.find((x) => String(x) === el.value);
    trocaPeca(L, v);
  }));
}

// ---------- 🧩 personalize peça por peça (fim da página, recolhido) ----------
let ABERTAS = null;
function montaPecas() {
  const c = byId('vzCriar'), caixa = byId('vzPecas'), fixo = carimbo();
  byId('vzFixoPecas').hidden = !fixo;
  byId('vzSurpresa').disabled = false; byId('vzVoltar').disabled = !P.hist.length;
  caixa.innerHTML = '';
  if (c.classList.contains('fechado') || fixo) return;
  if (!ABERTAS) ABERTAS = new Set(JSON.parse(localStorage.getItem('etc-pecas-abertas') || '["Forma do painel","Selo","Ícone do selo"]'));
  const p = pecasAtuais();
  for (const L of TODAS().filter((x) => VISUAIS.includes(x.rot))) {
    const atual = L.vals.find((v) => L.usa(p)(v)), vals = valores(L), fora = L.vals.length - vals.length;
    const det = document.createElement('details');
    det.className = 'vz-pc-linha'; det.open = ABERTAS.has(L.rot);
    det.innerHTML = `<summary><b>${esc(t(L.rot))}</b> <span class="mut small">${esc(atual !== undefined ? t(L.nome(atual)) : '')}</span>
      <span class="faint small">· ${vals.length}</span>${fora ? ` <span class="faint small">· ${esc(fora === 1 ? t('1 não combina com esta forma') : t('{n} não combinam com esta forma', { n: fora }))}</span>` : ''}</summary><div class="vz-grade vz-pc-grade"></div>`;
    det.ontoggle = () => {
      if (det.open) ABERTAS.add(L.rot); else ABERTAS.delete(L.rot);
      localStorage.setItem('etc-pecas-abertas', JSON.stringify([...ABERTAS]));
      if (det.open && !det._feito) desenhaLinha(det, L, vals);
    };
    caixa.appendChild(det);
    if (det.open) desenhaLinha(det, L, vals);
  }
}
function desenhaLinha(det, L, vals) {
  det._feito = true;
  const grade = det.querySelector('.vz-pc-grade'), p0 = pecasAtuais(), cores = coresDe(base()), x0 = base();
  for (const v of vals) {
    const d = { pecas: copia(p0), ajustes: { ...cores } }; L.aplica(d.pecas, v); corrige(d, true);
    const on = L.usa(p0)(v);
    const card = document.createElement('div'); card.className = 'vz-cartao' + (on ? ' on' : '');
    card.innerHTML = `<div class="vz-mini"><div class="vz-cena"></div></div><div class="b"><b>${esc(t(L.nome(v)))}${on ? ' <span class="selo ok">✓</span>' : ''}</b></div>`;
    card.onclick = () => { if (!on) trocaPeca(L, v); };
    grade.appendChild(card);
    quandoVisivel(card, () => {
      const cena = card.querySelector('.vz-cena'), x = comPecas(x0, d.pecas);
      const { el, slot } = miniatura(cena, x, cfgDe(x, P.estilo, cores));
      return { card, cena, slot, el };
    });
  }
}
// cada miniatura custa ~45 ms: só as que estão na tela (ou perto), em fatias de ~30 ms, para o clique não travar
let FILA = [], FILA_RODANDO = false, OBS = null;
function quandoVisivel(card, desenha) {
  card._desenha = desenha;
  if (!OBS) OBS = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { OBS.unobserve(e.target); FILA.push(e.target); } rodaFila(); }, { rootMargin: '400px 0px' });
  OBS.observe(card);
}
function rodaFila() {
  if (FILA_RODANDO) return;
  FILA_RODANDO = true;
  const passo = () => {
    const t0 = performance.now(), med = [];
    while (FILA.length && performance.now() - t0 < 30) {
      const c = FILA.shift();
      if (!c.isConnected || !c._desenha) continue;
      try { med.push(c._desenha()); } catch (e) { console.error(e); }
      c._desenha = null;
    }
    const lidos = med.map((m) => ({ ...m, w: m.card.clientWidth, h: m.card.querySelector('.vz-mini').clientHeight || 92, ew: m.el.offsetWidth, eh: m.el.offsetHeight }));
    for (const m of lidos) {
      const k = Math.min((m.w - 14) / m.ew, (m.h - 8) / m.eh);
      m.slot.style.cssText = 'left:7px;bottom:6px;transform:scale(1)';
      m.cena.style.transform = `scale(${k})`; m.cena.style.top = `${m.h - 300 * k}px`;
    }
    if (FILA.length) setTimeout(passo, 0); else FILA_RODANDO = false;
  };
  setTimeout(passo, 0);
}
function surpresa() {
  lembra();
  const d = gerarOpcoes('', [], 1)[0], a = d.ajustes, x = TEMAS.find((y) => y.id === d.base);
  P.tema = d.base;
  P.cores = { acc: a.acc, acc2: a.acc2, panel: a.panel, alpha: a.alpha };
  P.pecas = JSON.stringify(d.pecas) === JSON.stringify(pecasDe(x)) ? null : d.pecas;
  P.fonteNome = PECAS.fontesNome.includes(a.fonteNome) ? a.fonteNome : EXTRAS.fonteNome;
  P.fonteSci = FONTES_SCI.includes(a.fonteSci) ? a.fonteSci : EXTRAS.fonteSci;
  P.entrada = a.entrada || 'abre';
  P.filtro = x._g;
  tudo();
}

// ---------- resumo e cores ----------
function lum(hex) { const [r, g, b] = hx(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function desenhaLado() {
  const x = base(), c = coresDe(x), fixo = x.tipo === 'e6';
  byId('vzNome').textContent = nomeTema(x) + (P.pecas && !fixo ? ' · ' + t('modificado') : '');
  byId('vzSub').textContent = t(x.sub) + ' · ' + (fixo ? t('tamanho e cores originais') : P.estilo === 'mini' ? t('minimalista') : t('completo'));
  byId('vzFixoCor').hidden = byId('vzFixoTam').hidden = !fixo;
  $$('#vzPaletas button, #telaVisual .vz-cores input, #vzRestaurar').forEach((e) => (e.disabled = fixo));
  byId('vzPaletas').classList.toggle('vz-off', fixo); byId('telaVisual').querySelector('.vz-cores').classList.toggle('vz-off', fixo);
  byId('vzAmostras').innerHTML = [c.acc, fixo ? null : c.acc2, c.panel].filter(Boolean).map((v) => `<i style="background:${v}"></i>`).join('');
  byId('vzAcc').value = c.acc; byId('vzAcc2').value = c.acc2; byId('vzPanel').value = c.panel; byId('vzAlpha').value = c.alpha;
  byId('vzLAcc2').hidden = fixo; byId('vzRotAcc2').textContent = t(x.rot2 || 'Segunda cor');
  // texto branco sobre painel claro e pouco transparente = difícil de ler (temas de papel têm letra escura)
  byId('vzContraste').hidden = !!tema().tinta || !(lum(c.panel) > 0.35 && c.alpha > 0.5);
  $$('#telaVisual [data-fundo]').forEach((b) => b.classList.toggle('on', b.dataset.fundo === P.fundo));
}
function tudo() { desenhaLado(); montaPrevia(); montaTamanhos(); montaAbas(); montaGrade(); montaAjustes(); montaPecas(); }

async function usar() {
  const x = base(), c = coresDe(x);
  const visual = { tema: x.id, estilo: P.estilo, acc: c.acc, acc2: c.acc2, panel: c.panel, alpha: c.alpha, ...extras() };
  if (P.pecas && x.tipo !== 'e6') visual.pecas = P.pecas;
  try {
    INFO = await post('/api/visual', { visual, marca: M });
    toast(t('Visual guardado: {nome} ({tam}). Vale para os próximos vídeos.', { nome: nomeTema(x), tam: x.tipo === 'e6' ? t('original') : P.estilo === 'mini' ? t('minimalista') : t('completo') }), 'ok');
    fecha();
  } catch (e) { toast(e.message, 'err'); }
}

addEventListener('resize', () => { if (!aberta) return; ajusta(); clearTimeout(ajusta.t); ajusta.t = setTimeout(montaTamanhos, 200); });

export async function abre() {
  try {
    INFO = await get('/api/visual');
    await carregaMotor();
  } catch (e) {
    toast(t('Não deu para abrir a prévia do visual.') + ' ' + (e && e.message ? e.message : ''), 'err', 8000);
    return;
  }
  const v = INFO.visual, b = TEMAS.find((x) => x.id === v.tema) || TEMAS[0];
  const iguais = ['acc', 'acc2', 'panel', 'alpha'].every((k) => String(b.cores[k]) === String(v[k]));
  P = { tema: b.id, estilo: v.estilo, cores: iguais ? null : { acc: v.acc, acc2: v.acc2, panel: v.panel, alpha: v.alpha },
    pecas: v.pecas && b.tipo !== 'e6' ? { ...pecasDe(b), ...v.pecas } : null,
    fundo: 'dia', resto: true, filtro: b.tipo === 'e6' ? 'Padrão' : b._g, hist: [] };
  for (const k of Object.keys(EXTRAS)) P[k] = v[k] !== undefined ? v[k] : EXTRAS[k];
  M = { ...INFO.marca }; MC_FOTO = '';
  aberta = true;
  esqueleto();
  byId('vzBoas').hidden = INFO.visto;
  byId('vzResto').checked = P.resto;
  document.body.classList.add('vz-aberto');
  $$('.tela').forEach((s) => s.classList.toggle('on', s.id === 'telaVisual'));
  window.scrollTo({ top: 0 });
  tudo();
  if (!animando) { animando = true; requestAnimationFrame(quadro); }
}

export function fecha() {
  aberta = false;
  para(linhaPrev); linhaPrev = null;
  document.body.classList.remove('vz-aberto');
  byId('telaVisual').innerHTML = '';
  $$('.tela').forEach((s) => s.classList.toggle('on', +s.dataset.tela === S.etapa));
  window.scrollTo({ top: 0 });
}

export const estaAberta = () => aberta;

// botão do topo; e na 1ª vez que o programa abre, a tela abre sozinha (uma vez só)
export function inicia(convertendo) {
  byId('btnVisual').onclick = () => (aberta ? fecha() : abre());
  get('/api/visual').then((i) => { if (!i.visto && !convertendo()) abre(); }).catch(() => {});
}
