// Motor das etiquetas temáticas (04/12/2026): temas, desenhos, montagem e animação.
// Usado pela tela "Visual do canal" do programa web e pelo render (etiqueta_tema.py, HyperFrames).
// 07/12/2026: correções e opções do WildTag Studio (fontes, velocidade, entrada, transparência no fundo inteiro,
// barra de tempo afastada do nome) e animação dos temas pela Anime.js (licença MIT, arquivo local: o render não
// precisa de internet). O Carimbo (tema "atual", construirE6) continua igual, com o GSAP de sempre.
/* =====================================================================================
   Temas. "cores" = padrão de cada tema; o usuário muda e fica guardado no navegador.
   acc = destaque (aba SPECIES, divisória, selo); acc2 = segunda cor (o rótulo diz para quê).
   ===================================================================================== */
const TEMAS = [
  { id: "bussola-palmeira", nome: "1 · Bússola e palmeira", sub: "borda dourada → verde", forma: "pill", borda: "grad",
    med: { forma: "circle", estilo: "solid" }, icone: "bussola", deco: "palmeira", rot2: "Folhagem e borda",
    cores: { acc: "#f2b51d", acc2: "#7dc242", panel: "#0a0c09", alpha: 0.9 } },
  { id: "bussola-chanfro", nome: "2 · Bússola e chanfro", sub: "todo dourado", forma: "chevron", borda: "acc", extra: "chevrons",
    med: { forma: "circle", estilo: "dark" }, icone: "bussola", deco: "planta", rot2: "Faixas da ponta",
    cores: { acc: "#e8a923", acc2: "#e8a923", panel: "#0b0b09", alpha: 0.9 } },
  { id: "folha-hexagono", nome: "3 · Folha no hexágono", sub: "flor em traço", forma: "hex", borda: "acc2",
    med: { forma: "hex", estilo: "dark" }, icone: "folha", deco: "lirio", rot2: "Borda (prata)",
    cores: { acc: "#f2b51d", acc2: "#b9bcbe", panel: "#0b0c0b", alpha: 0.9 } },
  { id: "folha-samambaia", nome: "4 · Folha e samambaia", sub: "verde mata", forma: "pill", borda: "acc2",
    med: { forma: "circle", estilo: "solid" }, icone: "folha", deco: "samambaia", rot2: "Folhagem e borda",
    cores: { acc: "#f2b51d", acc2: "#7dc242", panel: "#0a0c09", alpha: 0.9 } },
  { id: "onda-savana", nome: "5 · Onda e savana", sub: "pincelada dourada", forma: "brush", borda: "none",
    med: { forma: "circle", estilo: "dark" }, icone: "onda", deco: "savana", rot2: "Pôr do sol",
    cores: { acc: "#f2b51d", acc2: "#e07b12", panel: "#0a0907", alpha: 0.92 } },
  { id: "onda-rio", nome: "6 · Onda e rio", sub: "entardecer no rio", forma: "round", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "onda", deco: "rio", rot2: "Céu",
    cores: { acc: "#f2b51d", acc2: "#e8822a", panel: "#0b0a08", alpha: 0.9 } },
  { id: "sol-folhas", nome: "7 · Sol e folhas", sub: "folhas em volta do selo", forma: "pill", borda: "acc2",
    med: { forma: "circle", estilo: "solid", folhas: true }, icone: "sol", deco: "folhas", rot2: "Folhagem e borda",
    cores: { acc: "#f2b51d", acc2: "#6db33f", panel: "#0a0c09", alpha: 0.9 } },
  { id: "sol-colmeia", nome: "8 · Sol e colmeia", sub: "árvores secas", forma: "hex", borda: "acc",
    med: { forma: "hex", estilo: "colmeia" }, icone: "sol", deco: "seca", rot2: "Capim",
    cores: { acc: "#f2b51d", acc2: "#c98a12", panel: "#0b0a07", alpha: 0.9 } },
  { id: "flor-entardecer", nome: "9 · Flor e entardecer", sub: "lago ao pôr do sol", forma: "wave", borda: "acc", extra: "risco",
    med: { forma: "circle", estilo: "dark" }, icone: "flor", deco: "lago", rot2: "Pôr do sol",
    cores: { acc: "#f2b51d", acc2: "#e0701a", panel: "#0b0a08", alpha: 0.9 } },
  { id: "flor-faixas", nome: "10 · Flor e faixas", sub: "faixas e folhas", forma: "pill", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "flor", deco: "faixas", rot2: "Folhagem",
    cores: { acc: "#f2b51d", acc2: "#6db33f", panel: "#0b0b09", alpha: 0.9 } },
  // ---- câmera de trilha e acessórios (04/12/2026) ----
  { id: "visor", grupo: "Câmera de trilha", nome: "11 · Visor da câmera", sub: "mira, bateria e sinal", forma: "rect", borda: "acc", extra: "cantos",
    med: { forma: "circle", estilo: "dark" }, icone: "mira", deco: "visor", rot2: "Ponto piscando",
    cores: { acc: "#f2b51d", acc2: "#ff3b2f", panel: "#0a0b0a", alpha: 0.86 } },
  { id: "tarja", nome: "12 · Tarja de dados", sub: "ícones da faixa da câmera", forma: "rect", borda: "acc2",
    med: { forma: "circle", estilo: "solid" }, icone: "termometro", deco: "tarja", rot2: "Faixa e borda",
    cores: { acc: "#f2b51d", acc2: "#d7dee0", panel: "#0a0b0a", alpha: 0.9 } },
  { id: "leds", nome: "13 · LEDs infravermelhos", sub: "LEDs acendendo", forma: "round", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "led", deco: "leds", rot2: "Luz dos LEDs",
    cores: { acc: "#f2b51d", acc2: "#ff3b2f", panel: "#0a0909", alpha: 0.9 } },
  { id: "pir", nome: "14 · Sensor de movimento", sub: "zonas do sensor PIR", forma: "chevron", borda: "acc",
    med: { forma: "circle", estilo: "solid" }, icone: "pir", deco: "pir", rot2: "Zonas do sensor",
    cores: { acc: "#f2b51d", acc2: "#f2b51d", panel: "#0a0b0a", alpha: 0.9 } },
  { id: "camuflagem", nome: "15 · Camuflagem", sub: "capa camuflada da câmera", forma: "pill", borda: "acc",
    med: { forma: "circle", estilo: "solid" }, icone: "camera", deco: "camuflagem", rot2: "Camuflagem",
    cores: { acc: "#f2b51d", acc2: "#6b7a3a", panel: "#0b0c09", alpha: 0.9 } },
  { id: "cartao-sd", nome: "16 · Cartão SD", sub: "canto cortado e contatos", forma: "sd", borda: "acc",
    med: { forma: "hex", estilo: "dark" }, icone: "sd", deco: "sd", rot2: "Contatos",
    cores: { acc: "#f2b51d", acc2: "#d9b341", panel: "#0b0b0b", alpha: 0.9 } },
  { id: "correia", nome: "17 · Correia na árvore", sub: "tronco, correia e fivela", forma: "hex", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "fivela", deco: "correia", rot2: "Casca da árvore",
    cores: { acc: "#f2b51d", acc2: "#7a5530", panel: "#0b0a08", alpha: 0.9 } },
  { id: "noturna", nome: "18 · Visão noturna", sub: "olhos brilhando na mira", forma: "round", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "lua", deco: "noturna", rot2: "Visão noturna",
    cores: { acc: "#f2b51d", acc2: "#7cff6b", panel: "#070908", alpha: 0.9 } },
  { id: "binoculo", nome: "19 · Binóculo", sub: "vista pelas lentes", forma: "pill", borda: "acc",
    med: { forma: "circle", estilo: "solid" }, icone: "binoculo", deco: "binoculo", rot2: "Céu",
    cores: { acc: "#f2b51d", acc2: "#4fa3c7", panel: "#0a0b0a", alpha: 0.9 } },
  { id: "mapa", nome: "20 · Mapa da trilha", sub: "curvas de nível e GPS", forma: "pill", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "pino", deco: "mapa", rot2: "Curvas de nível",
    cores: { acc: "#f2b51d", acc2: "#8fbf6a", panel: "#0b0c0a", alpha: 0.9 } },
  // ---- minimalistas de autoria (04/12/2026) ----
  { id: "linha-fina", grupo: "Minimalistas (de autoria)", nome: "21 · Linha fina", sub: "sombra suave, anel e sublinhado", forma: "none", borda: "none", extra: "sublinhado",
    med: { forma: "circle", estilo: "anel" }, icone: "folha", deco: "nenhuma", rot2: "Segunda cor (não usada)",
    cores: { acc: "#f2b51d", acc2: "#f2b51d", panel: "#0a0b0a", alpha: 0.55 } },
  { id: "fita", nome: "22 · Fita de marcação", sub: "fita listrada de campo", forma: "fita", borda: "none", extra: "listras",
    med: { forma: "circle", estilo: "solid" }, icone: "bandeira", deco: "nenhuma", rot2: "Listras",
    cores: { acc: "#ffffff", acc2: "#ff9a4d", panel: "#e8571a", alpha: 0.95 } },
  { id: "etiqueta-campo", nome: "23 · Etiqueta de campo", sub: "papel kraft com barbante", forma: "tag", borda: "none", extra: "barbante",
    med: { estilo: "nenhum" }, icone: "folha", deco: "nenhuma", tinta: "#2a1f12", spTxt: "#f3e7cf", rot2: "Barbante",
    cores: { acc: "#5a3a1c", acc2: "#e9dcc0", panel: "#cfae7c", alpha: 1 } },
  { id: "caderno", nome: "24 · Caderno de campo", sub: "papel pautado, carimbo e folha prensada", forma: "rect", borda: "none", extra: "pautas",
    med: { forma: "circle", estilo: "carimbo" }, icone: "lupa", deco: "prensada", tinta: "#1f1c16", spTxt: "#fff8ea", rot2: "Carimbo",
    cores: { acc: "#2f4a6b", acc2: "#b23a2a", panel: "#efe6cf", alpha: 0.97 } },
  { id: "barra", nome: "25 · Barra e ponto", sub: "o mais discreto de todos", forma: "none", borda: "none", extra: "barra",
    med: { estilo: "nenhum" }, icone: "folha", deco: "nenhuma", rot2: "Ponto",
    cores: { acc: "#f2b51d", acc2: "#f2b51d", panel: "#0a0b0a", alpha: 0.5 } },
  // ---- expedição na floresta (04/12/2026) ----
  { id: "lanterna", grupo: "Expedição na floresta", nome: "26 · Lanterna na mata", sub: "facho de luz varrendo a mata", forma: "round", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "lanterna", deco: "lanterna", rot2: "Luz da lanterna",
    cores: { acc: "#f2b51d", acc2: "#fff4c2", panel: "#070807", alpha: 0.9 } },
  { id: "acampamento", nome: "27 · Acampamento", sub: "barraca e fogueira sob as estrelas", forma: "pill", borda: "acc",
    med: { forma: "circle", estilo: "solid" }, icone: "barraca", deco: "acampamento", rot2: "Fogo",
    cores: { acc: "#f2b51d", acc2: "#ff7a1a", panel: "#08090a", alpha: 0.9 } },
  { id: "canoa", nome: "28 · Canoa canadense", sub: "canoa de madeira vista de cima, com dois remos", forma: "pill", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "remos", deco: "canoa", rot2: "Madeira da canoa",
    cores: { acc: "#f2b51d", acc2: "#b5733a", panel: "#0a0907", alpha: 0.9 } },
  { id: "rede", nome: "29 · Rede na mata", sub: "rede armada entre as árvores", forma: "pill", borda: "acc2",
    med: { forma: "circle", estilo: "solid" }, icone: "rede", deco: "rede", rot2: "Rede, folhas e borda",
    cores: { acc: "#f2b51d", acc2: "#6db33f", panel: "#0a0c09", alpha: 0.9 } },
  { id: "corda", nome: "30 · Corda e mosquetão", sub: "equipamento de trilha", forma: "chevron", borda: "acc",
    med: { forma: "circle", estilo: "dark" }, icone: "mosquetao", deco: "corda", rot2: "Corda",
    cores: { acc: "#f2b51d", acc2: "#d9482b", panel: "#0b0a0a", alpha: 0.9 } },
];
TEMAS.find((x) => x.id === "bussola-palmeira").grupo = "Natureza";   // o 1º tema novo abre o grupo (sem o Carimbo, no pacote, ele é o TEMAS[0])
const PALETAS = [
  { nome: "Âmbar do canal", acc: "#e6a91e", acc2: "#7dc242" },
  { nome: "Ouro", acc: "#f2c230", acc2: "#c9962b" },
  { nome: "Verde mata", acc: "#8fd14f", acc2: "#3f8f3a" },
  { nome: "Pôr do sol", acc: "#ff9a2e", acc2: "#d9481c" },
  { nome: "Azul rio", acc: "#4fc3e8", acc2: "#2a7fb8" },
  { nome: "Terra", acc: "#d98c4a", acc2: "#8a5a2b" },
  { nome: "Prata", acc: "#d7dadc", acc2: "#8d9296" },
  { nome: "Vermelho", acc: "#ef4b3c", acc2: "#f2b51d" },
  { nome: "Lilás", acc: "#c49cf0", acc2: "#7b5cc4" },
];
const IUCN = { DD: ["DATA DEFICIENT", "#d1d1c6", "#0c100e"], LC: ["LEAST CONCERN", "#60c659", "#0c100e"], NT: ["NEAR THREATENED", "#cce226", "#0c100e"],
  VU: ["VULNERABLE", "#f9e814", "#0c100e"], EN: ["ENDANGERED", "#fc7f3f", "#0c100e"], CR: ["CRITICALLY ENDANGERED", "#d81e05", "#ffffff"],
  EW: ["EXTINCT IN THE WILD", "#542344", "#ffffff"] };
// pegada de exemplo para o tema atual (assets/pegadas/Puma concolor.svg)
const PEGADA = `<path class="pc" d="M22.7 80 C22.7 67 33.2 60 41.6 62 C45.8 63 47.9 64 50.0 64 C52.1 64 54.2 63 58.4 62 C66.8 60 77.3 67 77.3 80 C77.3 94 71.0 101 64.7 99 C61.5 98 59.5 96 57.4 97 C54.2 101 45.8 101 42.6 97 C40.5 96 38.5 98 35.3 99 C29.0 101 22.7 94 22.7 80 Z"/>
<ellipse class="pc" cx="23.8" cy="47.0" rx="7.9" ry="9.5" transform="rotate(-22 23.75 47)"/>
<ellipse class="pc" cx="39.5" cy="32.0" rx="8.4" ry="10.5" transform="rotate(-6 39.5 32)"/>
<ellipse class="pc" cx="60.5" cy="29.0" rx="8.4" ry="10.5" transform="rotate(6 60.5 29)"/>
<ellipse class="pc" cx="77.3" cy="45.0" rx="7.9" ry="9.5" transform="rotate(22 77.3 45)"/>`;


