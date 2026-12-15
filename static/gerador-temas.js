// Gerador de etiquetas por combinação de peças (sem IA) — copiado do WildTag Studio em 07/12/2026 para o "Etiquetas e cores"
// (usado pelo "🎲 Surpreenda-me" e pelo corrige(), que mantém as peças coerentes: papel claro = letra escura etc.).
// A descrição vira "marcas" (palavras-chave em português, inglês, alemão e espanhol); cada tema-base do motor tem
// as suas marcas; a 1ª rodada sorteia 10 bases com peso pelas marcas e mistura peças; as rodadas seguintes mudam
// 1 ou 2 peças da etiqueta escolhida (cores, forma, selo, ícone, desenho, detalhe, fonte, tamanho, entrada).

const SEM_ACENTO = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// palavras -> marca (sem acento, minúsculas; "*" no fim = começo de palavra)
const PALAVRAS = {
  natureza: "natureza natural nature natur naturaleza selvagem wild wildlife fauna animal* tier* bicho*",
  floresta: "floresta mata selva jungle forest wald bosque dschungel amazon* atlantica tropical* tropen*",
  verde: "verde green grun gruen",
  dourado: "dourad* ouro amarel* gold* yellow gelb dorad* amarill* ambar amber bernstein",
  vermelho: "vermelh* red rot rojo roja",
  azul: "azul blue blau",
  laranja: "laranja orange naranja",
  roxo: "roxo roxa lilas purple violet* lila morad*",
  marrom: "marrom brown braun marron cafe terra earth erde tierra",
  branco: "branc* prata cinza silver white grey gray silber weiss blanc* plata gris",
  escuro: "pret* escur* black dark schwarz dunkel negr* oscur*",
  claro: "clar* light hell",
  camera: "camera* trail cam* trap* armadilha* kamera* wildkamera* fototrampa* camara*",
  noite: "noite notur* night* nocturnal nacht* noche* nocturn*",
  agua: "agua rio* lago* mar water river lake wasser fluss see rio",
  entardecer: "por-do-sol entardecer sunset sunrise sonnenuntergang atardecer puesta amanhecer",
  aventura: "aventura expedic* trilha* adventure expedition trail hiking abenteuer sendero camping acampa* explor*",
  minimal: "minimal* simples discret* limp* clean simple subtle schlicht dezent sencill* sutil",
  papel: "papel vintage antig* retro caderno paper old notebook papier alt cuaderno viej* kraft",
  elegante: "elegant* sofistic* classy fino fina serif* klassisch clasic* classic*",
  moderno: "modern* tech* tecnolog* digital futur*",
  colorido: "colorid* colorful vibrant* viv* bunt vivid*",
  grande: "grande complet* big large gross groß",
  pequena: "pequen* mini compact* small klein",
  rapido: "rapid* dinamic* fast quick schnell energ*",
  lento: "lent* suave calm* slow smooth langsam sanft tranquil*",
  fogo: "fogo fogueira fire feuer fuego",
  madeira: "madeira wood holz madera",
  militar: "camufla* militar camo camouflage tarn*",
  direita: "direita right rechts derecha",
  topo: "cima topo top oben arriba",
  centro: "centro center mitte centrad*",
};
const _PAL = Object.entries(PALAVRAS).flatMap(([m, s]) => s.split(" ").map(p => [p, m]));

function marcasDe(texto) {
  const pal = SEM_ACENTO(texto).replace(/[^a-z0-9*\- ]+/g, " ").split(/\s+/).filter(Boolean);
  const m = new Set();
  for (const w of pal) for (const [p, k] of _PAL) {
    if (p.endsWith("*") ? w.startsWith(p.slice(0, -1)) : w === p) m.add(k);
  }
  if (/(trail\s*cam|camera\s*trap|armadilha\s*fotografica)/.test(SEM_ACENTO(texto))) m.add("camera");
  return m;
}

