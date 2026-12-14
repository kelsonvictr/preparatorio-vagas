// Formato "pecas" · motor de vídeos do Preparatório Vagas · Programa AI
// Cena 3D GENÉRICA, dirigida pelos dados de assets/timings.js (window.T), que o video.py gera a partir do roteiro.
// Base: o motor dos vídeos "peça por peça" do curso Fullstack (Cap 13b/15): renderer, sala, fábrica de peças,
// chips, editor, legenda. Tudo é função do tempo t (hf-seek): nada de relógio, nada de aleatório sem semente.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const T = window.T;
const root = document.getElementById('root');
const W = +root.dataset.width, H = +root.dataset.height;
const TOP = 0.5; // altura do tampo do tabuleiro

// ---------- utilidades de tempo ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const backOut = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const inOut = x => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const bounce = x => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375;
  return n * (x -= 2.625 / d) * x + .984375;
};
const pop = (t, t0, d = .4) => (t < t0 ? 0 : backOut(prog(t, t0, d)));
const queda = (t, t0, d = .75) => (1 - bounce(prog(t, t0, d))) * 3.4; // deslocamento em y da peça caindo
const pulo = (t, t0, d = .5, a = .3) => (t >= t0 && t < t0 + d ? Math.abs(Math.sin(prog(t, t0, d) * Math.PI)) * a : 0);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- renderer, cena, luz ----------
const canvas = document.getElementById('cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#efe3cf');
const FOV = 32;
const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 220);

scene.add(new THREE.HemisphereLight('#fff6e8', '#9a7350', 1.5));
scene.add(new THREE.AmbientLight('#ffffff', 0.35));
const sol = new THREE.DirectionalLight('#fff1dc', 2.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
scene.add(sol); scene.add(sol.target);

// ---------- fábrica de peças ----------
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o });
const comMat = c => (typeof c === 'string' ? mat(c) : c);
function caixa(w, h, d, cor, r = .12) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), comMat(cor));
  m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); g.userData = { w, h, d, mesh: m }; return g;
}
function cilindro(r, h, cor, seg = 40) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), comMat(cor));
  m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); g.userData = { w: r * 2, h, d: r * 2, mesh: m }; return g;
}
const tom = (cor, k, alvo = '#ffffff') => '#' + new THREE.Color(cor).lerp(new THREE.Color(alvo), k).getHexString();
const SANS = 'Nunito, sans-serif', MONO = 'Menlo, "SF Mono", monospace'; // canvas: Menlo não tem ligaduras
function cabe(x, txt, peso, fam, max, larg) { // maior fonte (até max) em que txt cabe na largura
  let tam = max; x.font = `${peso} ${tam}px ${fam}`;
  while (x.measureText(txt).width > larg && tam > 10) { tam -= 2; x.font = `${peso} ${tam}px ${fam}`; }
  return tam;
}
function pintaTexto(c, txt, { bg = '#ffffff', fg = '#22252c', raio = 40, peso = 900, escala = .62, mono = false } = {}) {
  const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, raio); x.fill(); }
  const tam = cabe(x, txt, peso, mono ? MONO : SANS, h * escala, w * .86);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + tam * .04);
}
const REPINTA = [];
function texturaCanvas2(w, h, pinta) { // textura de canvas que é pintada de novo quando as fontes carregam
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  REPINTA.push(() => { pinta(c); tx.needsUpdate = true; }); return tx;
}
function rotulo(txt, w, h, o = {}) {
  const tx = texturaCanvas2(512, Math.round(512 * h / w), c => pintaTexto(c, txt, o));
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }));
}
// Etiqueta branca da peça: nome em negrito e, se houver, o sub menor embaixo.
function pintaEtiqueta(c, nome, sub, fundo = '#ffffff') {
  const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.roundRect(6, 14, w - 12, h - 18, 44); x.fill();
  x.fillStyle = fundo; x.beginPath(); x.roundRect(6, 4, w - 12, h - 18, 44); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (sub) {
    const t1 = cabe(x, nome, 900, SANS, 128, w * .88); x.fillStyle = '#1f232b'; x.fillText(nome, w / 2, h * .36);
    cabe(x, sub, 800, SANS, Math.min(78, t1 * .72), w * .88); x.fillStyle = '#5a6272'; x.fillText(sub, w / 2, h * .72);
  } else {
    cabe(x, nome, 900, SANS, 132, w * .88); x.fillStyle = '#1f232b'; x.fillText(nome, w / 2, (h - 14) / 2 + 4);
  }
}
function etiqueta(p, larg) {
  const ch = p.sub ? 330 : 210;
  const tx = texturaCanvas2(1024, ch, c => pintaEtiqueta(c, p.nome, p.sub));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, larg * ch / 1024), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }));
  m.userData.altura = larg * ch / 1024; return m;
}
function tubo(pontos, cor, raio = .075) {
  const curva = new THREE.CatmullRomCurve3(pontos);
  const geo = new THREE.TubeGeometry(curva, 80, raio, 10, false);
  const m = new THREE.Mesh(geo, mat(cor, { roughness: .35 })); m.castShadow = true;
  m.userData.total = geo.index.count; m.userData.curva = curva; geo.setDrawRange(0, 0); scene.add(m); return m;
}
const desenha = (tb, p) => { tb.geometry.setDrawRange(0, Math.floor(tb.userData.total * clamp(p) / 3) * 3); tb.visible = p > 0; };
function pessoa({ camisa = '#2bb39b', calca = '#2c3550', pele = '#f1c8a0', cabelo = '#6b4329', sentado = false } = {}) {
  const g = new THREE.Group();
  const pernaY = sentado ? 1.25 : 0;
  for (const x of [-.22, .22]) {
    const p = caixa(.36, sentado ? .4 : 1.1, sentado ? 1.0 : .4, calca, .1); p.position.set(x, pernaY, sentado ? .3 : 0); g.add(p);
    if (sentado) { const c = caixa(.34, 1.05, .36, calca, .1); c.position.set(x, .2, .72); g.add(c); }
  }
  const tronco = caixa(1.0, 1.15, .6, camisa, .18); tronco.position.y = sentado ? 1.6 : 1.1; g.add(tronco);
  const braco = []; for (const x of [-.62, .62]) { const b = caixa(.28, .95, .3, camisa, .12); b.position.set(x, (sentado ? 1.75 : 1.25), 0); g.add(b); braco.push(b); }
  const cab = caixa(.78, .78, .74, pele, .2); cab.position.y = sentado ? 2.8 : 2.3; g.add(cab);
  const cabelo2 = caixa(.84, .32, .8, cabelo, .14); cabelo2.position.y = (sentado ? 2.8 : 2.3) + .58; g.add(cabelo2);
  const nuca = caixa(.84, .5, .2, cabelo, .08); nuca.position.set(0, (sentado ? 2.8 : 2.3) + .3, -.32); g.add(nuca);
  g.userData.bracos = braco; g.userData.cabeca = [cab, cabelo2, nuca];
  return g;
}