/* ---------------- utilidades ---------------- */
const $ = s => document.querySelector(s);
const f1 = n => Math.round(n * 10) / 10;
const hx = c => { c = c.replace("#", ""); if (c.length === 3) c = c.split("").map(x => x + x).join(""); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const mix = (a, b, p) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v * (1 - p) + B[i] * p).toString(16).padStart(2, "0")).join(""); };
const rgba = (c, a) => { const A = hx(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const cv = document.createElement("canvas").getContext("2d");
function medir(txt, font, ls = 0) { cv.font = font; return cv.measureText(txt).width + ls * txt.length; }

/* ---------------- peças de desenho ---------------- */
// folha (base em 0,0 apontando para +x), girada no lugar
const folhaD = (L, w) => `M0,0 Q${f1(L * .45)},${f1(-w)} ${f1(L)},0 Q${f1(L * .45)},${f1(w)} 0,0Z`;
const folha = (x, y, a, L, w, cor, cls = "") => `<path ${cls ? `class="${cls}"` : ""} transform="translate(${f1(x)},${f1(y)}) rotate(${f1(a)})" d="${folhaD(L, w)}" fill="${cor}"/>`;

// palmeira / samambaia: ráquis curva com folíolos dos dois lados
function fronde(x, y, ang, len, curv, cor, o = {}) {
  const n = o.n || 14, ll = o.ll || .34, w = o.w || 5, sp = o.sp || 52;
  let s = `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})"><g class="dz" data-k="sway">`;
  s += `<path d="M0,0 Q${f1(len / 2)},${f1(-curv)} ${f1(len)},0" stroke="${cor}" stroke-width="${o.sw || 3}" fill="none" stroke-linecap="round"/>`;
  for (let i = 1; i <= n; i++) {
    const t = .06 + .94 * i / (n + 1), px = t * len, py = -2 * (1 - t) * t * curv;
    const a = Math.atan2(-curv * 2 * (1 - 2 * t), len) * 180 / Math.PI, L = len * ll * (1 - .62 * t);
    for (const sd of [-1, 1]) s += folha(px, py, a + sd * sp, L, w, cor);
  }
  return s + "</g></g>";
}
// folha larga com nervuras
function folhaLarga(x, y, ang, L, w, cor, veia) {
  let s = `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})"><g class="dz" data-k="sway">`;
  s += `<path d="${folhaD(L, w)}" fill="${cor}"/><path d="M0,0 L${f1(L * .96)},0" stroke="${veia}" stroke-width="2.2" fill="none"/>`;
  for (let i = 1; i <= 5; i++) { const t = i / 6.5 * L; for (const sd of [-1, 1]) s += `<path d="M${f1(t)},0 Q${f1(t + L * .08)},${f1(sd * w * .35)} ${f1(t + L * .16)},${f1(sd * w * .62 * (1 - t / L * .7))}" stroke="${veia}" stroke-width="1.4" fill="none"/>`; }
  return s + "</g></g>";
}
// capim
function capim(x0, x1, yb, hmax, cor, R, n) {
  let s = `<g class="dz" data-k="rise">`;
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * (i + R() * .8) / n, h = hmax * (.35 + .65 * R()), lean = (R() - .5) * h * .7;
    s += `<path d="M${f1(x - 2.2)},${yb} Q${f1(x + lean * .35)},${f1(yb - h * .55)} ${f1(x + lean)},${f1(yb - h)} Q${f1(x + lean * .35 + 1.5)},${f1(yb - h * .55)} ${f1(x + 2.2)},${yb}Z" fill="${cor}"/>`;
  }
  return s + "</g>";
}
// acácia (árvore de copa achatada)
function acacia(x, yb, h, cor, R) {
  let s = `<g class="dz" data-k="rise"><path d="M${f1(x - 3)},${yb} Q${f1(x + 2)},${f1(yb - h * .45)} ${f1(x - 4)},${f1(yb - h * .72)} L${f1(x + 2)},${f1(yb - h * .72)} Q${f1(x + 8)},${f1(yb - h * .45)} ${f1(x + 4)},${yb}Z" fill="${cor}"/>`;
  s += `<path d="M${f1(x - 1)},${f1(yb - h * .6)} L${f1(x - h * .28)},${f1(yb - h * .82)} M${f1(x)},${f1(yb - h * .62)} L${f1(x + h * .3)},${f1(yb - h * .85)}" stroke="${cor}" stroke-width="3" fill="none"/>`;
  const cy = yb - h * .86;
  [[-.3, 0, .32, .07], [.05, -.04, .4, .085], [.32, .01, .28, .065], [-.05, .03, .5, .05]].forEach(([dx, dy, rx, ry]) =>
    s += `<ellipse cx="${f1(x + dx * h)}" cy="${f1(cy + dy * h)}" rx="${f1(rx * h)}" ry="${f1(ry * h)}" fill="${cor}"/>`);
  return s + "</g>";
}
// árvore seca (galhos que se desenham)
function arvoreSeca(x, yb, h, cor, R) {
  let s = `<g class="dz" data-k="draw">`;
  const galho = (x, y, a, len, w, d) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    s += `<path class="dl" pathLength="1" d="M${f1(x)},${f1(y)} L${f1(x2)},${f1(y2)}" stroke="${cor}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"/>`;
    if (d > 0) { const k = d > 2 ? 2 : 2 + (R() < .5 ? 1 : 0); for (let i = 0; i < k; i++) galho(x2, y2, a + (i - (k - 1) / 2) * .55 + (R() - .5) * .3, len * (.62 + R() * .12), w * .62, d - 1); }
  };
  galho(x, yb, -Math.PI / 2 + (R() - .5) * .1, h * .36, 6, 4);
  return s + "</g>";
}
// linha de árvores no horizonte
function linhaMata(x0, x1, y, hmax, cor, R) {
  let d = `M${f1(x0)},${f1(y + 2)}`, x = x0;
  while (x < x1) { const w = 6 + R() * 14, h = hmax * (.3 + R() * .7); d += ` Q${f1(x + w / 2)},${f1(y - h * 1.3)} ${f1(x + w)},${f1(y - (R() * .3) * hmax)}`; x += w; }
  return `<path class="dz" data-k="rise" d="${d} L${f1(x1)},${f1(y + 2)}Z" fill="${cor}"/>`;
}

/* ---------------- ícones do selo (centro 0,0; cabem em ±46) ---------------- */
// o selo mostra sempre o ícone do tema, como nos 30 temas do Editor (a pegada da espécie fica só no Carimbo)
function iconeSelo(tema, cfg, cor, fundo) {
  return ICONES[tema.icone](cor, fundo);
}
const ICONES = {
  bussola(c, bg) {
    let s = `<circle class="icl" pathLength="1" r="34" fill="none" stroke="${c}" stroke-width="3"/><circle class="icl" pathLength="1" r="26" fill="none" stroke="${c}" stroke-width="1.5"/>`;
    for (let i = 0; i < 4; i++) {
      const a = i * 90;
      s += `<g transform="rotate(${a})"><path class="ic" d="M0,-46 L-7,-7 L0,0Z" fill="${c}"/><path class="ic" d="M0,-46 L7,-7 L0,0Z" fill="${c}" opacity=".55"/></g>`;
      s += `<g transform="rotate(${a + 45})"><path class="ic" d="M0,-30 L-5,-5 L0,0Z" fill="${c}"/><path class="ic" d="M0,-30 L5,-5 L0,0Z" fill="${c}" opacity=".55"/></g>`;
    }
    return s + `<circle class="ic" r="4.5" fill="${bg}" stroke="${c}" stroke-width="2"/>`;
  },
  folha(c, bg) {
    let s = `<path class="ic" d="M0,-42 C27,-28 31,10 0,36 C-31,10 -27,-28 0,-42Z" fill="${c}"/>`;
    s += `<path class="icl" pathLength="1" d="M0,-32 L0,46" stroke="${bg}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 4; i++) { const y = -18 + i * 12; s += `<path class="icl" pathLength="1" d="M0,${y + 8} L-15,${y - 3} M0,${y + 8} L15,${y - 3}" stroke="${bg}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
    return s;
  },
  onda(c, bg) {
    let s = `<path class="ic" d="M-40,14 C-40,-14 -16,-36 10,-33 C29,-31 40,-16 36,-3 C33,7 20,10 13,3 C8,-3 11,-12 19,-12 C12,-24 -8,-22 -16,-8 C-22,3 -21,11 -15,14Z" fill="${c}"/>`;
    s += `<path class="icl" pathLength="1" d="M-42,24 C-30,15 -18,32 -4,24 S20,15 32,24 S42,26 44,24" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<path class="icl" pathLength="1" d="M-32,37 C-22,30 -12,43 0,37 S20,30 30,37" stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    return s;
  },
  sol(c, bg) {
    let s = `<path class="ic" d="M-20,8 A20,20 0 0 1 20,8Z" fill="${c}"/>`;
    for (let i = 0; i <= 8; i++) { const a = 180 + i * 22.5; s += `<path class="ic" transform="rotate(${a})" d="M26,-3.2 L42,0 L26,3.2Z" fill="${c}"/>`; }
    s += `<rect class="ic" x="-36" y="14" width="72" height="5.5" rx="2.7" fill="${c}"/><rect class="ic" x="-27" y="24" width="54" height="5.5" rx="2.7" fill="${c}"/><rect class="ic" x="-17" y="34" width="34" height="5.5" rx="2.7" fill="${c}"/>`;
    return s;
  },
  flor(c, bg) {
    let s = "";
    const petala = (L, w) => `M0,0 C${w},${-L * .33} ${w},${-L * .7} 0,${-L} C${-w},${-L * .7} ${-w},${-L * .33} 0,0Z`;
    for (let i = 0; i < 8; i++) s += `<path class="icl" pathLength="1" transform="rotate(${i * 45})" d="${petala(44, 11)}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 8; i++) s += `<path class="icl" pathLength="1" transform="rotate(${i * 45 + 22.5})" d="${petala(26, 7)}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`;
    return s + `<circle class="ic" r="6" fill="${c}"/>`;
  },
  bandeira(c, bg) {
    return `<rect class="ic" x="-26" y="-44" width="6" height="88" rx="3" fill="${c}"/><path class="ic" d="M-20,-40 C-4,-48 8,-30 30,-38 V2 C8,10 -4,-8 -20,0Z" fill="${c}"/>`;
  },
  lupa(c, bg) {
    return `<circle class="icl" pathLength="1" cx="-8" cy="-8" r="24" fill="none" stroke="${c}" stroke-width="7"/><path class="icl" pathLength="1" d="M10,10 L36,36" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  },
  // ---- expedição ----
  lanterna(c, bg) {
    // lanterna de mão tradicional, na diagonal, com o facho saindo da lente
    let s = `<g transform="translate(-4,6) rotate(-35)">`;
    s += `<rect class="ic" x="-42" y="-9" width="46" height="18" rx="4" fill="${c}"/>`;
    for (const x of [-34, -28, -22]) s += `<rect class="ic" x="${x}" y="-9" width="2.4" height="18" fill="${bg}"/>`;
    s += `<rect class="ic" x="-11" y="-14" width="10" height="6" rx="2" fill="${c}"/>`;
    s += `<path class="ic" d="M4,-9 L16,-17 H27 V17 H16 L4,9Z" fill="${c}"/>`;
    s += `<rect class="ic" x="27" y="-15" width="4" height="30" rx="1.5" fill="${bg}"/>`;
    s += `<path class="icl" pathLength="1" d="M35,-13 L47,-22 M37,0 H52 M35,13 L47,22" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    return s + `</g>`;
  },
  barraca(c, bg) {
    let s = `<path class="ic" d="M0,-40 L42,34 H-42Z" fill="${c}"/><path class="ic" d="M0,-8 L16,34 H-16Z" fill="${bg}"/>`;
    return s + `<path class="icl" pathLength="1" d="M-6,-50 L0,-40 L6,-50 M-48,34 H48" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  },
  remo(c, bg) {
    return `<g transform="rotate(-35)"><rect class="ic" x="-4" y="-46" width="8" height="58" rx="4" fill="${c}"/><rect class="ic" x="-9" y="-48" width="18" height="7" rx="3" fill="${c}"/>`
      + `<path class="ic" d="M0,8 C14,10 16,28 12,40 C8,48 -8,48 -12,40 C-16,28 -14,10 0,8Z" fill="${c}"/><path class="icl" pathLength="1" d="M0,16 V40" stroke="${bg}" stroke-width="2.5" fill="none"/></g>`;
  },
  remos(c, bg) {
    const remo = a => `<g transform="rotate(${a})"><ellipse class="ic" cx="0" cy="-44" rx="5" ry="4" fill="${c}"/><rect class="ic" x="-2.6" y="-42" width="5.2" height="52" rx="2.6" fill="${c}"/>`
      + `<path class="ic" d="M-2.6,8 C-9,16 -10,36 -4,44 Q0,47 4,44 C10,36 9,16 2.6,8Z" fill="${c}"/><path class="icl" pathLength="1" d="M0,16 V40" stroke="${bg}" stroke-width="1.6" fill="none"/></g>`;
    return remo(-38) + remo(38);
  },
  rede(c, bg) {
    let s = `<rect class="ic" x="-44" y="-40" width="7" height="82" rx="3" fill="${c}"/><rect class="ic" x="37" y="-40" width="7" height="82" rx="3" fill="${c}"/>`;
    s += `<path class="icl" pathLength="1" d="M-37,-26 L-24,-4 M37,-26 L24,-4" stroke="${c}" stroke-width="3" fill="none"/>`;
    return s + `<path class="ic" d="M-26,-6 C-16,26 16,26 26,-6 C14,10 -14,10 -26,-6Z" fill="${c}"/>`;
  },
  mosquetao(c, bg) {
    let s = `<path class="icl" pathLength="1" d="M-14,-40 H8 C30,-40 30,-20 26,0 L16,34 C12,46 -6,46 -12,34 L-24,-24 C-26,-34 -22,-40 -14,-40Z" fill="none" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`;
    return s + `<path class="icl" pathLength="1" d="M-22,-14 L-10,28" stroke="${bg}" stroke-width="5" fill="none"/><rect class="ic" x="-26" y="-6" width="10" height="16" rx="3" fill="${c}" transform="rotate(-16 -21 2)"/>`;
  },
  // ---- câmera de trilha ----
  mira(c, bg) {
    let s = `<circle class="icl" pathLength="1" r="30" fill="none" stroke="${c}" stroke-width="3.5"/><circle class="icl" pathLength="1" r="16" fill="none" stroke="${c}" stroke-width="2"/>`;
    s += `<path class="icl" pathLength="1" d="M-46,0 H-20 M20,0 H46 M0,-46 V-20 M0,20 V46" stroke="${c}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
    return s + `<circle class="ic" r="4.5" fill="${c}"/>`;
  },
  camera(c, bg) {
    let s = `<rect class="ic" x="-27" y="-41" width="54" height="82" rx="12" fill="${c}"/>`;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) s += `<circle class="ic" cx="${-13.5 + i * 9}" cy="${-31 + j * 7}" r="2.7" fill="${bg}"/>`;
    s += `<circle class="ic" cx="0" cy="-1" r="13" fill="${bg}"/><circle class="ic" cx="0" cy="-1" r="7" fill="${c}"/><circle class="ic" cx="-2.5" cy="-3.5" r="2" fill="${bg}"/>`;
    return s + `<path class="ic" d="M-12,18 H12 L9,31 H-9Z" fill="${bg}"/>`;
  },
  led(c, bg) {
    let s = `<circle class="icl" pathLength="1" r="40" fill="none" stroke="${c}" stroke-width="2.5"/>`;
    [[0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 23, Math.sin(i * Math.PI / 3) * 23])].forEach(([x, y]) =>
      s += `<circle class="ic" cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${c}"/><circle class="ic" cx="${f1(x)}" cy="${f1(y)}" r="4" fill="${bg}"/>`);
    return s;
  },
  pir(c, bg) {
    let s = `<path class="ic" d="M-30,14 A30,30 0 0 1 30,14Z" fill="${c}"/><rect class="ic" x="-36" y="14" width="72" height="9" rx="3" fill="${c}"/>`;
    for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; s += `<path class="icl" pathLength="1" d="M0,14 L${f1(Math.cos(a) * 30)},${f1(14 + Math.sin(a) * 30)}" stroke="${bg}" stroke-width="2" fill="none"/>`; }
    s += `<path class="icl" pathLength="1" d="M-38,-12 A40,40 0 0 1 38,-12" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return s + `<path class="icl" pathLength="1" d="M-30,-28 A50,50 0 0 1 30,-28" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  },
  sd(c, bg) {
    let s = `<path class="ic" d="M-26,-40 H12 L26,-26 V40 H-26Z" fill="${c}"/>`;
    for (let i = 0; i < 5; i++) s += `<rect class="ic" x="${-19 + i * 8}" y="-34" width="4.5" height="17" rx="1.5" fill="${bg}"/>`;
    return s + `<path class="icl" pathLength="1" d="M-16,6 H16 M-16,16 H16 M-16,26 H6" stroke="${bg}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  },
  lua(c, bg) {
    let s = `<circle class="ic" r="34" fill="${c}"/><circle class="ic" cx="15" cy="-10" r="29" fill="${bg}"/>`;
    const est = (x, y, r) => `<path class="ic" d="M${x},${y - r} L${x + r * .28},${y - r * .28} L${x + r},${y} L${x + r * .28},${y + r * .28} L${x},${y + r} L${x - r * .28},${y + r * .28} L${x - r},${y} L${x - r * .28},${y - r * .28}Z" fill="${c}"/>`;
    return s + est(22, 4, 9) + est(30, -26, 6) + est(8, -34, 4);
  },
  binoculo(c, bg) {
    // binóculo tradicional (prismas porro): oculares em cima, corpo dos prismas, tubos largos das objetivas, pontes e roda de foco
    let s = "";
    for (const m of [-1, 1]) {
      s += `<rect class="ic" x="${m < 0 ? -31 : 15}" y="-46" width="16" height="13" rx="3" fill="${c}"/>`;
      s += `<rect class="ic" x="${m < 0 ? -37 : 9}" y="-35" width="28" height="24" rx="6" fill="${c}"/>`;
      s += `<rect class="ic" x="${m < 0 ? -44 : 10}" y="-16" width="34" height="58" rx="10" fill="${c}"/>`;
      s += `<rect class="ic" x="${m < 0 ? -38 : 16}" y="-6" width="22" height="3" rx="1.5" fill="${bg}" opacity=".7"/><rect class="ic" x="${m < 0 ? -38 : 16}" y="2" width="22" height="3" rx="1.5" fill="${bg}" opacity=".7"/>`;
      s += `<ellipse class="ic" cx="${m < 0 ? -27 : 27}" cy="38" rx="12" ry="3.4" fill="${bg}"/>`;
    }
    s += `<rect class="ic" x="-10" y="-30" width="20" height="10" rx="3" fill="${c}"/><rect class="ic" x="-10" y="10" width="20" height="9" rx="3" fill="${c}"/>`;
    s += `<rect class="ic" x="-6" y="-44" width="12" height="13" rx="2.5" fill="${c}"/>`;
    for (const y of [-41, -37.5, -34]) s += `<rect class="ic" x="-6" y="${y}" width="12" height="1.4" fill="${bg}"/>`;
    return s;
  },
  pino(c, bg) {
    return `<path class="ic" d="M0,44 C-6,28 -27,10 -27,-12 A27,27 0 1 1 27,-12 C27,10 6,28 0,44Z" fill="${c}"/><circle class="ic" cx="0" cy="-12" r="10" fill="${bg}"/>`;
  },
  termometro(c, bg) {
    let s = `<circle class="ic" cx="0" cy="24" r="14" fill="${c}"/><rect class="ic" x="-8" y="-42" width="16" height="64" rx="8" fill="${c}"/>`;
    s += `<rect class="ic" x="-3" y="-30" width="6" height="56" rx="3" fill="${bg}"/><circle class="ic" cx="0" cy="24" r="7" fill="${bg}"/>`;
    return s + `<path class="icl" pathLength="1" d="M14,-30 H24 M14,-18 H20 M14,-6 H24 M14,6 H20" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  },
  fivela(c, bg) {
    let s = `<rect class="ic" x="-46" y="-11" width="22" height="22" fill="${c}" opacity=".7"/><rect class="ic" x="24" y="-11" width="22" height="22" fill="${c}" opacity=".7"/>`;
    s += `<rect class="icl" pathLength="1" x="-24" y="-28" width="48" height="56" rx="9" fill="none" stroke="${c}" stroke-width="6"/>`;
    return s + `<rect class="ic" x="-3.5" y="-28" width="7" height="56" fill="${c}"/>`;
  },
};