// botões prontos de estilo -> marcas
const ESTILOS = [
  { id: "natureza", rot: "Natureza", m: ["natureza", "floresta"] },
  { id: "camera", rot: "Câmera de trilha", m: ["camera"] },
  { id: "minimal", rot: "Minimalista", m: ["minimal"] },
  { id: "aventura", rot: "Expedição", m: ["aventura"] },
  { id: "papel", rot: "Papel / vintage", m: ["papel"] },
  { id: "noite", rot: "Noturno", m: ["noite"] },
  { id: "agua", rot: "Rio e água", m: ["agua"] },
  { id: "colorido", rot: "Colorido", m: ["colorido"] },
  { id: "elegante", rot: "Elegante", m: ["elegante"] },
  { id: "moderno", rot: "Moderno", m: ["moderno"] },
  { id: "grande", rot: "Grande", m: ["grande"] },
  { id: "pequena", rot: "Pequena", m: ["pequena"] },
];

// marcas de cada tema-base do motor
const MARCAS_BASE = {
  "bussola-palmeira": "natureza floresta verde dourado", "bussola-chanfro": "natureza dourado aventura",
  "folha-hexagono": "natureza elegante branco", "folha-samambaia": "natureza floresta verde",
  "onda-savana": "natureza entardecer laranja", "onda-rio": "agua entardecer laranja",
  "sol-folhas": "natureza verde colorido", "sol-colmeia": "natureza dourado marrom",
  "flor-entardecer": "entardecer agua laranja", "flor-faixas": "natureza verde",
  visor: "camera moderno vermelho", tarja: "camera moderno minimal branco", leds: "camera noite vermelho",
  pir: "camera moderno dourado", camuflagem: "camera militar verde floresta", "cartao-sd": "camera moderno",
  correia: "camera floresta madeira marrom", noturna: "camera noite verde", binoculo: "aventura azul",
  mapa: "aventura verde natureza", "linha-fina": "minimal elegante", fita: "minimal colorido laranja",
  "etiqueta-campo": "papel marrom claro", caderno: "papel claro elegante azul", barra: "minimal",
  lanterna: "noite aventura floresta", acampamento: "noite aventura fogo laranja", canoa: "agua aventura madeira marrom",
  rede: "floresta aventura verde", corda: "aventura vermelho",
};

// paletas (destaque, 2ª cor) com as marcas de cor
const CORES = [
  { acc: "#f2b51d", acc2: "#7dc242", m: "dourado verde" }, { acc: "#f2c230", acc2: "#c9962b", m: "dourado" },
  { acc: "#8fd14f", acc2: "#3f8f3a", m: "verde" }, { acc: "#b8e05a", acc2: "#5f9e3c", m: "verde colorido" },
  { acc: "#ff9a2e", acc2: "#d9481c", m: "laranja entardecer" }, { acc: "#ffb347", acc2: "#ff6a3d", m: "laranja colorido" },
  { acc: "#4fc3e8", acc2: "#2a7fb8", m: "azul agua" }, { acc: "#7fd8f0", acc2: "#4f8fd9", m: "azul colorido" },
  { acc: "#d98c4a", acc2: "#8a5a2b", m: "marrom madeira" }, { acc: "#d7dadc", acc2: "#8d9296", m: "branco elegante" },
  { acc: "#ffffff", acc2: "#d7dadc", m: "branco minimal" }, { acc: "#ef4b3c", acc2: "#f2b51d", m: "vermelho" },
  { acc: "#ff5a4e", acc2: "#ff9a2e", m: "vermelho colorido fogo" }, { acc: "#c49cf0", acc2: "#7b5cc4", m: "roxo colorido" },
  { acc: "#e6a91e", acc2: "#e07b12", m: "dourado laranja" }, { acc: "#7cff6b", acc2: "#2e8b3a", m: "verde noite" },
];
const PAINEIS_ESCUROS = ["#0a0c09", "#0b0c0a", "#0b0a08", "#070908", "#0a0b0a", "#0d1013", "#10100e", "#0b0d12"];
const PAPEIS = [{ panel: "#efe6cf", tinta: "#1f1c16" }, { panel: "#cfae7c", tinta: "#2a1f12" }, { panel: "#f4f3ee", tinta: "#16181a" }, { panel: "#e3eadb", tinta: "#1a241a" }];