// ---------- o tabuleiro: tamanho a partir das peças ----------
const PC = T.pecas;
const bx = [Math.min(...PC.map(p => p.x)) - 1.9, Math.max(...PC.map(p => p.x)) + 1.9];
const bz = [Math.min(...PC.map(p => p.z)) - 1.6, Math.max(...PC.map(p => p.z)) + 1.9];
if (bx[1] - bx[0] < 10.4) { const c = (bx[0] + bx[1]) / 2; bx[0] = c - 5.2; bx[1] = c + 5.2; }
if (bz[1] - bz[0] < 7.2) { const c = (bz[0] + bz[1]) / 2; bz[0] = c - 3.6; bz[1] = c + 3.6; }
const BW = bx[1] - bx[0], BD = bz[1] - bz[0], BC = V((bx[0] + bx[1]) / 2, 0, (bz[0] + bz[1]) / 2);
const MEIA = Math.max(BW, BD) / 2 + 7;
sol.position.set(BC.x + 9, 16, BC.z + 11); sol.target.position.copy(BC);
Object.assign(sol.shadow.camera, { left: -MEIA, right: MEIA, top: MEIA, bottom: -MEIA, near: 1, far: 60 });

// ---------- a sala da Programa AI (copiada do motor do Cap 13b) ----------
function texturaRepete(desenhar, rep = 5, tam = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = tam; desenhar(c.getContext('2d'), tam);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function texturaMadeira(tons = ['#c98f58', '#bf8550', '#d39a62', '#c48a55']) {
  return texturaRepete((x) => { const r = rng(11);
    for (let i = 0; i < 8; i++) {
      let px = 0; while (px < 1024) {
        const len = 260 + r() * 420; x.fillStyle = tons[Math.floor(r() * tons.length)];
        x.fillRect(px, i * 128, len, 128); x.fillStyle = 'rgba(80,45,20,.35)'; x.fillRect(px, i * 128, 3, 128); px += len;
      }
      x.fillStyle = 'rgba(80,45,20,.4)'; x.fillRect(0, i * 128, 1024, 3);
    } });
}
const FUNDO_Z = Math.min(-12, bz[0] - 6.5), ESQ_X = Math.min(-14, bx[0] - 5.5);
const chao = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: texturaMadeira(), roughness: .8 }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
const paredeFundo = new THREE.Mesh(new THREE.PlaneGeometry(90, 26), mat('#f3e7d4', { roughness: .9 }));
paredeFundo.position.set(0, 13, FUNDO_Z); paredeFundo.receiveShadow = true; scene.add(paredeFundo);
const paredeEsq = new THREE.Mesh(new THREE.PlaneGeometry(90, 26), mat('#efdfc6', { roughness: .9 }));
paredeEsq.rotation.y = Math.PI / 2; paredeEsq.position.set(ESQ_X, 13, 0); paredeEsq.receiveShadow = true; scene.add(paredeEsq);
const rodape = caixa(90, .5, .2, '#ffffff', .04); rodape.position.set(0, 0, FUNDO_Z + .1); scene.add(rodape);
// letreiro da Programa AI na parede do fundo e o quadro do professor na parede esquerda
const logoImg = new Image(); logoImg.src = 'assets/logo-full.svg';
const letreiroCanvas = document.createElement('canvas'); letreiroCanvas.width = 1024; letreiroCanvas.height = 360;
const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.25), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true }));
letreiro.position.set(BC.x + 1.5, 6.2, FUNDO_Z + .05); scene.add(letreiro);
const quadro = rotulo(T.quadro || 'Preparatório Vagas · Prof. Kelson', 7, 1.6, { bg: '#2f5d4f', fg: '#f4f1e8', raio: 30, peso: 800, escala: .42 });
quadro.material.toneMapped = true; quadro.rotation.y = Math.PI / 2; quadro.position.set(ESQ_X + .05, 5.6, FUNDO_Z + 9); scene.add(quadro);
// a mesa do dev, com você sentado (digita quando o editor está digitando)
const mesa = new THREE.Group(); mesa.position.set(Math.min(-7.2, bx[0] + 1.5), 0, FUNDO_Z + 3.4); scene.add(mesa);
{ const tampo = caixa(5, .22, 2.3, '#c98d55', .06); tampo.position.y = 2.4; mesa.add(tampo);
  for (const [x, z] of [[-2.3, -1], [2.3, -1], [-2.3, 1], [2.3, 1]]) { const p = caixa(.16, 2.4, .16, '#ffffff', .05); p.position.set(x, 0, z); mesa.add(p); }
  const monitor = caixa(2.5, 1.45, .14, '#1d2028', .05); monitor.position.set(0, 3.15, -.7); mesa.add(monitor);
  const pe = caixa(.18, .55, .18, '#1d2028', .05); pe.position.set(0, 2.62, -.75); mesa.add(pe);
  const c = document.createElement('canvas'); c.width = 512; c.height = 290; const x = c.getContext('2d');
  x.fillStyle = '#14161c'; x.fillRect(0, 0, 512, 290); const cores = ['#c792ea', '#82aaff', '#c3e88d', '#ffcb6b', '#89ddff'];
  const r = rng(5); for (let i = 0; i < 11; i++) { let px = 22 + (i % 3) * 18; for (let j = 0; j < 4; j++) { const len = 30 + r() * 90; x.fillStyle = cores[Math.floor(r() * cores.length)]; x.fillRect(px, 20 + i * 23, len, 10); px += len + 12; } }
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), toneMapped: false }));
  tela.material.map.colorSpace = THREE.SRGBColorSpace; tela.position.set(0, 3.15 + .725, -.62); mesa.add(tela);
  const teclado = caixa(1.7, .1, .55, '#e9ecf1', .04); teclado.position.set(0, 2.62, .25); mesa.add(teclado);
  const caneca = caixa(.32, .42, .32, '#e2484f', .1); caneca.position.set(1.7, 2.62, .1); mesa.add(caneca);
  const cadeira = new THREE.Group(); cadeira.position.set(0, 0, 2.0); mesa.add(cadeira);
  const assento = caixa(1.3, .22, 1.2, '#2a2e37', .08); assento.position.y = 1.05; cadeira.add(assento);
  const encosto = caixa(1.2, 1.5, .2, '#2a2e37', .08); encosto.position.set(0, 1.25, .6); cadeira.add(encosto);
  cadeira.add(caixa(.14, 1.05, .14, '#5b6170', .05)); }