/* ---------------- decoração da direita (zona X0..X1, altura H) ---------------- */
const DECO = {
  palmeira(X0, X1, H, c, R) {
    const esc = mix(c.acc2, "#000000", .38), cla = mix(c.acc2, "#ffffff", .12);
    return fronde(X1 - 16, H + 30, -170, 190, 22, esc, { n: 14, w: 5 }) + fronde(X1 - 24, H + 28, -148, 200, 32, esc, { n: 14, w: 5 })
      + fronde(X1 - 22, H + 24, -126, 175, 28, c.acc2, { n: 13, w: 5.5 }) + fronde(X1 - 34, H + 20, -102, 140, 20, cla, { n: 11, w: 5.5 });
  },
  samambaia(X0, X1, H, c, R) {
    const esc = mix(c.acc2, "#000000", .35);
    let s = "";
    [[-170, 190, esc], [-152, 200, esc], [-133, 185, c.acc2], [-113, 160, c.acc2], [-95, 125, mix(c.acc2, "#ffffff", .1)]].forEach(([a, l, cor]) =>
      s += fronde(X1 - 14, H + 22, a, l, 28, cor, { n: 24, ll: .2, w: 3.6, sp: 62, sw: 2.4 }));
    return s;
  },
  planta(X0, X1, H, c, R) {
    const g = mix(c.acc, "#000000", .18);
    return capim(X0 + 40, X1 - 20, H + 2, 40, rgba(c.acc, .75), R, 46)
      + fronde(X1 - 100, H + 4, -118, 105, 22, g, { n: 5, ll: .55, w: 10, sp: 42 })
      + fronde(X1 - 76, H + 4, -86, 130, 24, c.acc, { n: 6, ll: .5, w: 11, sp: 40 })
      + fronde(X1 - 54, H + 4, -58, 100, -20, g, { n: 5, ll: .5, w: 10, sp: 42 });
  },
  lirio(X0, X1, H, c, R) {
    const k = c.acc, cx = X0 + (X1 - X0) * .52, cy = H * .3;
    let s = `<g class="dz" data-k="draw" fill="none" stroke="${k}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">`;
    const p = d => s += `<path class="dl" pathLength="1" d="${d}"/>`;
    p(`M${f1(X0 - 120)},${f1(H - 16)} C${f1(X0 + 40)},${f1(H - 4)} ${f1(X1 - 160)},${f1(H - 30)} ${f1(X1 - 30)},${f1(H - 22)}`);
    p(`M${f1(cx + 40)},${f1(H - 22)} C${f1(cx + 30)},${f1(H * .7)} ${f1(cx + 6)},${f1(H * .5)} ${f1(cx)},${f1(cy + 10)}`);
    p(`M${f1(cx + 30)},${f1(H * .62)} C${f1(cx + 70)},${f1(H * .5)} ${f1(cx + 92)},${f1(H * .62)} ${f1(cx + 110)},${f1(H * .5)} C${f1(cx + 86)},${f1(H * .76)} ${f1(cx + 56)},${f1(H * .72)} ${f1(cx + 30)},${f1(H * .62)}`);
    p(`M${f1(cx + 22)},${f1(H * .78)} C${f1(cx - 20)},${f1(H * .62)} ${f1(cx - 50)},${f1(H * .74)} ${f1(cx - 76)},${f1(H * .6)} C${f1(cx - 50)},${f1(H * .86)} ${f1(cx - 10)},${f1(H * .86)} ${f1(cx + 22)},${f1(H * .78)}`);
    for (let i = 0; i < 5; i++) { const a = -150 + i * 30; s += `<path class="dl" pathLength="1" transform="translate(${f1(cx)},${f1(cy + 10)}) rotate(${a})" d="M0,0 C10,-10 30,-8 40,0 C30,8 10,10 0,0Z"/>`; }
    p(`M${f1(cx)},${f1(cy + 10)} L${f1(cx - 4)},${f1(cy - 22)} M${f1(cx)},${f1(cy + 10)} L${f1(cx + 10)},${f1(cy - 20)}`);
    p(`M${f1(cx + 70)},${f1(H - 24)} C${f1(cx + 76)},${f1(H * .5)} ${f1(cx + 96)},${f1(H * .36)} ${f1(cx + 104)},${f1(H * .24)}`);
    s += `</g><g class="dz" data-k="fade"><ellipse cx="${f1(cx + 104)}" cy="${f1(H * .2)}" rx="6" ry="11" fill="${k}" transform="rotate(20 ${f1(cx + 104)} ${f1(H * .2)})"/></g>`;
    return s;
  },
  savana(X0, X1, H, c, R) {
    const w = X1 - X0, esc = "#0b0905";
    return `<g class="dz" data-k="fade"><circle cx="${f1(X0 + w * .62)}" cy="${f1(H * .62)}" r="46" fill="${mix(c.acc, "#ffffff", .55)}" opacity=".55"/></g>`
      + acacia(X0 + w * .62, H - 8, 132, esc, R) + acacia(X0 + w * .28, H - 6, 70, esc, R)
      + capim(X0 - 10, X1 + 10, H + 2, 34, esc, R, 90);
  },
  rio(X0, X1, H, c, R) {
    const w = X1 - X0, hz = H * .5, esc = "#0b0906";
    let s = `<g class="dz" data-k="fade"><rect x="${X0}" y="-4" width="${w + 20}" height="${f1(hz + 6)}" fill="url(#ID-ceu)"/>`;
    s += `<circle cx="${f1(X0 + w * .7)}" cy="${f1(hz - 4)}" r="18" fill="${mix(c.acc, "#ffffff", .6)}"/>`;
    s += `<rect x="${X0}" y="${f1(hz)}" width="${w + 20}" height="${f1(H - hz + 6)}" fill="${esc}"/>`;
    s += `<path d="M${f1(X0 + w * .66)},${f1(hz)} C${f1(X0 + w * .5)},${f1(hz + 14)} ${f1(X0 + w * .9)},${f1(hz + 30)} ${f1(X0 + w * .5)},${f1(hz + 46)} C${f1(X0 + w * .2)},${f1(hz + 58)} ${f1(X0 + w * .1)},${f1(H - 6)} ${f1(X0 - 40)},${f1(H + 4)} L${f1(X0 + w * .3)},${f1(H + 4)} C${f1(X0 + w * .4)},${f1(H - 10)} ${f1(X0 + w * 1.02)},${f1(hz + 40)} ${f1(X0 + w * .72)},${f1(hz)}Z" fill="url(#ID-agua)"/></g>`;
    return s + linhaMata(X0 - 20, X1 + 20, hz, 22, esc, R) + acacia(X0 + w * .86, hz + 6, 62, esc, R);
  },
  folhas(X0, X1, H, c, R) {
    const esc = mix(c.acc2, "#000000", .35), veia = mix(c.acc2, "#000000", .55), cla = mix(c.acc2, "#ffffff", .15);
    return folhaLarga(X1 - 14, H + 12, -166, 125, 27, esc, veia) + folhaLarga(X1 - 18, H + 12, -140, 145, 32, c.acc2, veia)
      + folhaLarga(X1 - 24, H + 8, -112, 125, 28, cla, veia) + folhaLarga(X1 - 28, H + 6, -88, 88, 22, c.acc2, veia);
  },
  seca(X0, X1, H, c, R) {
    const w = X1 - X0;
    return `<g class="dz" data-k="fade"><rect x="${X0 - 120}" y="0" width="${w + 140}" height="${H}" fill="url(#ID-colmeia)" mask="url(#ID-mz)"/></g>`
      + arvoreSeca(X0 + w * .52, H - 4, 150, c.acc, R) + arvoreSeca(X0 + w * .84, H - 4, 112, mix(c.acc, "#000000", .2), R)
      + capim(X0 + 10, X1, H + 2, 40, c.acc2, R, 70);
  },
  lago(X0, X1, H, c, R) {
    const w = X1 - X0, hz = H * .6, esc = "#0a0805";
    let s = `<g class="dz" data-k="fade"><rect x="${X0}" y="-4" width="${w + 20}" height="${f1(hz + 6)}" fill="url(#ID-ceu)"/>`;
    s += `<circle cx="${f1(X0 + w * .56)}" cy="${f1(hz - 6)}" r="22" fill="${mix(c.acc, "#ffffff", .55)}"/>`;
    s += `<rect x="${X0}" y="${f1(hz)}" width="${w + 20}" height="${f1(H - hz + 6)}" fill="${mix(c.acc2, "#000000", .55)}"/>`;
    for (let i = 0; i < 6; i++) { const y = hz + 6 + i * 8, ww = 70 - i * 8; s += `<rect x="${f1(X0 + w * .56 - ww / 2 + (R() - .5) * 10)}" y="${f1(y)}" width="${f1(ww)}" height="2.4" rx="1.2" fill="${mix(c.acc, "#ffffff", .4)}" opacity="${f1(.8 - i * .1)}"/>`; }
    s += `</g>`;
    return s + linhaMata(X0 - 20, X1 + 20, hz, 12, esc, R) + acacia(X0 + w * .36, hz + 4, 74, esc, R) + acacia(X0 + w * .74, hz + 4, 96, esc, R)
      + fronde(X0 + w * .93, hz + 2, -98, 70, 8, esc, { n: 4, ll: .6, w: 5, sp: 70 });
  },
  faixas(X0, X1, H, c, R) {
    const veia = mix(c.acc2, "#000000", .5);
    let s = `<g class="dz" data-k="slide">`;
    for (let k = 0; k < 3; k++) { const x = X1 - 150 + k * 32; s += `<path d="M${x},${H + 2} L${x + 18},${H + 2} L${x + 84},${H - 64} L${x + 66},${H - 64}Z" fill="${c.acc}"/>`; }
    for (let k = 0; k < 2; k++) { const x = X1 - 96 + k * 28; s += `<path d="M${x},-2 L${x + 16},-2 L${x + 56},38 L${x + 40},38Z" fill="${c.acc}"/>`; }
    s += `</g>`;
    return s + folhaLarga(X1 - 26, H + 12, -150, 110, 27, mix(c.acc2, "#000000", .3), veia) + folhaLarga(X1 - 22, H + 10, -122, 125, 30, c.acc2, veia)
      + folhaLarga(X1 - 30, H + 8, -96, 88, 22, mix(c.acc2, "#ffffff", .12), veia);
  },
  prensada(X0, X1, H, c, R) {
    const verde = "#6f7d45", veia = "#4a5530";
    return folhaLarga(X0 + 110, H * .86, -32, 170, 40, verde, veia)
      + `<g class="dz" data-k="fade"><rect x="${X0 + 150}" y="${f1(H * .22)}" width="70" height="26" fill="#f4e9b8" opacity=".75" transform="rotate(-18 ${X0 + 185} ${f1(H * .22 + 13)})"/></g>`;
  },
  // ---------------- expedição na floresta ----------------
  lanterna(X0, X1, H, c, R) {
    const w = X1 - X0, esc = "#050605";
    let s = "";
    for (let i = 0; i < 5; i++) { const x = X0 + 20 + i * (w - 70) / 4 + R() * 12, tw = 10 + R() * 12; s += `<g class="dz" data-k="rise"><rect x="${f1(x)}" y="-10" width="${f1(tw)}" height="${H + 20}" fill="${mix(c.acc2, "#000000", .86 - (i % 2) * .05)}"/></g>`; }
    s += `<g transform="translate(${f1(X1 - 40)},${f1(H * .38)})"><g class="dz" data-k="sway"><path d="M0,0 L-330,-70 L-330,90Z" fill="url(#ID-feixe)"/>`;
    for (let i = 0; i < 14; i++) s += `<circle cx="${f1(-40 - R() * 260)}" cy="${f1((R() - .45) * 70)}" r="${f1(1 + R() * 1.6)}" fill="${c.acc2}" opacity="${f1(.3 + R() * .5)}"/>`;
    s += `</g></g><g class="dz" data-k="fade"><circle cx="${f1(X1 - 40)}" cy="${f1(H * .38)}" r="9" fill="${c.acc2}" style="filter:drop-shadow(0 0 8px ${c.acc2})"/></g>`;
    return s + linhaMata(X0 - 20, X1 + 20, H - 14, 16, esc, R);
  },
  acampamento(X0, X1, H, c, R) {
    const w = X1 - X0, chao = H - 18, esc = "#060707";
    let s = `<g class="dz" data-k="fade">`;
    for (let i = 0; i < 16; i++) s += `<circle class="${i % 4 ? "" : "pisca"}" cx="${f1(X0 + 10 + R() * (w - 20))}" cy="${f1(8 + R() * H * .4)}" r="${f1(.8 + R() * 1.4)}" fill="#fff" opacity="${f1(.4 + R() * .5)}"/>`;
    s += `</g>` + linhaMata(X0 - 20, X1 + 20, chao, 30, mix(c.acc2, "#000000", .88), R);
    s += `<g class="dz" data-k="rise"><rect x="${X0 - 20}" y="${chao}" width="${w + 40}" height="30" fill="${esc}"/><path d="M${f1(X0 + w * .3)},${chao} L${f1(X0 + w * .48)},${f1(chao - 74)} L${f1(X0 + w * .66)},${chao}Z" fill="#101211" stroke="${c.acc}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M${f1(X0 + w * .48)},${f1(chao - 30)} L${f1(X0 + w * .54)},${chao} H${f1(X0 + w * .42)}Z" fill="${rgba(c.acc2, .5)}"/></g>`;
    const fx = X0 + w * .82;
    s += `<g class="dz" data-k="rise"><path d="M${f1(fx - 18)},${chao + 2} L${f1(fx + 18)},${chao - 6} M${f1(fx - 18)},${chao - 6} L${f1(fx + 18)},${chao + 2}" stroke="#5a3a1c" stroke-width="5" stroke-linecap="round"/></g>`;
    s += `<g class="dz" data-k="fade"><circle cx="${f1(fx)}" cy="${chao - 14}" r="34" fill="url(#ID-glow)"/>`;
    s += `<path class="pisca" d="M${f1(fx)},${chao - 44} C${f1(fx + 14)},${chao - 26} ${f1(fx + 14)},${chao - 6} ${f1(fx)},${chao - 4} C${f1(fx - 14)},${chao - 6} ${f1(fx - 12)},${chao - 22} ${f1(fx)},${chao - 44}Z" fill="${c.acc2}"/>`;
    return s + `<path d="M${f1(fx)},${chao - 28} C${f1(fx + 7)},${chao - 18} ${f1(fx + 7)},${chao - 8} ${f1(fx)},${chao - 6} C${f1(fx - 7)},${chao - 8} ${f1(fx - 6)},${chao - 16} ${f1(fx)},${chao - 28}Z" fill="${c.acc}"/></g>`;
  },
  canoa(X0, X1, H, c, R) {
    // canoa canadense de ripas de cedro vista de cima (proa para a direita), banco de palhinha e dois remos; sem água
    const cy = H / 2, tip = X1 - 16, L0 = X0 - 60, mw = 64, w = X1 - X0;   // meia largura na parte larga
    const bez = (o, t) => { const P = [[L0, cy - mw + o], [X0 + w * .45, cy - mw + o], [tip - 70, cy - mw * .5 + o * .6], [tip - o * 1.6, cy]], u = 1 - t;
      return [0, 1].map(k => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
    const amostra = o => Array.from({ length: 49 }, (_, i) => bez(o, i / 48));
    const hw = (x, o = 9) => { const a = amostra(o); for (let i = 1; i < a.length; i++) if (a[i][0] >= x) { const p = a[i - 1], q = a[i], t = (x - p[0]) / (q[0] - p[0] || 1); return cy - (p[1] + (q[1] - p[1]) * t); } return 0; };
    const borda = o => { const a = amostra(o); return "M" + a.map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " L" + a.slice().reverse().map(p => f1(p[0]) + "," + f1(2 * cy - p[1])).join(" L") + "Z"; };
    const ash = mix(c.acc2, "#f6e7c4", .72), ashD = mix(ash, "#000000", .28);
    let s = `<defs><clipPath id="ID-dentro"><path d="${borda(8)}"/></clipPath></defs>`;
    s += `<g class="dz" data-k="slide" mask="url(#ID-mz)"><path d="${borda(0)}" fill="${ash}" stroke="${ashD}" stroke-width="1.2"/>`;
    // ripas de cedro acompanhando a curva do casco até a proa
    const tons = [c.acc2, mix(c.acc2, "#000000", .3), mix(c.acc2, "#ffffff", .15), mix(c.acc2, "#000000", .5), mix(c.acc2, "#e0a050", .4), mix(c.acc2, "#000000", .18)];
    const dentro = amostra(8), n = 18;
    s += `<g clip-path="url(#ID-dentro)"><rect x="${L0}" y="0" width="${f1(tip - L0)}" height="${H}" fill="${mix(c.acc2, "#000000", .35)}"/>`;
    for (let i = 0; i < n; i++) {
      const f0 = -1 + 2 * i / n, f1_ = -1 + 2 * (i + 1) / n;
      const ida = dentro.map(([x, y]) => f1(x) + "," + f1(cy + f0 * (cy - y))), volta = dentro.slice().reverse().map(([x, y]) => f1(x) + "," + f1(cy + f1_ * (cy - y)));
      s += `<path d="M${ida.join(" L")} L${volta.join(" L")}Z" fill="${tons[(i * 7) % tons.length]}"/>`;
    }
    s += `<rect x="${L0}" y="${f1(cy - mw)}" width="${f1(tip - L0)}" height="${2 * mw}" fill="url(#ID-brilho)"/></g>`;
    // fendas da amurada, seguindo a borda
    for (let i = 0; i < 9; i++) {
      const t = .3 + i * .062, p = bez(4.3, t), q = bez(4.3, t + .01), a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
      s += `<rect x="-4.5" y="-1.3" width="9" height="2.6" rx="1.3" fill="${ashD}" transform="translate(${f1(p[0])},${f1(p[1])}) rotate(${f1(a)})"/>`;
      s += `<rect x="-4.5" y="-1.3" width="9" height="2.6" rx="1.3" fill="${ashD}" transform="translate(${f1(p[0])},${f1(2 * cy - p[1])}) rotate(${f1(-a)})"/>`;
    }
    // deque da proa
    s += `<path d="M${f1(tip - 6)},${cy} L${f1(tip - 48)},${f1(cy - hw(tip - 48) * .8)} Q${f1(tip - 56)},${cy} ${f1(tip - 48)},${f1(cy + hw(tip - 48) * .8)}Z" fill="${mix(ash, "#ffffff", .2)}" stroke="${ashD}" stroke-width="1"/>`;
    s += `<path d="M${f1(tip - 10)},${cy} H${f1(tip - 46)}" stroke="${ashD}" stroke-width="1.2"/></g>`;
    // banco de palhinha entre duas travessas
    const bx = X0 + w * .5, by = hw(bx + 15) + 3;
    s += `<g class="dz" data-k="fade"><rect x="${bx}" y="${f1(cy - by)}" width="30" height="${f1(2 * by)}" fill="url(#ID-palha)"/>`;
    s += `<rect x="${bx - 5}" y="${f1(cy - hw(bx) - 4)}" width="6" height="${f1(2 * hw(bx) + 8)}" rx="2" fill="${ash}" stroke="${ashD}" stroke-width="1"/><rect x="${bx + 29}" y="${f1(cy - hw(bx + 32) - 4)}" width="6" height="${f1(2 * hw(bx + 32) + 8)}" rx="2" fill="${ash}" stroke="${ashD}" stroke-width="1"/></g>`;
    // dois remos deitados e cruzados (cabo para a proa, pá para a popa)
    const remo = (x1, y1, x2, y2, cor, veio) => {
      const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, len = Math.hypot(x2 - x1, y2 - y1), b0 = len - 58;
      return `<g class="dz" data-k="slide"><g transform="translate(${f1(x1)},${f1(y1)}) rotate(${f1(a)})" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))">`
        + `<ellipse cx="0" cy="0" rx="7.5" ry="5.5" fill="${cor}"/><rect x="4" y="-3" width="${f1(b0 - 2)}" height="6" rx="3" fill="${cor}"/>`
        + `<path d="M${f1(b0)},-3 C${f1(b0 + 20)},-12.5 ${f1(len - 12)},-13 ${f1(len)},-5 Q${f1(len + 3)},0 ${f1(len)},5 C${f1(len - 12)},13 ${f1(b0 + 20)},12.5 ${f1(b0)},3Z" fill="${cor}"/>`
        + `<path d="M${f1(b0 + 12)},0 L${f1(len - 6)},0" stroke="${veio}" stroke-width="1.2" stroke-opacity=".7"/></g></g>`;
    };
    s += remo(X0 + w * .9, cy + 10, X0 + w * .14, cy - 28, "#5a3a2a", "#7a5340");
    s += remo(X0 + w * .84, cy - 14, X0 + w * .08, cy + 28, mix(ash, "#ffffff", .25), ashD);
    return s;
  },
  rede(X0, X1, H, c, R) {
    const w = X1 - X0, t1 = X0 + w * .22, t2 = X0 + w * .86, esc = "url(#ID-tronco2)", veia = mix(c.acc2, "#000000", .55);
    let s = `<g class="dz" data-k="rise"><rect x="${f1(t1 - 9)}" y="-10" width="18" height="${H + 20}" fill="${esc}"/><rect x="${f1(t2 - 11)}" y="-10" width="22" height="${H + 20}" fill="${esc}"/></g>`;
    s += `<g class="dz" data-k="draw" stroke="${mix(c.acc, "#ffffff", .3)}" stroke-width="1.6" fill="none"><path class="dl" pathLength="1" d="M${f1(t1 + 9)},${f1(H * .3)} L${f1(t1 + 40)},${f1(H * .5)}"/><path class="dl" pathLength="1" d="M${f1(t2 - 11)},${f1(H * .3)} L${f1(t2 - 42)},${f1(H * .5)}"/></g>`;
    s += `<g class="dz" data-k="fade"><path d="M${f1(t1 + 40)},${f1(H * .5)} C${f1(t1 + 70)},${f1(H * .84)} ${f1(t2 - 72)},${f1(H * .84)} ${f1(t2 - 42)},${f1(H * .5)} C${f1(t2 - 80)},${f1(H * .64)} ${f1(t1 + 78)},${f1(H * .64)} ${f1(t1 + 40)},${f1(H * .5)}Z" fill="${c.acc2}"/>`;
    for (let i = 1; i < 5; i++) { const x = t1 + 40 + i * (t2 - t1 - 82) / 5; s += `<path d="M${f1(x)},${f1(H * .56)} L${f1(x)},${f1(H * .74)}" stroke="${c.acc}" stroke-width="3" stroke-opacity=".8"/>`; }
    s += `</g>`;
    return s + folhaLarga(t1 + 6, H * .2, -55, 64, 16, c.acc2, veia) + folhaLarga(t1 + 4, H * .34, -12, 54, 14, mix(c.acc2, "#000000", .3), veia);
  },
  corda(X0, X1, H, c, R) {
    const w = X1 - X0, d = `M${X0 - 20},${f1(H * .7)} C${f1(X0 + w * .25)},${f1(H * .2)} ${f1(X0 + w * .45)},${f1(H * 1.05)} ${f1(X0 + w * .62)},${f1(H * .55)} S${f1(X0 + w * .9)},${f1(H * .15)} ${f1(X1 + 10)},${f1(H * .4)}`;
    let s = `<g class="dz" data-k="draw" fill="none" stroke-linecap="round"><path class="dl" pathLength="1" d="${d}" stroke="${mix(c.acc2, "#000000", .35)}" stroke-width="13"/><path class="dl" pathLength="1" d="${d}" stroke="${c.acc2}" stroke-width="9"/></g>`;
    s += `<g class="dz" data-k="fade"><path d="${d}" fill="none" stroke="${mix(c.acc2, "#ffffff", .55)}" stroke-width="9" stroke-dasharray="3 9" stroke-opacity=".7"/></g>`;
    const mx = X0 + w * .62, my = H * .55;
    return s + `<g class="dz" data-k="rise"><g transform="translate(${f1(mx)},${f1(my - 4)}) scale(.7) rotate(12)">${ICONES.mosquetao(c.acc, "#0b0a0a").replace(/class="ic[l]?"( pathLength="1")?/g, "")}</g></g>`;
  },
  // ---------------- câmera de trilha ----------------
  visor(X0, X1, H, c, R) {
    const w = X1 - X0, cx = X0 + w * .34, cy = H / 2, k = c.acc;
    let s = `<g class="dz" data-k="fade"><rect x="${X0 - 140}" y="0" width="${w + 160}" height="${H}" fill="url(#ID-scan)" mask="url(#ID-mz)"/></g>`;
    s += `<g class="dz" data-k="draw" stroke="${k}" stroke-width="2.6" fill="none" stroke-linecap="round">`;
    const p = d => s += `<path class="dl" pathLength="1" d="${d}"/>`;
    p(`M${cx - 30},${cy} A30,30 0 1 1 ${cx + 30},${cy} A30,30 0 1 1 ${cx - 30},${cy}`);
    p(`M${cx - 46},${cy} H${cx - 12} M${cx + 12},${cy} H${cx + 46}`); p(`M${cx},${cy - 46} V${cy - 12} M${cx},${cy + 12} V${cy + 46}`);
    for (let i = -2; i <= 2; i++) if (i) p(`M${cx + i * 9},${cy - 4} V${cy + 4}`);
    s += `</g>`;
    const bx = X1 - 82;
    s += `<g class="dz" data-k="fade"><rect x="${bx}" y="26" width="52" height="24" rx="4" fill="none" stroke="${k}" stroke-width="2.6"/><rect x="${bx + 52}" y="33" width="5" height="10" rx="1.5" fill="${k}"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${bx + 5 + i * 15.5}" y="31" width="12" height="14" rx="1.5" fill="${k}"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${bx + 2 + i * 13}" y="${f1(H - 30 - i * 9)}" width="8" height="${f1(10 + i * 9)}" rx="1.5" fill="${k}" opacity="${i < 3 ? 1 : .35}"/>`;
    s += `</g><g class="dz" data-k="fade"><circle class="pisca" cx="${bx + 50}" cy="${f1(H / 2 + 2)}" r="8" fill="${c.acc2}" style="filter:drop-shadow(0 0 6px ${c.acc2})"/></g>`;
    return s;
  },
  tarja(X0, X1, H, c, R) {
    const w = X1 - X0, y0 = H / 2 - 24, k = c.acc2;
    let s = `<g class="dz" data-k="slide"><rect x="${X0 - 30}" y="${y0}" width="${w + 60}" height="48" fill="rgba(0,0,0,.55)"/><path d="M${X0 - 30},${y0} H${X1 + 30} M${X0 - 30},${y0 + 48} H${X1 + 30}" stroke="${k}" stroke-opacity=".6" stroke-width="1.5"/></g>`;
    const ic = [
      x => `<circle cx="${x}" cy="${H / 2}" r="11" fill="none" stroke="${k}" stroke-width="2.4"/><path d="M${x},${H / 2 - 11} A11,11 0 0 1 ${x},${H / 2 + 11}Z" fill="${k}"/>`,
      x => `<circle cx="${x}" cy="${H / 2}" r="11" fill="${k}"/><circle cx="${x + 5}" cy="${H / 2 - 4}" r="9.5" fill="#0c0d0c"/>`,
      x => `<rect x="${x - 3.5}" y="${H / 2 - 13}" width="7" height="20" rx="3.5" fill="none" stroke="${k}" stroke-width="2.2"/><circle cx="${x}" cy="${H / 2 + 9}" r="5.5" fill="${k}"/>`,
      x => `<rect x="${x - 16}" y="${H / 2 - 8}" width="28" height="16" rx="2.5" fill="none" stroke="${k}" stroke-width="2.2"/><rect x="${x + 12}" y="${H / 2 - 3.5}" width="3.5" height="7" fill="${k}"/><rect x="${x - 13}" y="${H / 2 - 5}" width="16" height="10" fill="${k}"/>`,
      x => [0, 1, 2, 3].map(i => `<rect x="${x - 12 + i * 7}" y="${f1(H / 2 + 9 - 5 - i * 4)}" width="4.5" height="${5 + i * 4}" fill="${k}"/>`).join(""),
    ];
    ic.forEach((f, i) => s += `<g class="dz" data-k="rise">${f(X0 + 26 + i * (w - 40) / ic.length)}</g>`);
    return s;
  },
  leds(X0, X1, H, c, R) {
    const w = X1 - X0, cols = 5, rows = 3, gx = 28, gy = 30, x0 = X0 + w * .5 - (cols - 1) * gx / 2, y0 = H / 2 - (rows - 1) * gy / 2;
    let s = `<g class="dz" data-k="fade"><rect x="${x0 - 26}" y="${y0 - 26}" width="${(cols - 1) * gx + 52}" height="${(rows - 1) * gy + 52}" rx="14" fill="#141414" stroke="#2c2c2c" stroke-width="2"/></g>`;
    const ord = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ord.push([i, j, Math.hypot(i - (cols - 1) / 2, j - 1)]);
    ord.sort((a, b) => a[2] - b[2]).forEach(([i, j]) => {
      const x = x0 + i * gx, y = y0 + j * gy;
      s += `<g class="dz" data-k="fade"><circle cx="${x}" cy="${y}" r="24" fill="url(#ID-glow)"/><circle cx="${x}" cy="${y}" r="9" fill="${mix(c.acc2, "#000000", .3)}" stroke="#3a3a3a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="${mix(c.acc2, "#ffffff", .45)}"/></g>`;
    });
    return s;
  },
  pir(X0, X1, H, c, R) {
    const ox = X1 - 26, oy = H / 2, k = c.acc2;
    let s = `<g class="dz" data-k="draw" stroke="${k}" fill="none" stroke-linecap="round">`;
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * .17; s += `<path class="dl" pathLength="1" d="M${ox - 30},${oy} L${f1(ox + Math.cos(a) * 340)},${f1(oy + Math.sin(a) * 340)}" stroke-width="1.6" stroke-opacity=".55"/>`; }
    for (const r of [90, 160, 230, 300]) { const a1 = Math.PI - .55, a2 = Math.PI + .55; s += `<path class="dl" pathLength="1" d="M${f1(ox + Math.cos(a1) * r)},${f1(oy + Math.sin(a1) * r)} A${r},${r} 0 0 1 ${f1(ox + Math.cos(a2) * r)},${f1(oy + Math.sin(a2) * r)}" stroke-width="2.6" stroke-dasharray="none"/>`; }
    s += `</g><g class="dz" data-k="fade">`;
    [[ox - 125, oy - 22], [ox - 200, oy + 34], [ox - 268, oy - 8]].forEach(([x, y]) => s += `<circle class="pisca" cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${k}" style="filter:drop-shadow(0 0 6px ${k})"/>`);
    return s + `</g>`;
  },
  camuflagem(X0, X1, H, c, R) {
    const cores = [c.acc2, mix(c.acc2, "#000000", .5), mix(c.acc2, "#ffffff", .22), "#1a1712", mix(c.acc2, "#8a6a3a", .5)];
    let s = `<g class="dz" data-k="fade" mask="url(#ID-mz)"><rect x="${X0 - 140}" y="-10" width="${X1 - X0 + 170}" height="${H + 20}" fill="${mix(c.acc2, "#000000", .3)}"/>`;
    for (let i = 0; i < 46; i++) {
      const cx = X0 - 130 + R() * (X1 - X0 + 160), cy = -10 + R() * (H + 20), r = 14 + R() * 26, n = 8, pts = [];
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, rr = r * (.6 + R() * .6); pts.push([cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr]); }
      let d = "";
      pts.forEach((p, j) => { const q = pts[(j + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (j ? "" : `M${f1((pts[n - 1][0] + p[0]) / 2)},${f1((pts[n - 1][1] + p[1]) / 2)}`) + ` Q${f1(p[0])},${f1(p[1])} ${f1(m[0])},${f1(m[1])}`; });
      s += `<path d="${d}Z" fill="${cores[i % cores.length]}"/>`;
    }
    return s + `</g>`;
  },
  sd(X0, X1, H, c, R) {
    let s = "";
    for (let i = 0; i < 6; i++) { const x = X1 - 168 + i * 24; s += `<g class="dz" data-k="rise"><rect x="${x}" y="14" width="14" height="${i === 0 ? 30 : 44}" rx="2.5" fill="url(#ID-ouro)"/></g>`; }
    s += `<g class="dz" data-k="draw" stroke="${c.acc}" stroke-opacity=".35" stroke-width="2" fill="none">`;
    for (let i = 0; i < 3; i++) s += `<path class="dl" pathLength="1" d="M${X1 - 168},${H - 52 + i * 14} H${X1 - 40 - i * 30}"/>`;
    return s + `</g>`;
  },
  correia(X0, X1, H, c, R) {
    const w = X1 - X0, tx = X0 + w * .5, tw = 116, k = c.acc2;
    let s = `<g class="dz" data-k="rise"><rect x="${tx}" y="-10" width="${tw}" height="${H + 20}" fill="url(#ID-tronco)"/>`;
    for (let i = 0; i < 7; i++) { const x = tx + 10 + i * 15 + R() * 5; s += `<path d="M${f1(x)},-10 C${f1(x + 6)},${f1(H * .3)} ${f1(x - 6)},${f1(H * .6)} ${f1(x + 3)},${H + 10}" stroke="${mix(k, "#000000", .55)}" stroke-width="${f1(2 + R() * 2)}" fill="none"/>`; }
    s += `</g><g class="dz" data-k="slide"><rect x="${X0 + 10}" y="${f1(H * .5 - 16)}" width="${w + 20}" height="32" fill="#1b1d1a" stroke="#000" stroke-width="1.5"/>`;
    s += `<path d="M${X0 + 14},${f1(H * .5 - 11)} H${X1 + 20} M${X0 + 14},${f1(H * .5 + 11)} H${X1 + 20}" stroke="${c.acc}" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="6 5"/></g>`;
    const bx = X0 + w * .3;
    s += `<g class="dz" data-k="fade"><rect x="${f1(bx - 22)}" y="${f1(H * .5 - 30)}" width="44" height="60" rx="8" fill="none" stroke="${c.acc}" stroke-width="5"/><rect x="${f1(bx - 3)}" y="${f1(H * .5 - 30)}" width="6" height="60" fill="${c.acc}"/></g>`;
    return s;
  },
  noturna(X0, X1, H, c, R) {
    const w = X1 - X0, cx = X0 + w * .52, cy = H / 2, r = 64, k = c.acc2;
    let s = `<defs><clipPath id="ID-nvc"><circle cx="${f1(cx)}" cy="${cy}" r="${r}"/></clipPath></defs>`;
    s += `<g class="dz" data-k="fade"><circle cx="${f1(cx)}" cy="${cy}" r="${r}" fill="url(#ID-nv)"/><g clip-path="url(#ID-nvc)"><rect x="${f1(cx - r)}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="url(#ID-scan)"/>`;
    s += linhaMata(cx - r, cx + r, cy + 30, 26, mix(k, "#000000", .75), R).replace('class="dz" data-k="rise" ', "");
    s += `</g><circle cx="${f1(cx)}" cy="${cy}" r="${r}" fill="none" stroke="${c.acc}" stroke-width="3.5"/>`;
    s += `<path d="M${f1(cx - r + 8)},${cy} H${f1(cx - 14)} M${f1(cx + 14)},${cy} H${f1(cx + r - 8)} M${f1(cx)},${cy - r + 8} V${cy - 14} M${f1(cx)},${cy + 14} V${cy + r - 8}" stroke="${mix(k, "#ffffff", .3)}" stroke-opacity=".7" stroke-width="1.6"/></g>`;
    s += `<g class="dz" data-k="fade">`;
    [[cx + 22, cy + 10], [cx - 30, cy + 20]].forEach(([x, y]) => s += `<g class="pisca"><circle cx="${f1(x)}" cy="${f1(y)}" r="3.6" fill="#f6fff2" style="filter:drop-shadow(0 0 5px #fff)"/><circle cx="${f1(x + 11)}" cy="${f1(y)}" r="3.6" fill="#f6fff2" style="filter:drop-shadow(0 0 5px #fff)"/></g>`);
    s += `</g><g class="dz" data-k="fade"><path d="M${f1(cx + r + 28)},${cy - 30} a22,22 0 1 0 14,40 a17,17 0 1 1 -14,-40Z" fill="${c.acc}"/></g>`;
    return s;
  },
  binoculo(X0, X1, H, c, R) {
    const w = X1 - X0, r = 46, c1 = X0 + w * .34, c2 = c1 + 2 * r - 12, cy = H / 2;
    let s = `<defs><clipPath id="ID-bc"><circle cx="${f1(c1)}" cy="${cy}" r="${r}"/><circle cx="${f1(c2)}" cy="${cy}" r="${r}"/></clipPath></defs>`;
    s += `<g class="dz" data-k="fade"><g clip-path="url(#ID-bc)"><rect x="${f1(c1 - r)}" y="${cy - r}" width="${f1(c2 - c1 + 2 * r)}" height="${2 * r}" fill="url(#ID-ceu2)"/>`;
    s += linhaMata(c1 - r, c2 + r, cy + 26, 30, "#0d140d", R).replace('class="dz" data-k="rise" ', "");
    s += `<rect x="${f1(c1 - r)}" y="${cy + 26}" width="${f1(c2 - c1 + 2 * r)}" height="${r}" fill="#0d140d"/>`;
    s += `<path d="M${f1(c1 - 40)},${cy - 40} Q${f1(c1)},${cy - 24} ${f1(c1 + 50)},${cy - 50}" stroke="#0d140d" stroke-width="5" fill="none"/>`;
    for (let i = 0; i < 5; i++) s += folha(c1 - 30 + i * 18, cy - 36 - i * 2 + (i % 2) * 8, (i % 2 ? 60 : -70) + i * 6, 22, 7, "#0d140d");
    s += `</g><circle cx="${f1(c1)}" cy="${cy}" r="${r}" fill="none" stroke="${c.acc}" stroke-width="4"/><circle cx="${f1(c2)}" cy="${cy}" r="${r}" fill="none" stroke="${c.acc}" stroke-width="4"/>`;
    s += `<path d="M${f1(c2 - 24)},${cy} H${f1(c2 + 24)} M${f1(c2)},${cy - 24} V${cy + 24}" stroke="${c.acc}" stroke-width="1.8" stroke-opacity=".8"/></g>`;
    return s;
  },
  mapa(X0, X1, H, c, R) {
    const w = X1 - X0, mx = X0 + w * .62, my = H * .55;
    let s = `<g class="dz" data-k="draw" fill="none" stroke="${c.acc2}" stroke-opacity=".6" stroke-width="1.6">`;
    for (let k = 1; k <= 6; k++) {
      const n = 12, pts = [];
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, rr = k * 15 * (.85 + R() * .3); pts.push([mx + Math.cos(a) * rr * 1.4, my + Math.sin(a) * rr]); }
      let d = "";
      pts.forEach((p, j) => { const q = pts[(j + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (j ? "" : `M${f1((pts[n - 1][0] + p[0]) / 2)},${f1((pts[n - 1][1] + p[1]) / 2)}`) + ` Q${f1(p[0])},${f1(p[1])} ${f1(m[0])},${f1(m[1])}`; });
      s += `<path class="dl" pathLength="1" d="${d}Z"/>`;
    }
    s += `</g>`;
    const tr = t => [X0 - 20 + t * (w * .55), H - 20 - Math.sin(t * Math.PI * 1.3) * 50 - t * 30];
    for (let i = 0; i <= 14; i++) { const [x, y] = tr(i / 14); s += `<g class="dz" data-k="fade"><circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="${c.acc}"/></g>`; }
    const [px, py] = tr(1);
    s += `<g class="dz" data-k="rise"><path transform="translate(${f1(px + 8)},${f1(py - 30)}) scale(.62)" d="M0,44 C-6,28 -27,10 -27,-12 A27,27 0 1 1 27,-12 C27,10 6,28 0,44Z" fill="${c.acc}" stroke="#0c100e" stroke-width="3"/>`;
    s += `<circle cx="${f1(px + 8)}" cy="${f1(py - 37.5)}" r="6" fill="#0c100e"/></g>`;
    s += `<g class="dz" data-k="fade"><path d="M${X1 - 52},44 L${X1 - 44},20 L${X1 - 36},44 L${X1 - 44},38Z" fill="${c.acc}"/><text x="${X1 - 44}" y="64" text-anchor="middle" font-family="Inter SB" font-size="16" fill="${c.acc}">N</text></g>`;
    return s;
  },
};

/* ---------------- contorno do painel (k = escala do tamanho) ---------------- */
function contorno(forma, w, H, endW, k) {
  const r = forma === "round" || forma === "wave" ? H / 2 : 22 * k, q = 6 * k;
  switch (forma) {
    case "chevron": case "hex": return `M0,0 H${f1(w - endW)} L${f1(w)},${f1(H / 2)} L${f1(w - endW)},${H} H0Z`;
    case "brush": case "none": return `M0,0 H${f1(w)} V${H} H0Z`;
    case "fita": return `M0,0 H${f1(w)} L${f1(w - endW)},${H} H0Z`;
    case "rect": return `M0,0 H${f1(w - q)} Q${f1(w)},0 ${f1(w)},${f1(q)} V${f1(H - q)} Q${f1(w)},${H} ${f1(w - q)},${H} H0Z`;
    case "sd": return `M0,0 H${f1(w - 44 * k)} L${f1(w)},${f1(44 * k)} V${f1(H - 10 * k)} Q${f1(w)},${H} ${f1(w - 10 * k)},${H} H0Z`;
    case "tag": { const p = 22 * k, rr = 8 * k, hx = 20 * k, hr = 5.5 * k;
      return `M0,${f1(H / 2)} L${f1(p)},0 H${f1(w - rr)} Q${f1(w)},0 ${f1(w)},${f1(rr)} V${f1(H - rr)} Q${f1(w)},${H} ${f1(w - rr)},${H} H${f1(p)}Z `
        + `M${f1(hx + hr)},${f1(H / 2)} A${f1(hr)},${f1(hr)} 0 1 0 ${f1(hx - hr)},${f1(H / 2)} A${f1(hr)},${f1(hr)} 0 1 0 ${f1(hx + hr)},${f1(H / 2)}Z`; }
    case "wave": return `M0,0 H${f1(w - r)} A${r},${r} 0 0 1 ${f1(w - r)},${H} C${f1(w * .62)},${H} ${f1(w * .46)},${f1(H - 16 * k)} ${f1(w * .26)},${f1(H - 8 * k)} S${f1(w * .06)},${H} 0,${H}Z`;
    default: return `M0,0 H${f1(w - r)} A${r},${r} 0 0 1 ${f1(w)},${f1(r)} V${f1(H - r)} A${r},${r} 0 0 1 ${f1(w - r)},${H} H0Z`;
  }
}
const hexD = r => { let d = ""; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; d += (i ? "L" : "M") + f1(r * Math.cos(a)) + "," + f1(r * Math.sin(a)); } return d + "Z"; };

/* ================= etiqueta de um tema novo =================
   Dois tamanhos: "mini" (padrão, 04/12/2026: discreta, ~metade da altura) e "completo" (o desenho grande).
   A decoração da direita é desenhada numa caixa virtual de 300 × 156 e reduzida pela escala k. */
const TAMANHOS = {
  mini:     { D: 84,  H: 78,  nm: 40, nmLH: 46, sci: 22, sciLH: 28, chip: 12.5, ls: 1.8, tab: 24, bw: 2.5 },
  completo: { D: 164, H: 156, nm: 56, nmLH: 62, sci: 31, sciLH: 38, chip: 17,   ls: 2.5, tab: 0,  bw: 4 },
};
let UID = 0;
// selo do tema (círculo/hexágono, ícone e cores); a etiqueta e o encerramento (15/12/2026) desenham o mesmo selo
function seloMarkup(id, tema, cfg, c, RM) {
  const m = tema.med, D = RM * 2;
  let md = "";
    const kr = RM / 82, forma = r => m.forma === "hex" ? `<path d="${hexD(r * 1.08)}"` : `<circle r="${f1(r)}"`;
    md = `<defs><clipPath id="${id}-mc">${forma(RM - 6 * kr)}/></clipPath></defs>`;
    if (m.folhas) {
      const esc = mix(c.acc2, "#000000", .35);
      [[150, 64, esc], [178, 70, c.acc2], [206, 66, esc], [234, 60, c.acc2], [124, 56, c.acc2], [262, 50, esc], [98, 48, esc]].forEach(([a, L, cor]) => {
        const rad = a * Math.PI / 180;
        md += folha(Math.cos(rad) * (RM - 12 * kr), Math.sin(rad) * (RM - 12 * kr), a, L * kr, 15 * kr, cor, "mdl");
      });
    }
    const fundoMed = rgba(c.panel, .96), sw = Math.max(2.4, 5 * kr);
    if (m.estilo === "solid") {
      md += `${forma(RM)} fill="${c.acc}" stroke="rgba(8,10,9,.9)" stroke-width="${f1(Math.max(2, 3 * kr))}"/>${forma(RM - 9 * kr)} fill="none" stroke="#0c100e" stroke-width="${f1(Math.max(1.6, 3 * kr))}"/>`;
      md += `<g class="mdi" transform="scale(${f1(RM / 76 * 100) / 100})">${iconeSelo(tema, cfg, "#0c100e", c.acc)}</g>`;
    } else if (m.estilo === "anel") {
      md += `${forma(RM)} fill="${rgba(c.panel, .55)}" stroke="${c.acc}" stroke-width="${f1(Math.max(2, 2.5 * kr))}"/>`;
      md += `<g class="mdi" transform="scale(${f1(RM / 92 * 100) / 100})">${iconeSelo(tema, cfg, c.acc, rgba(c.panel, .9))}</g>`;
    } else if (m.estilo === "carimbo") {
      md += `${forma(RM + 2 * kr)} fill="${rgba(c.panel, .97)}" stroke="rgba(8,10,9,.85)" stroke-width="${f1(Math.max(1.6, 2.4 * kr))}"/>`;
      md += `<g transform="rotate(-10)">${forma(RM - 5 * kr)} fill="none" stroke="${c.acc2}" stroke-width="${f1(sw * .8)}"/>${forma(RM - 12 * kr)} fill="none" stroke="${c.acc2}" stroke-width="${f1(Math.max(1.2, 1.6 * kr))}"/>`;
      md += `<g class="mdi" transform="scale(${f1(RM / 84 * 100) / 100})">${iconeSelo(tema, cfg, c.acc2, c.panel)}</g></g>`;
    } else {
      md += `${forma(RM)} fill="${fundoMed}" stroke="${c.acc}" stroke-width="${f1(sw)}"/>${forma(RM - 11 * kr)} fill="none" stroke="${c.acc}" stroke-width="${f1(Math.max(1.2, 1.8 * kr))}"/>`;
      if (m.estilo === "colmeia") md += `<rect x="${-RM}" y="${-RM}" width="${D}" height="${D}" fill="url(#${id}-colmeia)" clip-path="url(#${id}-mc)"/>`;
      md += `<g class="mdi" transform="scale(${f1(RM / 80 * 100) / 100})">${iconeSelo(tema, cfg, c.acc, fundoMed)}</g>`;
    }
  return md;
}
// o selo sozinho, centrado em 0,0 (encerramento): SVG que cabe em ±1,3·RM
function seloIsolado(tema, cfg, RM) {
  if (!tema.med || tema.med.estilo === "nenhum") return "";
  const id = "s" + (++UID), c = { acc: cfg.acc, acc2: cfg.acc2, panel: cfg.panel }, v = f1(RM * 1.3);
  const pat = tema.med.estilo === "colmeia"
    ? `<pattern id="${id}-colmeia" width="20.78" height="36" patternUnits="userSpaceOnUse"><path d="M10.39,0 L20.78,6 V18 L10.39,24 L0,18 V6Z M0,18 V30 L10.39,36 M20.78,18 V30 L10.39,36" fill="none" stroke="${c.acc}" stroke-opacity=".32" stroke-width="1.4"/></pattern>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-v} ${-v} ${v * 2} ${v * 2}" width="100%" height="100%" style="overflow:visible"><defs>${pat}</defs>${seloMarkup(id, tema, cfg, c, RM)}</svg>`;
}

function construir(tema, cfg) {
  if (tema.tipo === "e6") return construirE6(cfg);
  const id = "t" + (++UID), c = { acc: cfg.acc, acc2: cfg.acc2, panel: cfg.panel };
  const Z = TAMANHOS[cfg.estilo] || TAMANHOS.mini, mini = Z === TAMANHOS.mini;
  const m = tema.med, semMed = m.estilo === "nenhum";
  const D = semMed ? 0 : Z.D, RM = D / 2, H = Z.H, k = H / 156, R = rng(7);
  const FN = cfg.fonteNome || "Lato Black", FS = cfg.fonteSci || "Segoe UI Italic";
  const code = cfg.iucn, lab = code ? (cfg.iucnLbl || IUCN[code][0]) : "", fc = Z.chip, spL = cfg.spLbl || "SPECIES";
  const wChips = medir(spL, `600 ${fc}px "Inter SB"`, Z.ls) + fc * 1.6 + (code ? medir(code, `600 ${fc - 1}px "Inter SB"`, 1) + fc * 1.3 + medir(lab, `600 ${fc - 1}px "Inter SB"`, 1.5) + 22 : 0);
  const wTxt = Math.max(medir(cfg.nome, `${Z.nm}px "${FN}"`), medir(cfg.sci, `${Z.sci}px "${FS}"`) + 10);
  const tw = mini ? wTxt : Math.max(wTxt, wChips);
  const endW = { chevron: H * .32, hex: H * .32, round: H * .5, wave: H * .5, brush: 30 * k, pill: 22 * k, rect: 10 * k, sd: 14 * k, fita: H * .3, tag: 12 * k, none: 0 }[tema.forma];
  const DV = 200, temDeco = tema.deco !== "nenhuma", decoW = temDeco ? DV * k : 0;   // 04/12/2026: 300 -> 200 (etiqueta mais curta)
  const textX = semMed ? (tema.forma === "tag" ? 34 * k + 12 : (tema.extra === "barra" ? 20 : 4)) : RM + (mini ? 20 : 30);
  const X0 = textX + tw + (temDeco ? 22 * k : 22 * k), cw = X0 + decoW + endW;
  const ext = tema.extra === "chevrons" ? 76 * k : 0;
  const top = mini ? Z.tab + 6 : (Math.max(D, H) + 44 - H) / 2;
  const Ht = mini ? top + Math.max(H, D) + 12 : Math.max(D, H) + 44;
  const shape = contorno(tema.forma, cw, H, endW, k);
  const bord = { acc: c.acc, acc2: c.acc2, grad: `url(#${id}-bd)`, none: "none" }[tema.borda];

  // ---- painel (SVG) ----
  let defs = `<clipPath id="${id}-cl"><path d="${shape}" clip-rule="evenodd"/></clipPath>
    <linearGradient id="${id}-bd" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${c.acc}"/><stop offset=".45" stop-color="${c.acc}"/><stop offset="1" stop-color="${c.acc2}"/></linearGradient>
    <linearGradient id="${id}-pf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c.panel, "#ffffff", .07)}" stop-opacity="${cfg.alpha}"/><stop offset="1" stop-color="${c.panel}" stop-opacity="${cfg.alpha}"/></linearGradient>
    <linearGradient id="${id}-sombra" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${c.panel}" stop-opacity="${cfg.alpha}"/><stop offset=".7" stop-color="${c.panel}" stop-opacity="${f1(cfg.alpha * 60) / 100}"/><stop offset="1" stop-color="${c.panel}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}-ceu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c.acc2, "#000000", .35)}"/><stop offset=".55" stop-color="${c.acc2}"/><stop offset="1" stop-color="${mix(c.acc, "#ffffff", .25)}"/></linearGradient>
    <linearGradient id="${id}-agua" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c.acc, "#ffffff", .45)}"/><stop offset="1" stop-color="${c.acc2}"/></linearGradient>
    <linearGradient id="${id}-mg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity="1"/></linearGradient>
    <mask id="${id}-mz" maskUnits="userSpaceOnUse" x="-30" y="-10" width="420" height="176"><rect x="-30" y="-10" width="420" height="176" fill="url(#${id}-mg2)"/></mask>
    <linearGradient id="${id}-mg2" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".19" stop-color="#fff" stop-opacity="1"/></linearGradient>
    <mask id="${id}-mzr" maskUnits="userSpaceOnUse" x="${f1(X0 - 12)}" y="-60" width="${f1(decoW + endW + 300)}" height="${H + 120}"><rect x="${f1(X0 - 12)}" y="-60" width="${f1(decoW + endW + 300)}" height="${H + 120}" fill="url(#${id}-mg3)"/></mask>
    <linearGradient id="${id}-mg3" gradientUnits="userSpaceOnUse" x1="${f1(X0 - 12)}" x2="${f1(X0 + 34 * k + 6)}" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
    <pattern id="${id}-colmeia" width="20.78" height="36" patternUnits="userSpaceOnUse"><path d="M10.39,0 L20.78,6 V18 L10.39,24 L0,18 V6Z M0,18 V30 L10.39,36 M20.78,18 V30 L10.39,36" fill="none" stroke="${c.acc}" stroke-opacity=".32" stroke-width="1.4"/></pattern>
    <pattern id="${id}-listra" width="${f1(22 * k + 8)}" height="${H}" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><rect width="${f1((22 * k + 8) / 2)}" height="${H}" fill="${c.acc2}" fill-opacity=".55"/></pattern>
    <filter id="${id}-rf" x="-5%" y="-40%" width="110%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="${f1(0.011 / k * 1000) / 1000} ${f1(0.2 / k * 100) / 100}" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${f1(24 * k)}" xChannelSelector="R" yChannelSelector="G"/></filter>
    <pattern id="${id}-scan" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="1.6" fill="${c.acc}" fill-opacity=".1"/></pattern>
    <radialGradient id="${id}-glow"><stop offset="0" stop-color="${c.acc2}" stop-opacity=".95"/><stop offset=".45" stop-color="${c.acc2}" stop-opacity=".35"/><stop offset="1" stop-color="${c.acc2}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-nv"><stop offset="0" stop-color="${mix(c.acc2, "#ffffff", .15)}" stop-opacity=".75"/><stop offset=".7" stop-color="${mix(c.acc2, "#000000", .55)}"/><stop offset="1" stop-color="${mix(c.acc2, "#000000", .85)}"/></radialGradient>
    <linearGradient id="${id}-ouro" x1="0" x2="1"><stop offset="0" stop-color="${mix(c.acc2, "#000000", .25)}"/><stop offset=".5" stop-color="${mix(c.acc2, "#ffffff", .35)}"/><stop offset="1" stop-color="${mix(c.acc2, "#000000", .25)}"/></linearGradient>
    <linearGradient id="${id}-tronco" x1="0" x2="1"><stop offset="0" stop-color="${mix(c.acc2, "#000000", .6)}"/><stop offset=".45" stop-color="${c.acc2}"/><stop offset="1" stop-color="${mix(c.acc2, "#000000", .65)}"/></linearGradient>
    <linearGradient id="${id}-ceu2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c.acc2, "#000000", .2)}"/><stop offset="1" stop-color="${mix(c.acc2, "#ffffff", .55)}"/></linearGradient>
    <linearGradient id="${id}-tronco2" x1="0" x2="1"><stop offset="0" stop-color="#20170e"/><stop offset=".45" stop-color="#5a4128"/><stop offset="1" stop-color="#1a130b"/></linearGradient>
    <linearGradient id="${id}-madeira" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c.acc2, "#ffffff", .22)}"/><stop offset=".55" stop-color="${c.acc2}"/><stop offset="1" stop-color="${mix(c.acc2, "#000000", .45)}"/></linearGradient>
    <linearGradient id="${id}-tarde" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c.panel}" stop-opacity="0"/><stop offset=".6" stop-color="${mix(c.acc, "#000000", .55)}" stop-opacity=".55"/><stop offset="1" stop-color="${mix(c.acc, "#000000", .2)}" stop-opacity=".85"/></linearGradient>
    <linearGradient id="${id}-brilho" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <pattern id="${id}-palha" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#3a2a1c"/><path d="M0,3 H6 M3,0 V6" stroke="#cfc6b4" stroke-width="1.3"/></pattern>
    <linearGradient id="${id}-feixe" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${c.acc2}" stop-opacity="0"/><stop offset=".7" stop-color="${c.acc2}" stop-opacity=".28"/><stop offset="1" stop-color="${c.acc2}" stop-opacity=".7"/></linearGradient>
    <linearGradient id="${id}-agua2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c.acc2, "#ffffff", .2)}"/><stop offset="1" stop-color="${mix(c.acc2, "#000000", .6)}"/></linearGradient>
    <linearGradient id="${id}-pin" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${mix(c.acc, "#ffffff", .15)}"/><stop offset=".6" stop-color="${c.acc}"/><stop offset="1" stop-color="${c.acc2}"/></linearGradient>
    <linearGradient id="${id}-pnb" x1="0" x2="1" y1="0" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="scale(${f1(cw)},1)"><stop offset="0" stop-color="${c.panel}" stop-opacity="${cfg.alpha}"/><stop offset="${f1((X0 - 30 * k) / cw * 100) / 100}" stop-color="${c.panel}" stop-opacity="${cfg.alpha}"/><stop offset="${f1((X0 + 70 * k) / cw * 100) / 100}" stop-color="${c.panel}" stop-opacity="0"/></linearGradient>`;
  // Transparência: vale para o fundo INTEIRO (painel + desenho/pincel/listras), não só para a cor lisa do painel;
  // nas cores de sempre (~0,9) o desenho fica como era. As letras continuam opacas.
  const opF = f1(Math.min(1, cfg.alpha / .9) * 100) / 100;
  let svg = "";
  if (tema.forma === "brush") {
    svg += `<g filter="url(#${id}-rf)" opacity="${opF}"><rect x="${f1(-40 * k)}" y="${f1(-8 * k)}" width="${f1(cw + 50 * k)}" height="${f1(H + 16 * k)}" fill="url(#${id}-pin)"/>`
      + `<rect x="${f1(cw * .1)}" y="${f1(-20 * k)}" width="${f1(cw * .5)}" height="${f1(9 * k)}" fill="${c.acc}"/><rect x="${f1(cw * .35)}" y="${f1(H + 12 * k)}" width="${f1(cw * .45)}" height="${f1(8 * k)}" fill="${c.acc}"/></g>`;
    svg += `<g filter="url(#${id}-rf)"><rect x="${f1(-20 * k)}" y="${f1(10 * k)}" width="${f1(cw)}" height="${f1(H - 20 * k)}" fill="url(#${id}-pnb)"/></g>`;
  } else if (tema.forma === "none") {
    svg += `<rect x="${-RM}" y="0" width="${f1(cw + RM)}" height="${H}" rx="${f1(H / 2)}" fill="url(#${id}-sombra)"/>`;
  } else {
    svg += `<path d="${shape}" fill="url(#${id}-pf)" fill-rule="evenodd"/>`;
    if (tema.extra === "listras") svg += `<path d="${shape}" fill="url(#${id}-listra)" fill-rule="evenodd" opacity="${opF}"/>`;
  }
  if (temDeco) svg += `<g clip-path="url(#${id}-cl)" opacity="${opF}"><g mask="url(#${id}-mzr)"><g transform="translate(${f1(X0)},0) scale(${f1(k * 1000) / 1000})">${(DECO[tema.deco](0, DV + endW / k, 156, c, R)).replaceAll("ID-", `${id}-`)}</g></g></g>`;
  if (tema.forma !== "brush" && tema.forma !== "none") svg += `<path d="${shape}" fill="none" stroke="${bord}" stroke-width="${Z.bw}" stroke-linejoin="round"/>`;
  if (tema.extra === "chevrons") {
    let s = `<g class="dz" data-k="slide">`;
    for (let i = 0; i < 2; i++) { const x = cw - endW + 16 * k + i * 28 * k, t = 13 * k; s += `<path d="M${f1(x)},0 L${f1(x + t)},0 L${f1(x + t + endW)},${f1(H / 2)} L${f1(x + t)},${H} L${f1(x)},${H} L${f1(x + endW)},${f1(H / 2)}Z" fill="${c.acc2}"/>`; }
    svg += s + `</g>`;
  }
  if (tema.extra === "cantos") {
    const a = 26 * Math.max(k, .65), o = 10 * Math.max(k, .6);
    svg += `<g class="dz" data-k="fade" fill="none" stroke="${c.acc}" stroke-width="${Z.bw + .5}" stroke-linecap="square"><path d="M${-o},${f1(-o + a)} V${-o} H${f1(-o + a)} M${f1(cw + o - a)},${-o} H${f1(cw + o)} V${f1(-o + a)} M${f1(cw + o)},${f1(H + o - a)} V${f1(H + o)} H${f1(cw + o - a)} M${f1(-o + a)},${f1(H + o)} H${-o} V${f1(H + o - a)}"/></g>`;
  }
  if (tema.extra === "risco") svg += `<g class="dz" data-k="draw"><path class="dl" pathLength="1" d="M${f1(-RM + 30 * k)},${f1(H + 12 * k)} C${f1(cw * .25)},${f1(H + 4 * k)} ${f1(cw * .55)},${f1(H - 2 * k)} ${f1(cw * .9)},${f1(H - 26 * k)}" stroke="${c.acc}" stroke-width="${Z.bw}" fill="none" stroke-linecap="round"/></g>`;
  if (tema.extra === "sublinhado") svg += `<g class="dz" data-k="draw"><path class="dl" pathLength="1" d="M${f1(textX)},${f1(H - 6)} H${f1(textX + tw)}" stroke="${c.acc}" stroke-width="${Z.bw}" stroke-linecap="round"/><circle cx="${f1(textX + tw + 10)}" cy="${f1(H - 6)}" r="${Z.bw + 1}" fill="${c.acc}"/></g>`;
  if (tema.extra === "barra") svg += `<g class="dz" data-k="rise"><rect x="0" y="${f1(H * .1)}" width="${f1(Z.bw + 3)}" height="${f1(H * .8)}" rx="${f1((Z.bw + 3) / 2)}" fill="${c.acc}"/></g><g class="dz" data-k="fade"><circle class="pisca" cx="${f1(textX + tw + 14)}" cy="${f1(H * .3)}" r="${f1(Z.bw + 1.5)}" fill="${c.acc2}"/></g>`;
  if (tema.extra === "pautas") {
    let s = `<g clip-path="url(#${id}-cl)"><g class="dz" data-k="fade">`;
    for (let y = H * .22; y < H; y += H * .2) s += `<path d="M0,${f1(y)} H${f1(cw)}" stroke="#7ea7c9" stroke-opacity=".45" stroke-width="1.2"/>`;
    svg += s + `<path d="M${f1(textX - 9)},0 V${H}" stroke="#d0605a" stroke-opacity=".6" stroke-width="1.4"/></g></g>`;
  }
  if (tema.extra === "barbante") svg += `<g class="dz" data-k="draw"><path class="dl" pathLength="1" d="M${f1(20 * k)},${f1(H / 2)} C${f1(-10 * k)},${f1(H * .2)} ${f1(-40 * k)},${f1(H * .9)} ${f1(-70 * k)},${f1(H * .55)}" stroke="${c.acc2}" stroke-width="${f1(Math.max(2, 3 * k))}" fill="none" stroke-linecap="round"/></g>`;

  // ---- selo ----
  let md = "", S = D + 120;
  if (!semMed) md = seloMarkup(id, tema, cfg, c, RM);

  const code2 = code ? (cfg.iucnCor ? `<span class="cd cor" style="background:${IUCN[code][1]};color:${IUCN[code][2]}">${code}</span>` : `<span class="cd">${code}</span>`) + `<span class="lb">${lab}</span>` : "";
  const chips = `<div class="chips"${mini ? ` style="left:${f1(RM + textX)}px;top:0;height:${Z.tab}px"` : ""}><span class="sp" style="color:${tema.spTxt || "#0c100e"}">${spL}</span>${code2}</div>`;
  const el = document.createElement("div");
  el.className = "tg" + (mini ? " mini" : "") + (tema.tinta ? " tinta" : "") + (cfg.barra ? " tg-barra" : "");
  el.style.cssText = `--fn:"${FN}";--fs:"${FS}";width:${f1(RM + cw + ext + 30)}px;height:${f1(Ht)}px;--acc:${c.acc};--tinta:${tema.tinta || "#fff"}`;
  // barra de tempo: o texto sobe um pouco e a barra desce, para ela não encostar no nome (pedido do usuário, 06/12/2026).
  // No completo o texto só sobe 4 px e fica mais justo (classe "tg-barra" — "barra" já é a barra de progresso da tela: nome e científico com linhas menores), senão o
  // SPECIES encostava na linha de cima do painel (pedido do usuário, 06/12/2026)
  const sobe = cfg.barra ? (mini ? 6 : 4) : 0, barraPe = mini ? 2 : 8;
  el.innerHTML = `
    ${mini ? chips : ""}
    <div class="cw" style="left:${RM}px;top:${f1(top)}px;width:${f1(cw + ext)}px;height:${H}px">
      <svg width="${f1(cw + ext)}" height="${H}" viewBox="0 0 ${f1(cw + ext)} ${H}"><defs>${defs}</defs>${svg}</svg>
      ${semMed ? "" : `<div class="dv" style="left:${f1(RM + (mini ? 8 : 13))}px;top:${f1(H * .16)}px;height:${f1(H * .68)}px;width:${mini ? 2 : 3}px"></div>`}
      <div class="txt" style="left:${f1(textX)}px;top:${-sobe}px;height:${H}px">
        ${mini ? "" : chips}
        <div class="nm"></div>
        <div class="scr"><span class="sci"></span><i class="caret"></i></div>
      </div>
      ${cfg.barra ? `<div class="prog" style="left:${f1(textX)}px;width:${f1(tw)}px;bottom:${barraPe}px"><i></i></div>` : ""}
    </div>
    ${semMed ? "" : `<div class="med" style="left:0;top:${f1(top + H / 2 - D / 2)}px;width:${D}px;height:${D}px">
      <svg width="${S}" height="${S}" viewBox="${-S / 2} ${-S / 2} ${S} ${S}" style="left:${-(S - D) / 2}px;top:${-(S - D) / 2}px">${md}</svg>
    </div>`}`;
  const parte = (sel, txt) => txt.split("").forEach(ch => { const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; el.querySelector(sel).appendChild(s); });
  parte(".nm", cfg.nome); parte(".sci", cfg.sci);
  return { el, linha: () => linhaTema(el, cfg, cw + ext) };
}

/* Linha do tempo com a Anime.js 5 (licença MIT; troca do GSAP pedida pelo usuário em 06/12/2026).
   `animar()` dá os mesmos 3 comandos de sempre (fromTo, to, set), com tempos em segundos, e monta tudo numa linha do
   tempo da Anime.js parada (autoplay: false) — a tela e o HyperFrames só a posicionam (seek).
   - curvas: power1 = Quad, power2 = Cubic, power3 = Quart; sem curva = outQuad (o padrão de antes);
   - fromTo põe o valor de partida na hora (a etiqueta não pisca antes de começar);
   - origem do giro/escala: em HTML vale o CSS; em SVG é calculada uma vez (caixa do desenho, em px do próprio SVG),
     e o desenho que já tinha `transform` ganha um <g> por fora, para o giro do desenho continuar valendo. */
const CURVAS = { "none": "linear", "power1.in": "inQuad", "power1.out": "outQuad", "power1.inOut": "inOutQuad",
  "power2.in": "inCubic", "power2.out": "outCubic", "power2.inOut": "inOutCubic", "power3.in": "inQuart", "power3.out": "outQuart",
  "power3.inOut": "inOutQuart", "sine.inOut": "inOutSine", "expo.in": "inExpo", "expo.out": "outExpo" };
function curva(s) {
  const E = anime.eases, m = /^back\.(in|out)\(([\d.]+)\)$/.exec(s || "");
  if (m) return E[m[1] === "in" ? "inBack" : "outBack"](+m[2]);
  return E[CURVAS[s || "power1.out"]];
}
const TRANSF = { x: "x", y: "y", scale: "scale", scaleX: "scaleX", scaleY: "scaleY", rotation: "rotate" };
function origemSvg(e, origem) {
  // ponto de origem no sistema do próprio desenho (% ou px a partir do canto da caixa, como antes) → no sistema do pai
  const bb = e.getBBox(), [ox, oy] = (origem || "0 0").trim().split(/\s+/).map((v, i) => v.endsWith("%")
    ? (i ? bb.y + bb.height * parseFloat(v) / 100 : bb.x + bb.width * parseFloat(v) / 100) : (i ? bb.y : bb.x) + parseFloat(v || 0));
  const t = e.transform && e.transform.baseVal.consolidate(), m = t ? t.matrix : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  return [m.a * ox + m.c * oy + m.e, m.b * ox + m.d * oy + m.f];
}
function alvoTransf(e, origem) {
  if (!(e instanceof SVGElement)) { if (origem) e.style.transformOrigin = origem; return e; }
  let w = e._capa || e;
  if (!e._capa && e.hasAttribute("transform")) {
    w = document.createElementNS("http://www.w3.org/2000/svg", "g");
    e.parentNode.insertBefore(w, e); w.appendChild(e); e._capa = w;
  }
  if (origem || !w._origem) {
    const [px, py] = origemSvg(e, origem);
    w.style.transformBox = "view-box"; w.style.transformOrigin = `${px}px ${py}px`; w._origem = true;
  }
  return w;
}
function animar() {
  const tl = anime.createTimeline({ autoplay: false });
  const lista = a => a instanceof Element ? [a] : [...a];
  function add(alvos, de, para, pos, zero) {
    const els = lista(alvos);
    if (!els.length) return;
    const origem = (de && de.transformOrigin) || para.transformOrigin;
    const temT = Object.keys({ ...de, ...para }).some(k => k in TRANSF);
    const alvo = temT ? els.map(e => alvoTransf(e, origem)) : els;
    const p = {};
    for (const k of Object.keys(para)) {
      if (["duration", "ease", "stagger", "yoyo", "repeat", "transformOrigin"].includes(k)) continue;
      const nome = TRANSF[k] || k;
      p[nome] = de && k in de ? { from: de[k], to: para[k] } : para[k];
    }
    if (zero) { tl.set(alvo, p, pos * 1000); return; }
    p.duration = (para.duration ?? .5) * 1000;
    p.ease = curva(para.ease);
    const st = para.stagger;
    if (st) p.delay = typeof st === "number" ? anime.stagger(st * 1000) : anime.stagger(st.each * 1000, { from: st.from === "end" ? "last" : "first" });
    if (para.repeat) { p.loop = para.repeat; p.alternate = !!para.yoyo; }
    tl.add(alvo, p, pos * 1000);
  }
  return {
    tl,
    fromTo: (a, de, para, pos) => add(a, de, para, pos),
    to: (a, para, pos) => add(a, null, para, pos),
    set: (a, vals, pos) => add(a, null, vals, pos, true),
  };
}

function linhaTema(el, cfg, larg) {
  const q = s => el.querySelectorAll(s), DUR = cfg.dur;
  const F = (DUR >= 5.5 ? 1 : Math.max(.5, Math.min(1, (DUR - 1.2) / 4.3))) / Math.max(.5, Math.min(2, cfg.vel || 1)), IN = t => t * F, OUT = t => DUR - (5.5 - t) * F;
  const tl = animar();
  // entrada: "abre" = o painel abre da esquerda (de sempre); "sobe" = a etiqueta inteira sobe de baixo, já aberta;
  // "surge" = a etiqueta inteira cresce do pequeno, já aberta. Bem diferentes entre si (pedido do usuário, 06/12/2026)
  const ENT = ["sobe", "surge"].includes(cfg.entrada) ? cfg.entrada : "abre";
  if (ENT === "sobe") { tl.fromTo(el, { y: 220, opacity: 0 }, { y: 0, opacity: 1, duration: .75 * F, ease: "power3.out" }, 0); tl.to(el, { y: 160, opacity: 0, duration: .45 * F, ease: "power2.in" }, OUT(5.0)); }
  if (ENT === "surge") { tl.fromTo(el, { scale: .2, opacity: 0, transformOrigin: "0% 50%" }, { scale: 1, opacity: 1, duration: .75 * F, ease: "back.out(1.8)" }, 0); tl.to(el, { scale: .5, opacity: 0, duration: .4 * F, ease: "power2.in" }, OUT(5.0)); }
  const med = el.querySelector(".med");
  // selo
  if (med) tl.fromTo(med, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: .55 * F, ease: "back.out(2.2)" }, IN(.1));
  if (q(".mdl").length) tl.fromTo(q(".mdl"), { scale: 0, opacity: 0, transformOrigin: "0% 50%" }, { scale: 1, opacity: 1, duration: .45 * F, ease: "back.out(2)", stagger: .05 * F }, IN(.45));
  q(".icl").forEach(p => { p.style.strokeDasharray = "1 1"; });
  tl.fromTo(q(".icl"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6 * F, ease: "power2.inOut", stagger: .025 * F }, IN(.35));
  tl.fromTo(q(".ic"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .25 * F, ease: "back.out(3)", stagger: .04 * F }, IN(.4));
  // painel abre da esquerda para a direita
  const cw = el.querySelector(".cw");
  if (ENT === "abre") tl.fromTo(cw, { clipPath: `inset(-80px ${f1(larg + 60)}px -80px -300px)` }, { clipPath: "inset(-80px -120px -80px -300px)", duration: .75 * F, ease: "expo.out" }, IN(.4));
  if (q(".dv").length) tl.fromTo(q(".dv"), { scaleY: 0 }, { scaleY: 1, duration: .4 * F, ease: "power3.out" }, IN(.6));
  tl.fromTo(q(".chips > span"), { scaleX: 0, opacity: 0, transformOrigin: "0 50%" }, { scaleX: 1, opacity: 1, duration: .3 * F, ease: "back.out(2)", stagger: .08 * F }, IN(.65));
  const nm = q(".nm .ch");
  tl.fromTo(nm, { opacity: 0, filter: "blur(14px)", x: 18 }, { opacity: 1, filter: "blur(0px)", x: 0, duration: .5 * F, stagger: Math.min(.03, .6 / nm.length) * F, ease: "power2.out" }, IN(.65));
  // científico datilografado
  const sc = q(".sci .ch"), step = Math.min(.066, 1.2 / sc.length) * F, t0 = IN(1.05);
  tl.set(sc, { display: "none" }, 0);
  sc.forEach((ch, i) => tl.set(ch, { display: "inline-block" }, t0 + i * step));
  tl.fromTo(q(".caret"), { opacity: 0 }, { opacity: 1, duration: .001 }, t0 - .03);
  const typed = t0 + sc.length * step;
  for (let t = typed + .35; t < OUT(3.9) - .3; t += .5) { tl.to(q(".caret"), { opacity: 0, duration: .001 }, t); tl.to(q(".caret"), { opacity: 1, duration: .001 }, t + .25); }
  tl.to(q(".caret"), { opacity: 0, duration: .001 }, Math.max(typed + .05, OUT(3.9)));
  if (q(".prog i").length) tl.fromTo(q(".prog i"), { scaleX: 0 }, { scaleX: 1, duration: Math.max(.3, OUT(4.6) - IN(.9)), ease: "none" }, IN(.9));
  // decoração
  q(".dz").forEach((g, i) => {
    const k = g.dataset.k, at = IN(.7) + i * .07 * F;
    if (k === "sway") {
      const bb = g.getBBox(), o = `${f1(-bb.x)}px ${f1(-bb.y)}px`;
      tl.fromTo(g, { rotation: -26, scale: .15, opacity: 0, transformOrigin: o }, { rotation: 0, scale: 1, opacity: 1, duration: .85 * F, ease: "back.out(1.5)" }, at);
      if (DUR >= 4) tl.to(g, { rotation: 2.4, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: 1, transformOrigin: o }, at + .9 * F);
    } else if (k === "rise") tl.fromTo(g, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: .7 * F, ease: "power3.out" }, at);
    else if (k === "slide") tl.fromTo(g, { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: .55 * F, ease: "power3.out" }, at);
    else if (k === "draw") {
      const ls = g.querySelectorAll(".dl"); ls.forEach(p => { p.style.strokeDasharray = "1 1"; });
      tl.fromTo(ls, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .9 * F, ease: "power2.inOut", stagger: Math.min(.03, .8 / ls.length) * F }, at);
    } else tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: .8 * F, ease: "power1.out" }, at);
  });
  // canoa boiando
  q(".boia").forEach(b => { if (DUR >= 4) tl.to(b, { y: -2.5, duration: .8, ease: "sine.inOut", yoyo: true, repeat: 3 }, IN(1.5)); });
  // pontos piscando (LED, olhos, sensor)
  q(".pisca").forEach((p, i) => { for (let t = IN(1.5) + i * .17; t < OUT(4.5); t += .9) { tl.to(p, { opacity: .15, duration: .001 }, t); tl.to(p, { opacity: 1, duration: .001 }, t + .45); } });
  // saída
  tl.to(nm, { opacity: 0, filter: "blur(10px)", duration: .3 * F, stagger: { each: .012 * F, from: "end" } }, OUT(4.7));
  tl.to([...sc, ...q(".chips > span"), ...q(".prog")], { opacity: 0, duration: .2 * F }, OUT(4.75));
  tl.to(q(".dz"), { opacity: 0, duration: .3 * F }, OUT(4.8));
  if (q(".dv").length) tl.to(q(".dv"), { scaleY: 0, duration: .2 * F }, OUT(4.85));
  if (ENT === "abre") tl.to(cw, { clipPath: `inset(-80px ${f1(larg + 60)}px -80px -300px)`, duration: .4 * F, ease: "expo.in" }, OUT(4.95));
  if (med) tl.to(med, { scale: 0, rotation: 90, duration: .3 * F, ease: "back.in(2)" }, OUT(5.15));
  return tl.tl;
}