const PECAS = {
  formas: ["pill", "round", "rect", "hex", "chevron", "wave", "brush", "fita", "tag", "sd", "none"],
  bordas: ["acc", "acc2", "grad", "none"],
  selos: [{ forma: "circle", estilo: "solid" }, { forma: "circle", estilo: "dark" }, { forma: "hex", estilo: "dark" },
    { forma: "circle", estilo: "anel" }, { forma: "circle", estilo: "carimbo" }, { forma: "hex", estilo: "colmeia" },
    { forma: "circle", estilo: "solid", folhas: true }, { estilo: "nenhum" }],
  extras: ["", "", "", "chevrons", "cantos", "risco", "sublinhado", "barra"],
  fontesNome: ["Lato Black", "Inter B", "DejaVu Sans B", "DejaVu Serif B", "STIX B"],
  fontesSci: ["Inter SBI", "Inter BI", "DejaVu Serif I", "DejaVu Sans I", "STIX I"],
  entradas: ["abre", "sobe", "surge"],
};
const ICONES_LISTA = () => Object.keys(ICONES);
const DECOS_LISTA = () => Object.keys(DECO);

/* ------------------------------------------------------------------ utilidades */
const escolhe = (R, l) => l[Math.floor(R() * l.length)];
function escolhePeso(R, itens, peso) {
  const ps = itens.map(peso), tot = ps.reduce((a, b) => a + b, 0);
  let x = R() * tot;
  for (let i = 0; i < itens.length; i++) { x -= ps[i]; if (x <= 0) return itens[i]; }
  return itens[itens.length - 1];
}
const copia = o => JSON.parse(JSON.stringify(o));
const luz = c => { const [r, g, b] = hx(c).map(v => v / 255); return .2126 * r + .7152 * g + .0722 * b; };
function hsl(c) {
  let [r, g, b] = hx(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  return [h * 360, s, l];
}
function deHsl(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  let r, g, b; if (s === 0) r = g = b = l; else { const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3); }
  return "#" + [r, g, b].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
}
const giraCor = (c, dh, ds = 0, dl = 0) => { const [h, s, l] = hsl(c); return deHsl(h + dh, Math.max(0, Math.min(1, s + ds)), Math.max(.08, Math.min(.92, l + dl))); };

/* ------------------------------------------------------------------ coerência das peças */
function corrige(d, manual) {
  const p = d.pecas, a = d.ajustes;
  if (!ICONES[p.icone]) p.icone = "folha";
  if (p.deco !== "nenhuma" && !DECO[p.deco]) p.deco = "nenhuma";
  if (p.extra === "barbante" && p.forma !== "tag") delete p.extra;
  if (p.extra === "listras" && p.forma !== "fita") delete p.extra;
  if (p.extra === "pautas" && (p.forma !== "rect" || luz(a.panel) < .55)) delete p.extra;
  if (p.forma === "none") { p.borda = "none"; p.deco = "nenhuma"; if (!["sublinhado", "barra", undefined, ""].includes(p.extra)) delete p.extra;
    if (!["anel", "nenhum"].includes(p.med.estilo)) p.med = { forma: "circle", estilo: "anel" }; }
  if (p.med.estilo === "nenhum" && !["none", "tag"].includes(p.forma)) p.med = { forma: "circle", estilo: "dark" };
  if (p.extra === "") delete p.extra;
  // painel claro (papel): letras escuras; painel escuro: letras brancas
  if (luz(a.panel) > .55) { p.tinta = p.tinta && luz(p.tinta) < .3 ? p.tinta : mix(a.panel, "#000000", .86); p.spTxt = mix(a.panel, "#ffffff", .5);
    if (!manual && luz(a.acc) > .6) a.acc = mix(a.acc, "#000000", .55); }
  else { delete p.tinta; delete p.spTxt; }
  if (p.forma === "fita" && luz(a.panel) < .55 && !p.extra) p.extra = "listras";
  a.alpha = Math.max(.35, Math.min(1, +a.alpha || .9));
  return d;
}