const voce = pessoa({ sentado: true }); voce.rotation.y = Math.PI; voce.position.set(0, 0, 1.75); mesa.add(voce);
const tapete = caixa(BW + 2.8, .06, BD + 2.4, '#3fc4ad', .03); tapete.position.set(BC.x, 0, BC.z + .2); scene.add(tapete);

// o tabuleiro escuro com a fita de LEDs na frente
const placa = caixa(BW, TOP, BD, '#22252d', .14); placa.position.set(BC.x, 0, BC.z); scene.add(placa);
const matLed = new THREE.MeshStandardMaterial({ color: '#46f59b', emissive: '#46f59b', emissiveIntensity: 1.4 });
const nLed = Math.floor((BW - 1) / .92);
for (let i = 0; i < nLed; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.55, .05, .09), matLed); l.position.set(BC.x - (nLed - 1) * .46 + i * .92, TOP + .01, bz[1] - .18); scene.add(l); }

// ---------- as formas ----------
// Cada forma devolve um Group com a base em y=0 e a frente para +z. userData: h (altura), hw/hd (meia largura e
// meia profundidade, para os cabos saírem da borda), tintas (materiais que brilham/ficam vermelhos), anima(t).
function marca(g, h, hw, hd, anima) { Object.assign(g.userData, { h, hw, hd, anima }); return g; }
const FORMAS = {
  caixa(p) { // serviço, componente
    const g = new THREE.Group();
    const corpo = caixa(2.0, 1.35, 1.45, p.cor, .14); g.add(corpo);
    const faixa = caixa(2.03, .16, 1.48, tom(p.cor, .3, '#000000'), .06); faixa.position.y = 1.12; g.add(faixa);
    const et = etiqueta(p, 1.8); et.position.set(0, .58, .735); g.add(et);
    return marca(g, 1.35, 1.0, .73);
  },
  cilindro(p) { // banco de dados
    const g = new THREE.Group(), r = .86, h = 1.55;
    g.add(cilindro(r, h, p.cor));
    for (const y of [.52, 1.04]) { const a = new THREE.Mesh(new THREE.TorusGeometry(r + .005, .035, 8, 48), mat(tom(p.cor, .45))); a.rotation.x = Math.PI / 2; a.position.y = y; g.add(a); }
    const tampa = cilindro(r + .01, .1, tom(p.cor, .3)); tampa.position.y = h - .05; g.add(tampa);
    const ch = p.sub ? 330 : 210, alt = 1.75 * ch / 1024;
    const tx = texturaCanvas2(1024, ch, c => pintaEtiqueta(c, p.nome, p.sub));
    const arco = 1.75 / (r + .02);
    const et = new THREE.Mesh(new THREE.CylinderGeometry(r + .02, r + .02, alt, 48, 1, true, -arco / 2, arco), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }));
    et.position.y = .78; g.add(et);
    return marca(g, h, .86, .86);
  },
  tela(p) { // front, navegador, app
    const g = new THREE.Group();
    const base = caixa(1.1, .08, .7, '#2a2e37', .03); g.add(base);
    const pe = caixa(.2, .6, .2, '#2a2e37', .05); pe.position.z = -.1; g.add(pe);
    const corpo = caixa(2.4, 1.55, .16, '#1f232b', .08); corpo.position.y = .55; g.add(corpo);
    const tx = texturaCanvas2(1024, 640, c => {
      const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 640);
      x.fillStyle = p.cor; x.fillRect(0, 0, 1024, 96);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.arc(52 + i * 44, 48, 15, 0, 7); x.fill(); });
      x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(200, 26, 620, 44, 22); x.fill();
      x.textAlign = 'center'; x.textBaseline = 'middle';
      const t1 = cabe(x, p.nome, 900, SANS, 150, 900); x.fillStyle = '#1f232b'; x.fillText(p.nome, 512, p.sub ? 300 : 360);
      if (p.sub) { cabe(x, p.sub, 800, SANS, Math.min(86, t1 * .7), 900); x.fillStyle = '#5a6272'; x.fillText(p.sub, 512, 440); }
      x.fillStyle = tom(p.cor, .75); x.fillRect(120, 540, 340, 30); x.fillRect(564, 540, 340, 30);
    });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 1.41), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    tela.position.set(0, .55 + .775, .085); g.add(tela);
    return marca(g, 2.1, 1.2, .4);
  },
  servidor(p) { // máquina, cluster
    const g = new THREE.Group();
    const corpo = caixa(1.7, 2.4, 1.35, p.cor, .1); g.add(corpo);
    const leds = [];
    for (let i = 0; i < 3; i++) {
      const s = caixa(1.45, .3, .06, '#1f232b', .04); s.position.set(0, .22 + i * .42, .68); g.add(s);
      const l = new THREE.Mesh(new THREE.BoxGeometry(.14, .1, .04), new THREE.MeshStandardMaterial({ color: '#46f59b', emissive: '#46f59b', emissiveIntensity: 1.4 }));
      l.position.set(.5, .37 + i * .42, .72); g.add(l); leds.push(l);
      const l2 = l.clone(); l2.material = l.material.clone(); l2.position.x = .28; g.add(l2); leds.push(l2);
    }
    const et = etiqueta(p, 1.55); et.position.set(0, 1.86, .68); g.add(et);
    return marca(g, 2.4, .85, .68, t => leds.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * (3 + i) + i * 1.7) > -.2 ? 1.6 : .1; }));
  },
  placa(p) { // regra, contrato, interface
    const g = new THREE.Group();
    for (const x of [-.85, .85]) { const s = caixa(.12, 1.0, .12, '#8a8f99', .04); s.position.x = x; g.add(s); }
    const q = caixa(2.3, 1.3, .14, p.cor, .08); q.position.y = .82; g.add(q);
    const et = etiqueta(p, 2.05); et.position.set(0, .82 + .65, .075); g.add(et);
    return marca(g, 2.12, 1.15, .3);
  },
  pessoa(p) { // usuário, dev, entrevistador
    const g = new THREE.Group();
    const corpo = pessoa({ camisa: p.cor }); corpo.scale.setScalar(.72); corpo.position.z = -.2; g.add(corpo);
    const base = caixa(1.95, .22, .5, '#1f232b', .06); base.position.z = .62; g.add(base);
    const et = etiqueta(p, 1.9); et.rotation.x = -.42; et.position.set(0, .22 + et.userData.altura * .45, .78); g.add(et);
    return marca(g, 2.35, .98, .75, t => { corpo.userData.bracos[0].rotation.x = Math.sin(t * 1.3) * .08; });
  },
  nuvem(p) { // cloud
    const g = new THREE.Group();
    const base = cilindro(1.0, .16, tom(p.cor, .2)); g.add(base);
    const haste = cilindro(.1, .5, '#8a8f99'); haste.position.y = .16; g.add(haste);
    const branco = mat(tom(p.cor, .78), { roughness: .95 });
    for (const [x, y, z, r] of [[-.62, 1.05, 0, .52], [0, 1.28, -.05, .7], [.64, 1.05, 0, .52], [-.28, .92, .22, .45], [.3, .92, .22, .45]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), branco); s.position.set(x, y, z); s.scale.z = .8; s.castShadow = true; g.add(s);
    }
    const et = etiqueta(p, 1.85); et.position.set(0, 1.0, .72); g.add(et);
    return marca(g, 1.98, 1.15, .72, t => { g.children.forEach((c, i) => { if (c.geometry?.type === 'SphereGeometry') c.position.y += Math.sin(t * 1.2 + i) * .0012; }); });
  },
  fila(p) { // fila, tópico de mensagens
    const g = new THREE.Group();
    const bandeja = caixa(2.5, .3, 1.1, p.cor, .08); g.add(bandeja);
    const painel = caixa(2.5, 1.1, .1, '#1f232b', .05); painel.position.set(0, .3, -.5); g.add(painel);
    const msgs = [];
    for (let i = 0; i < 4; i++) { const m = caixa(.42, .4, .62, i % 2 ? '#ffffff' : tom(p.cor, .65), .06); m.position.set(-.84 + i * .56, .3, .12); g.add(m); msgs.push(m); }
    const et = etiqueta(p, 2.3); et.position.set(0, .3 + .62 + (p.sub ? .1 : .05), -.44); g.add(et);
    return marca(g, 1.4, 1.25, .55, t => msgs.forEach((m, i) => { m.position.y = .3 + Math.max(0, Math.sin(t * 2.2 - i * .9)) * .06; }));
  },
  cadeado(p) { // segurança, token
    const g = new THREE.Group();
    const corpo = caixa(1.7, 1.35, .72, p.cor, .2); g.add(corpo);
    const metal = mat('#c9ced8', { metalness: .55, roughness: .3 });
    const arco = new THREE.Mesh(new THREE.TorusGeometry(.52, .13, 14, 36, Math.PI), metal); arco.position.y = 1.62; arco.castShadow = true; g.add(arco);
    for (const x of [-.52, .52]) { const pe = cilindro(.13, .32, metal); pe.position.set(x, 1.3, 0); g.add(pe); }
    const furo = cilindro(.11, .06, '#1f232b'); furo.rotation.x = Math.PI / 2; furo.position.set(0, .3, .37); g.add(furo);
    const et = etiqueta(p, 1.5); et.position.set(0, .86, .365); g.add(et);
    return marca(g, 2.3, .85, .36);
  },
  engrenagem(p) { // pipeline, processo, ferramenta
    const g = new THREE.Group();
    const base = caixa(2.0, .7, 1.15, '#4a5160', .1); g.add(base);
    const s = new THREE.Shape(), n = 10, R = .95, r = .74;
    for (let i = 0; i < n * 4; i++) {
      const a = i / (n * 4) * Math.PI * 2, rr = (i % 4 < 2) ? R : r;
      i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    const furo = new THREE.Path(); furo.absarc(0, 0, .24, 0, Math.PI * 2, true); s.holes.push(furo);
    const geo = new THREE.ExtrudeGeometry(s, { depth: .28, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 8 });
    geo.translate(0, 0, -.14);
    const roda = new THREE.Mesh(geo, mat(p.cor, { roughness: .45 })); roda.castShadow = true; roda.position.set(0, .7 + 1.0, -.15); g.add(roda);
    const eixo = cilindro(.12, .5, '#c9ced8'); eixo.rotation.x = Math.PI / 2; eixo.position.set(0, 1.7, -.15); g.add(eixo);
    const et = etiqueta(p, 1.85); et.position.set(0, .35, .585); g.add(et);
    return marca(g, 2.7, 1.0, .58, t => { roda.rotation.z = -t * .6; });
  },
};