/* ================= etiqueta atual (E6), igual a etiqueta_e6.py ================= */
function construirE6(cfg) {
  const code = cfg.iucn;
  const chip = code ? `<div class="iucn"><span class="c" style="background:${IUCN[code][1]};color:${IUCN[code][2]}">${code}</span>${cfg.iucnLbl || IUCN[code][0]}</div>` : "";
  const el = document.createElement("div");
  el.className = "e6";   // o Carimbo é sempre o original do canal: tamanho e cores fixos (04/12/2026)
  el.style.cssText = "--acc:#e6a91e;--pn:rgba(12,16,14,.53)";
  el.innerHTML = `<div class="tabrow"><div class="tab">${cfg.spLbl || "SPECIES"}</div>${chip}</div>
    <div class="card"><div class="cardbg"></div><div class="inner"><div class="nmw"><div class="name"></div></div><div class="sc"><div class="sci"></div><div class="caret"></div></div></div>
    <div class="prog"><div class="fill"></div></div></div>
    <div class="seal"><div class="pulse"></div><div class="ringB"></div><div class="badge"><svg viewBox="0 0 100 120" fill="currentColor">${PEGADA}</svg></div></div>`;
  const parte = (sel, txt) => txt.split("").forEach(ch => { const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; el.querySelector(sel).appendChild(s); });
  parte(".name", cfg.nome); parte(".sci", cfg.sci);
  const linha = () => {
    const q = s => el.querySelectorAll(s), DUR = cfg.dur;
    const F = DUR >= 5.5 ? 1 : Math.max(.5, Math.min(1, (DUR - 1.2) / 4.3)), IN = t => t * F, OUT = t => DUR - (5.5 - t) * F;
    const R = "0 14px 14px 14px", sealAt = .1, cardAt = .4, tl = gsap.timeline();
    tl.fromTo(q(".badge"), { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: .55 * F, ease: "back.out(2.2)" }, IN(sealAt));
    tl.fromTo(q(".badge .pc"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .22 * F, ease: "back.out(3)", stagger: { each: .06 * F, from: "start" } }, IN(sealAt + .3));
    tl.fromTo(q(".pulse"), { scale: 1, opacity: .9 }, { scale: 1.55, opacity: 0, duration: .7 * F, ease: "power2.out", immediateRender: false }, IN(sealAt + .95));
    tl.fromTo(q(".ringB"), { scale: .8, opacity: 0 }, { scale: 1, opacity: 1, duration: .4 * F, ease: "power2.out" }, IN(sealAt + .35));
    const ringLen = OUT(5.05) - IN(sealAt + .35);
    tl.fromTo(q(".ringB"), { rotation: 0 }, { rotation: 90 * ringLen / 4.6, duration: ringLen, ease: "none", immediateRender: false }, IN(sealAt + .35));
    tl.fromTo(q(".cardbg"), { clipPath: "inset(0 100% 0 0 round " + R + ")" }, { clipPath: "inset(0 0% 0 0 round " + R + ")", duration: .6 * F, ease: "expo.out" }, IN(cardAt));
    tl.fromTo(q(".tab"), { scaleY: 0 }, { scaleY: 1, duration: .3 * F, ease: "back.out(2)" }, IN(cardAt + .25));
    if (q(".iucn").length) tl.fromTo(q(".iucn"), { scaleY: 0 }, { scaleY: 1, duration: .3 * F, ease: "back.out(2)" }, IN(cardAt + .55));
    const nm = q(".name .ch");
    tl.fromTo(nm, { opacity: 0, filter: "blur(14px)", x: 18 }, { opacity: 1, filter: "blur(0px)", x: 0, duration: .5 * F, stagger: Math.min(.03, .6 / nm.length) * F, ease: "power2.out" }, IN(cardAt + .25));
    const sc = q(".sci .ch"), step = Math.min(.066, 1.2 / sc.length) * F;
    tl.set(sc, { display: "none" }, 0);
    sc.forEach((c, i) => tl.set(c, { display: "inline-block" }, IN(cardAt + .85) + i * step));
    tl.fromTo(q(".caret"), { opacity: 0 }, { opacity: 1, duration: .001 }, IN(cardAt + .82));
    const typed = IN(cardAt + .85) + sc.length * step;
    for (let t = typed + .35; t < OUT(3.9) - .3; t += .5) { tl.to(q(".caret"), { opacity: 0, duration: .001 }, t); tl.to(q(".caret"), { opacity: 1, duration: .001 }, t + .25); }
    tl.to(q(".caret"), { opacity: 0, duration: .001 }, Math.max(typed + .05, OUT(3.9)));
    tl.fromTo(q(".fill"), { scaleX: 0 }, { scaleX: 1, duration: Math.max(.3, OUT(4.6) - IN(cardAt + .6)), ease: "none" }, IN(cardAt + .6));
    tl.to(nm, { opacity: 0, filter: "blur(10px)", duration: .3 * F, stagger: { each: .012 * F, from: "end" } }, OUT(4.7));
    tl.to([...sc, ...q(".prog")], { opacity: 0, duration: .2 * F }, OUT(4.75));
    if (q(".iucn").length) tl.to(q(".iucn"), { scaleY: 0, duration: .2 * F, ease: "power2.in" }, OUT(4.85));
    tl.to(q(".tab"), { scaleY: 0, duration: .2 * F, ease: "power2.in" }, OUT(4.9));
    tl.to(q(".cardbg"), { clipPath: "inset(0 100% 0 0 round " + R + ")", duration: .4 * F, ease: "expo.in" }, OUT(4.95));
    tl.to(q(".ringB"), { opacity: 0, duration: .2 * F }, OUT(5.05));
    tl.to(q(".badge"), { scale: 0, rotation: 90, duration: .3 * F, ease: "back.in(2)" }, OUT(5.15));
    return tl;
  };
  return { el, linha };
}