function deBase(id) {
  const t = TEMAS.find(x => x.id === id) || TEMAS[0];
  const pecas = { forma: t.forma, borda: t.borda, med: copia(t.med), icone: t.icone, deco: t.deco };
  for (const k of ["extra", "tinta", "spTxt"]) if (t[k]) pecas[k] = t[k];
  return { base: t.id, pecas, ajustes: { ...t.cores, estilo: "completo", fonteNome: "Lato Black", fonteSci: "Inter SBI", vel: 1,
    entrada: "abre", posicao: "inf-esq", escala: 1, iucn: true, iucnCor: false, barra: false, mostrarSp: true } };
}

/* ------------------------------------------------------------------ mutações */
const MUTACOES = {
  cores(d, R, mk) {
    const a = d.ajustes;
    if (R() < .5) { const ok = CORES.filter(c => !mk.size || c.m.split(" ").some(x => mk.has(x))); const c = escolhe(R, ok.length ? ok : CORES); a.acc = c.acc; a.acc2 = c.acc2; }
    else { const dh = (R() < .5 ? -1 : 1) * (18 + R() * 40); a.acc = giraCor(a.acc, dh); a.acc2 = giraCor(a.acc2, dh * (.6 + R() * .8)); }
    if (luz(a.panel) < .55 && R() < .4) a.panel = escolhe(R, PAINEIS_ESCUROS);
  },
  forma(d, R) { d.pecas.forma = escolhe(R, PECAS.formas.filter(f => f !== d.pecas.forma && f !== "none")); if (d.pecas.borda === "none" && R() < .6) d.pecas.borda = "acc"; },
  borda(d, R) { d.pecas.borda = escolhe(R, PECAS.bordas.filter(b => b !== d.pecas.borda)); },
  selo(d, R) { d.pecas.med = copia(escolhe(R, PECAS.selos.filter(s => JSON.stringify(s) !== JSON.stringify(d.pecas.med) && s.estilo !== "nenhum"))); },
  icone(d, R) { d.pecas.icone = escolhe(R, ICONES_LISTA().filter(i => i !== d.pecas.icone)); },
  deco(d, R) { d.pecas.deco = R() < .1 ? "nenhuma" : escolhe(R, DECOS_LISTA().filter(i => i !== d.pecas.deco)); },
  extra(d, R) { d.pecas.extra = escolhe(R, PECAS.extras.filter(e => e !== (d.pecas.extra || ""))); },
  fonte(d, R) { const a = d.ajustes; if (R() < .6) a.fonteNome = escolhe(R, PECAS.fontesNome.filter(f => f !== a.fonteNome)); else a.fonteSci = escolhe(R, PECAS.fontesSci.filter(f => f !== a.fonteSci)); },
  tamanho(d) { d.ajustes.estilo = d.ajustes.estilo === "mini" ? "completo" : "mini"; },
  entrada(d, R) { d.ajustes.entrada = escolhe(R, PECAS.entradas.filter(e => e !== d.ajustes.entrada)); },
  painel(d, R) { const a = d.ajustes; if (luz(a.panel) > .55) { const p = escolhe(R, PAPEIS); a.panel = p.panel; d.pecas.tinta = p.tinta; }
    else { a.panel = escolhe(R, PAINEIS_ESCUROS.filter(x => x !== a.panel)); a.alpha = Math.max(.45, Math.min(1, a.alpha + (R() - .5) * .3)); } },
};
const TIPOS_VAR = ["cores", "forma", "selo", "deco", "icone", "fonte", "cores", "extra", "borda", "painel", "tamanho", "entrada"];