// ---------- as peças do roteiro ----------
const PECA = {}, tintas = {};
for (const p of PC) {
  const g = (FORMAS[p.forma] || FORMAS.caixa)(p);
  g.position.set(p.x, TOP, p.z); g.userData.base = V(p.x, TOP, p.z); scene.add(g);
  const ms = []; g.traverse(o => { if (o.isMesh && o.material?.isMeshStandardMaterial && o.material.emissiveIntensity !== 1.4) { o.material = o.material.clone(); o.material.userData.base = o.material.color.clone(); ms.push(o.material); } });
  tintas[p.id] = ms; PECA[p.id] = { ...p, g };
}
const topoDe = id => { const P = PECA[id]; return V(P.x, TOP + P.g.userData.h, P.z); };

// ---------- ligações: cabo em arco de A até B, com rótulo ----------
function borda(A, B) { // ponto na borda da peça A, na direção de B
  const ux = B.x - A.x, uz = B.z - A.z, L = Math.hypot(ux, uz) || 1, a = A.g.userData;
  const k = 1 / Math.sqrt((ux / L / a.hw) ** 2 + (uz / L / a.hd) ** 2);
  return V(A.x + ux / L * k * 1.04, TOP + .3, A.z + uz / L * k * 1.04);
}
const LIG = (T.ligacoes || []).map(l => {
  const A = PECA[l.de], B = PECA[l.para], a = borda(A, B), b = borda(B, A), dist = a.distanceTo(b);
  const alt = .7 + .07 * dist, pts = [];
  for (let i = 0; i <= 10; i++) { const p = a.clone().lerp(b, i / 10); p.y += Math.sin(Math.PI * i / 10) * alt; pts.push(p); }
  const tb = tubo(pts, l.cor || '#ffd23f');
  const ponta = cilindro(.16, .12, l.cor || '#ffd23f'); ponta.position.copy(b).setY(TOP); scene.add(ponta);
  let spr = null;
  if (l.rotulo) {
    const mc = document.createElement('canvas').getContext('2d'); mc.font = `900 84px ${SANS}`;
    const cw = Math.min(1600, Math.ceil(mc.measureText(l.rotulo).width * 1.15 + 130)); // pílula do tamanho do texto
    const tx = texturaCanvas2(cw, 150, c => pintaTexto(c, l.rotulo, { bg: '#ffffff', fg: '#1f232b', raio: 70, escala: .56 }));
    spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, toneMapped: false, depthTest: false }));
    spr.renderOrder = 5; scene.add(spr);
  }
  const topo = a.clone().lerp(b, .5); topo.y += alt + .55;
  return { ...l, tb, ponta, spr, topo, dist };
});