/* ------------------------------------------------------------------ aplicar as marcas da descrição */
function aplicaMarcas(d, mk, R) {
  const a = d.ajustes;
  const corM = ["verde", "dourado", "vermelho", "azul", "laranja", "roxo", "marrom", "branco", "colorido"].filter(x => mk.has(x));
  if (corM.length) { const ok = CORES.filter(c => corM.some(x => c.m.split(" ").includes(x))); if (ok.length) { const c = escolhe(R, ok); a.acc = c.acc; a.acc2 = c.acc2; } }
  if (mk.has("papel") || mk.has("claro")) { const p = escolhe(R, PAPEIS); a.panel = p.panel; d.pecas.tinta = p.tinta; a.alpha = .96; if (d.pecas.forma === "none") d.pecas.forma = "rect"; }
  else if (mk.has("escuro")) { a.panel = escolhe(R, PAINEIS_ESCUROS); a.alpha = Math.max(a.alpha, .9); }
  if (mk.has("elegante")) { a.fonteNome = escolhe(R, ["DejaVu Serif B", "STIX B"]); a.fonteSci = escolhe(R, ["DejaVu Serif I", "STIX I"]); }
  else if (mk.has("moderno")) { a.fonteNome = escolhe(R, ["Inter B", "DejaVu Sans B"]); a.fonteSci = escolhe(R, ["Inter SBI", "DejaVu Sans I"]); }
  if (mk.has("pequena") || mk.has("minimal")) a.estilo = "mini";
  if (mk.has("grande")) a.estilo = "completo";
  if (mk.has("rapido")) a.vel = 1.35;
  if (mk.has("lento")) a.vel = .75;
  if (mk.has("topo")) a.posicao = mk.has("direita") ? "sup-dir" : "sup-esq";
  else if (mk.has("direita")) a.posicao = "inf-dir";
  else if (mk.has("centro")) a.posicao = "inf-centro";
}

let _semente = Date.now() % 100000;

// 1ª rodada: 10 opções a partir da descrição
function gerarOpcoes(texto, estilosMarcados, n = 10) {
  const mk = marcasDe(texto);
  for (const e of ESTILOS) if (estilosMarcados.includes(e.id)) e.m.forEach(x => mk.add(x));
  const R = rng(++_semente * 7919);
  let bases = TEMAS.map(t => t.id);
  const peso = id => { const m = (MARCAS_BASE[id] || "").split(" "); return 1 + 4 * m.filter(x => mk.has(x)).length; };
  const out = [];
  while (out.length < n) {
    if (!bases.length) bases = TEMAS.map(t => t.id);
    const id = escolhePeso(R, bases, peso);
    bases = bases.filter(b => b !== id);
    const d = deBase(id);
    if ((!mk.size || R() < .3) && R() < .5) d.ajustes.estilo = "mini";
    aplicaMarcas(d, mk, R);
    // mistura de peças: metade das opções ganha 1 peça de outro tema (combinações novas)
    if (R() < .5) MUTACOES[escolhe(R, ["selo", "icone", "deco", "forma", "extra", "fonte"])](d, R, mk);
    out.push(corrige(d));
  }
  return out;
}

// rodadas seguintes: 10 variações próximas da escolhida (cada uma muda 1 ou 2 peças)
function gerarVariacoes(escolhida, rodada, n = 10) {
  const R = rng(++_semente * 104729);
  const out = [];
  const tipos = TIPOS_VAR.slice().sort(() => R() - .5);
  for (let i = 0; i < n; i++) {
    const d = copia(escolhida);
    MUTACOES[tipos[i % tipos.length]](d, R, new Set());
    if (rodada <= 2 && R() < .45) MUTACOES[escolhe(R, TIPOS_VAR)](d, R, new Set());
    out.push(corrige(d));
  }
  return out;
}