// ---------- pacotes: cartão com texto voando em arco de A até B ----------
function envelope(txt, cor = '#ffffff') {
  const g = caixa(1.6, .14, .8, cor, .05);
  const r = rotulo(txt, 1.5, .5, { bg: null, fg: '#1f232b', mono: true, escala: .5 }); r.rotation.x = -Math.PI / 2; r.position.y = .145; g.add(r);
  const r2 = rotulo(txt, 1.5, .14, { bg: null, fg: '#1f232b', mono: true, escala: .8 }); r2.position.set(0, .07, .405); g.add(r2);
  scene.add(g); return g;
}
const DUR_PAC = 1.6;
const PAC = (T.pacotes || []).map(k => ({ ...k, env: envelope(k.texto || '', k.cor || '#ffffff') }));

// ---------- destaques: brilho, erro (X vermelho), ok (selo verde) ----------
function xVermelho() {
  const g = new THREE.Group();
  for (const s of [1, -1]) { const b = caixa(.24, 1.15, .24, '#e2364a', .08); b.children[0].position.y = 0; b.rotation.z = s * Math.PI / 4; g.add(b); }
  scene.add(g); return g;
}
function seloOk() {
  const g = new THREE.Group();
  const disco = cilindro(.62, .16, '#22c07a'); disco.rotation.x = Math.PI / 2; disco.children[0].position.y = 0; g.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(.62, .06, 10, 40), mat('#ffffff')); aro.position.z = .02; g.add(aro);
  const branco = mat('#ffffff');
  const a = new THREE.Mesh(new THREE.BoxGeometry(.16, .36, .1), branco); a.position.set(-.16, -.06, .1); a.rotation.z = Math.PI / 4; g.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.16, .7, .1), branco); b.position.set(.12, .06, .1); b.rotation.z = -Math.PI / 5; g.add(b);
  scene.add(g); return g;
}
function anel(cor) {
  const m = new THREE.Mesh(new THREE.RingGeometry(1, 1.18, 64), new THREE.MeshBasicMaterial({ color: cor, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; scene.add(m); return m;
}
const DES = (T.destaques || []).map(d => ({ ...d, tipo: d.tipo || 'brilho',
  x: d.tipo === 'erro' ? xVermelho() : null, ok: d.tipo === 'ok' ? seloOk() : null, anel: anel(d.tipo === 'erro' ? '#ff4d5e' : d.tipo === 'ok' ? '#2fd38a' : '#ffd23f') }));
const DUR_MARCA = 3.6;

// confete do final
const confete = []; { const r = rng(99); const cores = ['#ffd23f', '#3d9bf0', '#f37ea8', '#5ccf86', '#8e6cf0', '#ff9f43'];
  for (let i = 0; i < 110; i++) { const c = caixa(.18, .04, .24, cores[i % cores.length], .02); c.userData.p = V(BC.x + (r() - .5) * BW * 1.1, 9 + r() * 7, BC.z + (r() - .5) * BD); c.userData.s = .6 + r() * .8; c.userData.r = r() * 6; scene.add(c); confete.push(c); } }

// ---------- câmera automática ----------
// Cada acontecimento (peça cai, cabo, pacote, destaque) ganha um tiro que enquadra as peças envolvidas;
// acontecimentos colados viram um tiro só; depois de um tempo sem nada, volta para o plano geral.
const tanV = Math.tan(FOV / 2 * Math.PI / 180), tanH = tanV * W / H;
function enquadra(ids, t0, folga = 1, geral = false, extraH = 0) {
  const ps = ids.map(id => PECA[id]).filter(Boolean);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, hh = 1;
  for (const P of ps) { const u = P.g.userData; x0 = Math.min(x0, P.x - u.hw); x1 = Math.max(x1, P.x + u.hw); z0 = Math.min(z0, P.z - u.hd); z1 = Math.max(z1, P.z + u.hd); hh = Math.max(hh, u.h); }
  if (!ps.length) { x0 = bx[0]; x1 = bx[1]; z0 = bz[0]; z1 = bz[1]; }
  hh += extraH;
  const c = V((x0 + x1) / 2, TOP + Math.min(1.2, hh * .45), (z0 + z1) / 2);
  // alguma peça já no tabuleiro bem na frente (entre o alvo e a câmera)? a câmera sobe para olhar por cima dela
  const naFrente = !geral && PC.some(q => !ids.includes(q.id) && q.t < t0 + 1.5 && q.z > z1 - .2 && q.z < z1 + 5 && q.x > x0 - 1.6 && q.x < x1 + 1.6);
  const dir = V(clamp(.38 - c.x * .045, -.15, .7), geral ? .9 : naFrente ? 1.3 : .82, 1).normalize();
  const elev = Math.asin(dir.y), ew = x1 - x0 + 1.4, ed = z1 - z0 + 1.0;
  const dh = ew / 2 / (tanH * .86) + ed / 2 * Math.cos(elev);
  const dv = (ed * Math.sin(elev) + (hh + 1.2) * Math.cos(elev)) / 2 / (tanV * .7);
  const dist = Math.max(geral ? 12 : 10.2, dh, dv) * folga;
  return { t0, alvo: c, pos: c.clone().addScaledVector(dir, dist) };
}
const HOLD = 3.4;
const evs = [];
for (const p of PC) evs.push({ t: p.t, ids: [p.id] });
for (const l of LIG) evs.push({ t: l.t, ids: [l.de, l.para] });
for (const k of PAC) evs.push({ t: k.t, ids: [k.de, k.para], alto: true });
for (const d of DES) evs.push({ t: d.t, ids: [d.peca], alto: d.tipo !== 'brilho' });
evs.sort((a, b) => a.t - b.t);
const vistas = t => PC.filter(p => p.t <= t + .05).map(p => p.id);
const plano = [{ t0: 0, ids: PC.map(p => p.id), abertura: true }];
let cur = null;
for (const e of evs) {
  const t0 = e.t - .95; // a câmera chega um pouco antes da palavra
  if (cur && t0 < cur.t0 + 1.7) { for (const id of e.ids) if (!cur.ids.includes(id)) cur.ids.push(id); cur.fim = e.t + HOLD; cur.alto ||= e.alto; continue; }
  if (cur && t0 > cur.fim + 1.6) plano.push({ t0: cur.fim, ids: vistas(cur.fim), geral: true });
  cur = { t0: Math.max(t0, .3), ids: [...e.ids], fim: e.t + HOLD, alto: e.alto }; plano.push(cur);
}
const tFinal = T.fim.t;
if (cur && tFinal - .6 > cur.fim + 1.6) plano.push({ t0: cur.fim, ids: vistas(cur.fim), geral: true });
plano.push({ t0: tFinal - .6, ids: PC.map(p => p.id), geral: true, folga: 1.0 });
for (let i = 1; i < plano.length; i++) plano[i].t0 = Math.max(plano[i].t0, plano[i - 1].t0 + 1.2);
const TIROS = plano.map(s => {
  if (s.abertura) { const g = enquadra(s.ids, 0, 1.35, true); g.alvo.y += 1.2; g.pos.y += 3; return g; }
  return enquadra(s.ids, s.t0, s.folga || (s.geral ? 1.02 : 1), !!s.geral, s.alto ? 1.9 : 0);
});
const pA = V(0, 0, 0), pB = V(0, 0, 0), aA = V(0, 0, 0), aB = V(0, 0, 0), EIXO_Y = V(0, 1, 0);
function poseDe(i, t, pos, alvo) {
  const s = TIROS[i], dt = Math.min(Math.max(0, t - s.t0), 12), ang = dt * .016;
  const off = s.pos.clone().sub(s.alvo); off.applyAxisAngle(EIXO_Y, ang).multiplyScalar(1 - dt * .006);
  alvo.copy(s.alvo); pos.copy(s.alvo).add(off);
}
function camera_em(t, edK) {
  let i = 0; while (i + 1 < TIROS.length && t >= TIROS[i + 1].t0) i++;
  poseDe(i, t, pA, aA);
  const k = i > 0 ? inOut(prog(t, TIROS[i].t0, 1.15)) : 1;
  if (k < 1) { poseDe(i - 1, t, pB, aB); pA.lerpVectors(pB, pA, k); aA.lerpVectors(aB, aA, k); }
  camera.position.copy(pA); camera.lookAt(aA);
  // a ação sobe um pouco (a legenda mora embaixo) e vai para a direita quando o editor ocupa o canto
  camera.setViewOffset(W, H, -Math.round(edK * 250), 70, W, H);
}

// ---------- chips (rótulos HTML presos a pontos 3D) ----------
const camada = document.getElementById('rotulos');
const chips = [];
function chip(txt, cls, ancora, de, ate) {
  const el = document.createElement('div'); el.className = 'chip ' + (cls || ''); el.textContent = txt; camada.append(el);
  chips.push({ el, ancora, de, ate }); return el;
}
const ed = document.getElementById('editor'), edT = document.getElementById('editor-texto'), edTit = document.getElementById('editor-titulo');
const tmp = V(0, 0, 0);
function posicionaChips(t, tituloK) {
  const edVis = +ed.style.opacity > .05, edW = ed.offsetWidth, edH = ed.offsetHeight;
  for (const c of chips) {
    const vis = t >= c.de && t < c.ate;
    if (!vis) { c.el.style.opacity = 0; continue; }
    tmp.copy(c.ancora(t)).project(camera);
    const cw = c.el.offsetWidth / 2 + 30;
    const x = clamp((tmp.x * .5 + .5) * W, cw, W - cw); let y = clamp((-tmp.y * .5 + .5) * H, 150, H - 240);
    if (edVis && x - cw < 48 + edW && y - 80 < 44 + edH) y = 44 + edH + 100; // nunca por cima do editor
    const k = backOut(prog(t, c.de, .35)), sai = 1 - prog(t, c.ate - .2, .2);
    c.el.style.opacity = Math.min(1, prog(t, c.de, .12)) * sai * (1 - tituloK);
    c.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%) scale(${.4 + .6 * k})`;
  }
}
const acima = (id, dy) => () => topoDe(id).add(V(0, dy, 0));
for (const l of LIG) if (l.rotulo) chip(l.rotulo, 'amarelo', () => l.topo, l.t + .5, l.t + .5 + 3.4);
for (const k of PAC) if (k.texto) chip(k.texto, 'amarelo mono', () => k.env.position.clone().add(V(0, .55, 0)), k.t + .05, k.t + DUR_PAC + .1);
for (const d of DES) if (d.texto) chip(d.texto, d.tipo === 'erro' ? 'erro' : d.tipo === 'ok' ? 'ok' : 'amarelo', acima(d.peca, d.tipo === 'brilho' ? .5 : 2.6), d.t + .4, d.t + DUR_MARCA);

// ---------- HUD: editor, títulos, contador, legenda, fim ----------
const ESC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const KW = /\b(public|private|protected|class|interface|record|enum|extends|implements|return|new|void|static|final|import|package|if|else|for|while|try|catch|throw|throws|var|const|let|function|async|await|export|from|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|ON|CREATE|TABLE|VALUES)\b/g;
const TOKEN = new RegExp('(//.*$|#\\s.*$|--\\s.*$)|("[^"]*"?|\'[^\']*\'?)|(@\\w+)|' + KW.source, 'gm');
function realce(s) { // uma passada: comentário cinza, strings verdes, @anotações amarelas, palavras-chave lilás
  let out = '', i = 0;
  s.replace(TOKEN, (m, com, str, an, kw, pos) => {
    out += ESC(s.slice(i, pos)) + `<span class="${com ? 'cm' : str ? 'st' : an ? 'an' : 'kw'}">${ESC(m)}</span>`; i = pos + m.length; return m;
  });
  return out + ESC(s.slice(i));
}
const EDS = (T.editor || []).slice().sort((a, b) => a.t - b.t);
EDS.forEach((e, i) => { e.passo = Math.min(.034, 3.6 / Math.max(1, e.codigo.length)); e.fimDig = e.t + .15 + e.passo * e.codigo.length;
  e.ate = Math.min(e.fimDig + (e.segura ?? 3.0), i + 1 < EDS.length ? EDS[i + 1].t : 1e9, T.fim.t - .2); });
function editorK(t) { for (const e of EDS) if (t >= e.t && t < e.ate + .3) return { e, k: prog(t, e.t, .15) * (1 - prog(t, e.ate, .3)) }; return { e: null, k: 0 }; }
function editor(t) {
  const { e } = editorK(t), k = editorK(t).k * (1 - tituloK(t)); // o título grande passa na frente: o editor sai de cena
  if (!e) { ed.style.opacity = 0; return; }
  const n = Math.floor(clamp((t - e.t - .15) / (e.fimDig - e.t - .15)) * e.codigo.length);
  ed.style.opacity = k;
  ed.style.transform = `translateY(${(1 - backOut(prog(t, e.t, .3))) * -30}px)`;
  edTit.textContent = e.arquivo + ' · ' + (e.autor || 'o dev escreveu');
  const piscando = n >= e.codigo.length && Math.floor((t - e.fimDig) * 2.5) % 2 === 1;
  edT.innerHTML = realce(e.codigo.slice(0, n)) + (piscando ? '' : '<span class="cursor"></span>');
}
const pecasN = document.getElementById('pecas-n');
const tp = document.getElementById('titulo-peca'), tt1 = document.getElementById('titulo-texto'), tt2 = document.getElementById('titulo-sub');
const TITS = (T.titulos || []).map(x => ({ ...x, dur: 3.2 })).concat([{ t: T.fim.t, texto: T.fim.titulo, sub: T.fim.sub, dur: 4.2 }]);
function tituloK(t) { let k = 0; for (const x of TITS) if (t >= x.t - .1 && t < x.t + x.dur) k = Math.max(k, Math.min(prog(t, x.t - .1, .2), 1 - prog(t, x.t + x.dur - .3, .3))); return k; }
function titulos(t) {
  pecasN.textContent = `${PC.filter(p => t >= p.t).length}/${PC.length}`;
  let a = null; for (const x of TITS) if (t >= x.t && t < x.t + x.dur) a = x;
  if (!a) { tp.style.opacity = 0; return; }
  const k = backOut(prog(t, a.t, .45));
  tt1.textContent = a.texto; tt2.textContent = a.sub || ''; tt2.style.display = a.sub ? '' : 'none';
  tt1.style.fontSize = Math.round(clamp(1650 / (a.texto.length * .62), 80, 150)) + 'px';
  tt2.style.fontSize = Math.round(clamp(1650 / ((a.sub || 'x').length * .56), 40, 62)) + 'px';
  tp.style.opacity = prog(t, a.t, .1) * (1 - prog(t, a.t + a.dur - .3, .3));
  tp.style.transform = `scale(${.3 + .7 * k}) rotate(${(1 - k) * -6}deg)`;
}
const pal = document.getElementById('palavra');
const LINHAS = T.linhas;
function legenda(t) {
  let linha = null; for (const L of LINHAS) if (t >= L.s - .05 && t < L.s + L.d + .3) linha = L;
  if (!linha || !linha.w.length) { pal.style.opacity = 0; return; }
  let p = linha.w[0]; for (const x of linha.w) if (t >= x[1] - .03) p = x;
  pal.textContent = p[0].replace(/[.,!?:;…]+$/, '');
  pal.className = p[2] ? 'kw' : '';
  pal.style.fontSize = p[0].length > 14 ? Math.round(108 * 14 / p[0].length) + 'px' : '';
  const k = backOut(prog(t, p[1] - .03, .14));
  pal.style.opacity = 1 - prog(t, T.card - .2, .2); pal.style.transform = `scale(${.7 + .3 * k})`;
}
const fim = document.getElementById('fim');
function finais(t) { fim.style.opacity = prog(t, T.card, .5); }

// ---------- a cena no tempo t ----------
const voo = (obj, de, para, k, altura) => { obj.position.lerpVectors(de, para, inOut(clamp(k))); obj.position.y += Math.sin(clamp(k) * Math.PI) * altura; };
const COR_ERRO = new THREE.Color('#ff2a3a'), COR_BRILHO = new THREE.Color('#ffd23f'), COR_OK = new THREE.Color('#2fd38a'), PRETO = new THREE.Color('#000000');
function cena(t) {
  // você na mesa: digitando enquanto o editor digita
  const digitando = EDS.some(e => t >= e.t && t < e.fimDig);
  const dig = digitando ? Math.sin(t * 22) * .05 : 0;
  voce.userData.bracos.forEach((b, i) => { b.rotation.x = -1.1 + (i ? dig : -dig); b.position.z = .35; });
  matLed.emissiveIntensity = 1.1 + .4 * Math.sin(t * 3);

  // peças: caem com quique quando a fala as nomeia
  const efeito = {}; // id -> { cor, k, dx, esc, dy }
  for (const d of DES) {
    const dt = t - d.t; if (dt < 0 || dt > DUR_MARCA) continue;
    const e = efeito[d.peca] || (efeito[d.peca] = { cor: PRETO, k: 0, dx: 0, esc: 1, dy: 0 });
    const fade = 1 - prog(t, d.t + DUR_MARCA - .6, .6);
    if (d.tipo === 'erro') { e.verm = Math.max(e.verm || 0, .78 * fade); if (dt < 1) e.dx = Math.sin(dt * 46) * .13 * (1 - dt); }
    else if (d.tipo === 'ok') { e.cor = COR_OK; e.k = Math.max(e.k, .28 * fade * (dt < 1.2 ? 1 : .45)); e.dy = pulo(t, d.t, .5, .35); }
    else { e.cor = COR_BRILHO; e.k = Math.max(e.k, (.17 + .15 * Math.sin(dt * 7)) * fade); e.esc = 1 + .06 * Math.sin(dt * 7) * fade; }
  }
  for (const p of PC) {
    const P = PECA[p.id], g = P.g, u = g.userData;
    const vis = t >= p.t - .05; g.visible = vis; if (!vis) continue;
    const e = efeito[p.id];
    let dy = queda(t, p.t) + (e?.dy || 0);
    for (const k of PAC) { if (k.de === p.id) dy += pulo(t, k.t - .1, .35, .18); if (k.para === p.id) dy += pulo(t, k.t + DUR_PAC - .1, .45, .3); }
    g.position.set(p.x + (e?.dx || 0), TOP + dy, p.z);
    const sq = t < p.t + 1 ? 1 + .12 * Math.sin(prog(t, p.t + .25, .5) * Math.PI) * (1 - prog(t, p.t, .8)) : 1; // amassa ao tocar o tabuleiro
    g.scale.set((e?.esc || 1) * sq, (e?.esc || 1) / sq, (e?.esc || 1) * sq);
    for (const m of tintas[p.id]) {
      m.color.copy(m.userData.base); if (e?.verm) m.color.lerp(COR_ERRO, e.verm);
      m.emissive.copy(e ? e.cor : PRETO); m.emissiveIntensity = e ? e.k : 0;
    }
    if (u.anima) u.anima(t);
  }

  // ligações: o cabo se desenha de A até B; o rótulo fica no alto do arco
  for (const l of LIG) {
    desenha(l.tb, prog(t, l.t, .9));
    l.ponta.visible = t >= l.t + .85; l.ponta.scale.setScalar(Math.max(.001, pop(t, l.t + .85, .3)));
    if (l.spr) {
      const k = pop(t, l.t + 3.7, .35); l.spr.visible = k > .001;
      const s = .5 + .012 * camera.position.distanceTo(l.topo); // cresce um pouco nos planos gerais, para continuar legível
      const img = l.spr.material.map.image, ar = img.width / img.height;
      l.spr.position.copy(l.topo); l.spr.scale.set(s * k * ar * .42, s * k * .42, 1);
    }
  }

  // pacotes: saem do topo de A, voam em arco e pousam no topo de B
  for (const k of PAC) {
    const dt = t - k.t; k.env.visible = dt >= 0 && dt < DUR_PAC + .2;
    if (!k.env.visible) continue;
    const A = topoDe(k.de).add(V(0, .35, 0)), B = topoDe(k.para).add(V(0, .35, 0));
    voo(k.env, A, B, dt / DUR_PAC, .9 + .05 * A.distanceTo(B));
    k.env.rotation.set(0, Math.sin(dt * 3) * .25, 0);
    k.env.scale.setScalar(Math.max(.001, Math.min(pop(t, k.t, .25), 1 - prog(t, k.t + DUR_PAC, .2))));
  }

  // destaques: anel no tabuleiro + X vermelho ou selo verde acima da peça
  for (const d of DES) {
    const dt = t - d.t, P = PECA[d.peca];
    const vis = dt >= 0 && dt < DUR_MARCA; d.anel.visible = vis && dt < 2.4;
    if (d.anel.visible) { const f = (dt % 1.2) / 1.2; d.anel.position.set(P.x, TOP + .02, P.z); d.anel.scale.setScalar(1.1 + f * 1.3); d.anel.material.opacity = (1 - f) * .9; }
    const m = d.x || d.ok; if (!m) continue;
    m.visible = vis && dt > .15; if (!m.visible) continue;
    const k = pop(t, d.t + .15, .4) * (1 - prog(t, d.t + DUR_MARCA - .35, .35));
    m.position.copy(topoDe(d.peca)).add(V(0, .95 + Math.sin(dt * 3) * .06, 0));
    m.quaternion.copy(camera.quaternion);
    if (d.ok) m.rotateY(Math.sin(dt * 2.5) * .3);
    m.scale.setScalar(Math.max(.001, k));
  }

  // final: confete
  confete.forEach(c => { const dt = t - T.fim.t; c.visible = dt > 0 && dt < 7;
    if (c.visible) { const p = c.userData.p; c.position.set(p.x + Math.sin(dt * 2 + c.userData.r) * .4, Math.max(.05, p.y - dt * 2.4 * c.userData.s), p.z); c.rotation.set(dt * 4 + c.userData.r, dt * 3, dt * 2); } });
}

function desenhaQuadro(t) {
  editor(t);
  const tk = tituloK(t);
  cena(t); camera_em(t, editorK(t).k * (1 - tk)); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  posicionaChips(t, tk); titulos(t); legenda(t); finais(t);
}

// ---------- pronto para renderizar ----------
let pronto = false, ultimo = 0;
async function preparar() {
  await Promise.all([document.fonts.load('900 64px Nunito'), document.fonts.load('800 64px Nunito'), document.fonts.load('700 28px "JetBrains Mono"')]);
  await logoImg.decode();
  const x = letreiroCanvas.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(0, 0, 1024, 360, 60); x.fill();
  x.strokeStyle = '#2b59c3'; x.lineWidth = 14; x.beginPath(); x.roundRect(7, 7, 1010, 346, 54); x.stroke();
  x.drawImage(logoImg, 82, 51, 860, 258);
  const tx = new THREE.CanvasTexture(letreiroCanvas); tx.colorSpace = THREE.SRGBColorSpace; letreiro.material.map = tx; letreiro.material.needsUpdate = true;
  REPINTA.forEach(f => f());
  pronto = true;
  desenhaQuadro(window.__hfThreeTime ?? ultimo);
}
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady['pecas'] = preparar();
window.addEventListener('hf-seek', e => { ultimo = e.detail.time; if (pronto) desenhaQuadro(e.detail.time); });
