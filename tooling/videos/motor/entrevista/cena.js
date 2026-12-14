// Formato "entrevista" · motor de vídeos do Preparatório Vagas · Programa AI
// Entrevista simulada em 3D, no visual dos vídeos "peça por peça" do Cap 15 do Fullstack: a Lia (tech lead) e o
// Beto (candidato) numa mesa de entrevista na sala da Programa AI; o Tico (robô) pausa a cena e explica.
// Dirigida por assets/timings.js (window.T), gerado pelo video.py. Tudo é função do tempo t (hf-seek).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const T = window.T, EV = T.ev;
const root = document.getElementById('root');
const W = +root.dataset.width, H = +root.dataset.height;

// ---------- utilidades de tempo ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const backOut = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const inOut = x => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const pop = (t, t0, d = .4) => (t < t0 ? 0 : backOut(prog(t, t0, d)));
const pulo = (t, t0, d = .5, a = .3) => (t >= t0 && t < t0 + d ? Math.abs(Math.sin(prog(t, t0, d) * Math.PI)) * a : 0);
const janela = (t, a, b, f = .35) => (a == null || b == null ? 0 : Math.min(prog(t, a, f), 1 - prog(t, b, f))); // 0..1 dentro de [a, b]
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
const FUNDO = new THREE.Color('#efe3cf');
scene.background = FUNDO.clone();
const FOV = 32;
const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 220);
scene.add(new THREE.HemisphereLight('#fff6e8', '#9a7350', 1.5));
scene.add(new THREE.AmbientLight('#ffffff', 0.35));
const sol = new THREE.DirectionalLight('#fff1dc', 2.6);
sol.position.set(8, 16, 12); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
scene.add(sol);

// ---------- fábrica (a mesma do motor das peças) ----------
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o });
const comMat = c => (typeof c === 'string' ? mat(c) : c);
function caixa(w, h, d, cor, r = .12) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), comMat(cor));
  m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); g.userData = { w, h, d, mesh: m }; return g;
}
function cilindro(r, h, cor, seg = 32) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), comMat(cor));
  m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); g.userData = { w: r * 2, h, d: r * 2, mesh: m }; return g;
}
const SANS = 'Nunito, sans-serif';
function cabe(x, txt, peso, max, larg) {
  let tam = max; x.font = `${peso} ${tam}px ${SANS}`;
  while (x.measureText(txt).width > larg && tam > 10) { tam -= 2; x.font = `${peso} ${tam}px ${SANS}`; }
  return tam;
}
const REPINTA = [];
function texturaCanvas2(w, h, pinta) { // pintada de novo quando as fontes carregam
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  REPINTA.push(() => { pinta(c); tx.needsUpdate = true; }); return tx;
}
function plano(w, h, tx) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); }
function rotulo(txt, w, h, { bg = '#ffffff', fg = '#22252c', raio = 40, peso = 900, escala = .62 } = {}) {
  return plano(w, h, texturaCanvas2(512, Math.round(512 * h / w), c => {
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, c.width - 8, c.height - 8, raio); x.fill(); }
    const tam = cabe(x, txt, peso, c.height * escala, c.width * .86);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, c.width / 2, c.height / 2 + tam * .04);
  }));
}
function etiqueta(nome, sub, larg) { // plaquinha branca: nome em negrito e sub menor
  const ch = 330;
  return plano(larg, larg * ch / 1024, texturaCanvas2(1024, ch, c => {
    const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 4, w - 12, h - 10, 44); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const t1 = cabe(x, nome, 900, 140, w * .88); x.fillStyle = '#1f232b'; x.fillText(nome, w / 2, h * .37);
    cabe(x, sub, 800, Math.min(84, t1 * .7), w * .88); x.fillStyle = '#5a6272'; x.fillText(sub, w / 2, h * .73);
  }));
}

// ---------- a sala da Programa AI ----------
function texturaRepete(desenhar, rep = 5, tam = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = tam; desenhar(c.getContext('2d'), tam);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const madeira = texturaRepete((x) => { const r = rng(11), tons = ['#c98f58', '#bf8550', '#d39a62', '#c48a55'];
  for (let i = 0; i < 8; i++) {
    let px = 0; while (px < 1024) { const len = 260 + r() * 420; x.fillStyle = tons[Math.floor(r() * tons.length)];
      x.fillRect(px, i * 128, len, 128); x.fillStyle = 'rgba(80,45,20,.35)'; x.fillRect(px, i * 128, 3, 128); px += len; }
    x.fillStyle = 'rgba(80,45,20,.4)'; x.fillRect(0, i * 128, 1024, 3);
  } });
const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: madeira, roughness: .8 }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
const FZ = -9, EX = -11;
const paredeFundo = new THREE.Mesh(new THREE.PlaneGeometry(80, 26), mat('#f3e7d4', { roughness: .9 }));
paredeFundo.position.set(0, 13, FZ); paredeFundo.receiveShadow = true; scene.add(paredeFundo);
const paredeEsq = new THREE.Mesh(new THREE.PlaneGeometry(80, 26), mat('#efdfc6', { roughness: .9 }));
paredeEsq.rotation.y = Math.PI / 2; paredeEsq.position.set(EX, 13, 0); paredeEsq.receiveShadow = true; scene.add(paredeEsq);
{ const rod = caixa(80, .5, .2, '#ffffff', .04); rod.position.set(0, 0, FZ + .1); scene.add(rod); }
const logoImg = new Image(); logoImg.src = 'assets/logo-full.svg';
const letreiroCanvas = document.createElement('canvas'); letreiroCanvas.width = 1024; letreiroCanvas.height = 360;
const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.9), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true }));
letreiro.position.set(1.2, 5.6, FZ + .05); scene.add(letreiro);
const quadro = rotulo(T.quadro, 7, 1.5, { bg: '#2f5d4f', fg: '#f4f1e8', raio: 30, peso: 800, escala: .42 });
quadro.material.toneMapped = true; quadro.rotation.y = Math.PI / 2; quadro.position.set(EX + .05, 4.6, -2.5); scene.add(quadro);
// planta e estante para dar vida ao fundo
{ const vaso = cilindro(.45, .8, '#e2484f'); vaso.position.set(-7.4, 0, FZ + 1.2); scene.add(vaso);
  for (const [x, y, z, r] of [[0, 1.4, 0, .6], [-.35, 1.9, .1, .45], [.35, 1.85, -.05, .45], [0, 2.3, 0, .38]]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat('#5ccf86', { roughness: .8 })); f.position.set(-7.4 + x, y, FZ + 1.2 + z); f.castShadow = true; scene.add(f); }
  const est = caixa(3.2, .14, .8, '#c98d55', .04); est.position.set(6.4, 2.6, FZ + .5); scene.add(est);
  const r = rng(3); for (let i = 0; i < 9; i++) { const h = .5 + r() * .4; const l = caixa(.26, h, .6, ['#3d9bf0', '#ffd23f', '#8e6cf0', '#5ccf86', '#ff9f43'][i % 5], .03); l.position.set(5.1 + i * .3, 2.74, FZ + .5); scene.add(l); }
  const est2 = caixa(3.2, .14, .8, '#c98d55', .04); est2.position.set(6.4, 1.3, FZ + .5); scene.add(est2); }
const tapete = caixa(11, .05, 7.2, '#3fc4ad', .03); tapete.position.set(0, 0, .4); scene.add(tapete);

// ---------- a mesa da entrevista ----------
const MESA_H = 2.2;
const mesa = new THREE.Group(); scene.add(mesa);
{ const tampo = caixa(4.6, .18, 2.0, '#c98d55', .06); tampo.position.y = MESA_H - .18; mesa.add(tampo);
  for (const [x, z] of [[-2.1, -.8], [2.1, -.8], [-2.1, .8], [2.1, .8]]) { const p = caixa(.14, MESA_H - .18, .14, '#ffffff', .05); p.position.set(x, 0, z); mesa.add(p); }
  const caneca = caixa(.3, .38, .3, '#3d9bf0', .1); caneca.position.set(.2, MESA_H, -.55); mesa.add(caneca);
  const papel = caixa(.7, .02, .95, '#ffffff', .01); papel.position.set(-.9, MESA_H, .2); papel.rotation.y = .2; mesa.add(papel); }
function laptop(x, rotY, corTela) {
  const g = new THREE.Group(); g.position.set(x, MESA_H, 0); g.rotation.y = rotY; mesa.add(g);
  const base = caixa(1.1, .06, .75, '#c9ced6', .03); g.add(base);
  const piv = new THREE.Group(); piv.position.set(0, .06, -.37); piv.rotation.x = -.3; g.add(piv);
  const tela = caixa(1.1, .72, .05, '#2a2e37', .03); piv.add(tela);
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(.98, .6), new THREE.MeshBasicMaterial({ color: corTela, toneMapped: false })); luz.position.set(0, .36, .03); piv.add(luz);
  return g;
}
// Lia (esquerda) e Beto (direita), frente a frente, cada um com seu notebook
laptop(-1.25, Math.PI / 2 - .12, '#ffd9e2');
laptop(1.25, -Math.PI / 2 + .12, '#d6ecff');
function cadeira(x, rotY) {
  const g = new THREE.Group(); g.position.set(x, 0, 0); g.rotation.y = rotY; scene.add(g);
  const assento = caixa(1.25, .2, 1.15, '#2a2e37', .08); assento.position.y = 1.05; g.add(assento);
  const encosto = caixa(1.15, 1.45, .18, '#2a2e37', .08); encosto.position.set(0, 1.25, -.62); g.add(encosto);
  g.add(caixa(.14, 1.05, .14, '#5b6170', .05)); return g;
}
// plaquinhas de nome na mesa, viradas para a câmera
function placaNome(nome, sub, x) { const p = etiqueta(nome, sub, 1.25); p.position.set(x, MESA_H + .22, .95); p.rotation.x = -.25; scene.add(p);
  const pe = caixa(1.25, .06, .25, '#1f232b', .02); pe.position.set(x, MESA_H - .02, .9); scene.add(pe); }
placaNome('Lia', 'tech lead', -1.2);
placaNome('Beto', 'candidato', 1.2);

// ---------- personagens ----------
function boneco({ camisa, calca = '#2c3550', pele = '#f1c8a0', cabelo, longo = false }) {
  const g = new THREE.Group();
  for (const x of [-.22, .22]) {
    const p = caixa(.36, .4, 1.0, calca, .1); p.position.set(x, 1.25, .3); g.add(p);
    const c = caixa(.34, 1.05, .36, calca, .1); c.position.set(x, .2, .72); g.add(c);
  }
  const tronco = caixa(1.0, 1.15, .6, camisa, .18); tronco.position.y = 1.6; g.add(tronco);
  const bracos = [-.62, .62].map(x => { const b = caixa(.28, .95, .3, camisa, .12); b.position.set(x, 1.75, .05); g.add(b); return b; });
  const cabeca = new THREE.Group(); cabeca.position.y = 2.8; g.add(cabeca);
  cabeca.add(caixa(.78, .78, .74, pele, .2));
  const topo = caixa(.84, .32, .8, cabelo, .14); topo.position.y = .58; cabeca.add(topo);
  const nuca = caixa(.84, .5, .2, cabelo, .08); nuca.position.set(0, .3, -.32); cabeca.add(nuca);
  if (longo) { // cabelo comprido: laterais e costas até o ombro
    for (const x of [-.42, .42]) { const l = caixa(.12, .85, .62, cabelo, .05); l.position.set(x, -.05, -.06); cabeca.add(l); }
    const costas = caixa(.86, 1.0, .18, cabelo, .06); costas.position.set(0, -.35, -.38); cabeca.add(costas);
  }
  const olho = mat('#1f232b');
  for (const x of [-.17, .17]) { const o = new THREE.Mesh(new THREE.BoxGeometry(.1, .13, .03), olho); o.position.set(x, .47, .38); cabeca.add(o); }
  const boca = new THREE.Mesh(new THREE.BoxGeometry(.24, .07, .03), mat('#8a2f3a')); boca.position.set(0, .24, .38); cabeca.add(boca);
  g.userData = { bracos, cabeca, boca, h: 3.6 };
  return g;
}
const brilho = (cor, k = 1.3) => new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: k });
function robo() { // o Tico: corpo claro, cabeça azul com tela e antena (o "AGENTE" do Cap 15)
  const g = new THREE.Group();
  g.add(caixa(1.0, .28, .8, '#5b6170', .1));
  const corpo = caixa(1.1, 1.05, .8, '#e9ecf1', .18); corpo.position.y = .28; g.add(corpo);
  const peito = rotulo('TICO', .86, .26, { bg: '#3d9bf0', fg: '#ffffff', raio: 30, escala: .62 }); peito.position.set(0, .86, .405); g.add(peito);
  const cabeca = new THREE.Group(); cabeca.position.y = 1.36; g.add(cabeca);
  cabeca.add(caixa(1.0, .74, .8, '#3d9bf0', .2));
  const tela = caixa(.8, .44, .04, '#14161c', .06); tela.position.set(0, .15, .4); cabeca.add(tela);
  const olhos = [-.18, .18].map(x => { const o = new THREE.Mesh(new THREE.BoxGeometry(.13, .13, .03), brilho('#5ff2ff', 1.6)); o.position.set(x, .37, .44); cabeca.add(o); return o; });
  const boca = new THREE.Mesh(new THREE.BoxGeometry(.26, .05, .03), brilho('#5ff2ff', 1.4)); boca.position.set(0, .22, .44); cabeca.add(boca);
  const haste = cilindro(.03, .3, '#8a8f99'); haste.position.y = .74; cabeca.add(haste);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 10), brilho('#ff5f57', 1.2)); bola.position.y = 1.1; cabeca.add(bola);
  const bracos = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * .68, 1.15, 0); const m = caixa(.22, .72, .22, '#c9ced6', .08); m.position.y = -.72; b.add(m);
    const mao = new THREE.Mesh(new THREE.SphereGeometry(.15, 14, 10), mat('#3d9bf0')); mao.position.y = -.78; b.add(mao); g.add(b); return b; });
  g.userData = { h: 2.4, cabeca, olhos, bracos, bola, boca };
  return g;
}
const SEAT = 2.75;
const GIRO = .6; // os dois se viram um pouco para a câmera (truque de palco)
cadeira(-SEAT, Math.PI / 2 - GIRO); cadeira(SEAT, -Math.PI / 2 + GIRO);
const lia = boneco({ camisa: '#e2484f', cabelo: '#7a4a2a', pele: '#f1c8a0', longo: true });
lia.position.set(-SEAT, 0, 0); lia.rotation.y = Math.PI / 2 - GIRO; scene.add(lia);
const beto = boneco({ camisa: '#3d9bf0', cabelo: '#2a1a10', pele: '#e0ac7e' });
beto.position.set(SEAT, 0, 0); beto.rotation.y = -Math.PI / 2 + GIRO; scene.add(beto);
const tico = robo(); scene.add(tico);
const TICO_CASA = V(-5.4, 0, 2.3), TICO_FRENTE = V(-1.2, 0, 3.6);

// marcas 3D sobre o Beto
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
const marcaX = xVermelho(), marcaOk = seloOk();
const anel = new THREE.Mesh(new THREE.RingGeometry(1, 1.14, 64), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
anel.rotation.x = -Math.PI / 2; anel.position.y = .07; scene.add(anel);
const confete = []; { const r = rng(99); const cores = ['#ffd23f', '#3d9bf0', '#f37ea8', '#5ccf86', '#8e6cf0', '#ff9f43'];
  for (let i = 0; i < 90; i++) { const c = caixa(.16, .04, .22, cores[i % cores.length], .02); c.userData.p = V((r() - .5) * 11, 8 + r() * 6, (r() - .5) * 6 + .5); c.userData.s = .6 + r() * .8; c.userData.r = r() * 6; scene.add(c); confete.push(c); } }

// ---------- "congelar": na pausa do Tico, a sala escurece e perde a cor; o Tico e as marcas não ----------
const livres = new Set(); for (const g of [tico, marcaX, marcaOk, anel, ...confete]) g.traverse(o => livres.add(o));
const CINZA = { value: 0 }; // 0 = cores normais, 1 = sala congelada (cinza e mais escura)
const tingidos = new Set();
scene.traverse(o => { if (!o.isMesh || livres.has(o) || tingidos.has(o.material)) return; const m = o.material; tingidos.add(m);
  m.onBeforeCompile = sh => { // dessatura depois da textura: vale para madeira, rótulos e telas também
    sh.uniforms.uCinza = CINZA;
    sh.fragmentShader = 'uniform float uCinza;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))) * .62, uCinza);');
  };
  m.needsUpdate = true; });
function congela(k) {
  CINZA.value = k * .9;
  scene.background.copy(FUNDO).lerp(new THREE.Color('#5e5b57'), k * .8);
}

// ---------- câmera: um tiro por fala, enquadrando quem fala ----------
const CABECA = { lia: V(-SEAT + .25, 2.9, .1), beto: V(SEAT - .25, 2.9, .1) };
const DIRS = {
  geral: [V(0, 1.9, .2), V(.35, .55, 1), 15.5], dupla: [V(0, 2.3, .2), V(0, .3, 1), 10.5],
  lia: [V(-1.6, 2.4, .3), V(.35, .3, 1), 8], lia2: [V(-1.3, 2.4, .3), V(.18, .28, 1), 9.5],
  beto: [V(1.6, 2.4, .3), V(-.35, .3, 1), 8], beto2: [V(1.3, 2.4, .3), V(-.18, .28, 1), 9.5],
  // o Tico em primeiro plano à esquerda, o Beto (com o X ou o selo) no meio e o painel à direita
  tico: [V(2.6, 2.6, 1.5), V(-.15, .25, 1), 12.5],
};
const TIROS = T.tiros.map(([t0, nome, rapido]) => {
  const [alvo, dir, dist] = DIRS[nome] || DIRS.geral;
  return { t0, alvo: alvo.clone(), pos: alvo.clone().addScaledVector(dir.clone().normalize(), dist), dur: rapido ? .45 : 1.1, gira: nome === 'geral' && rapido };
});
const EIXO_Y = V(0, 1, 0), pA = V(0, 0, 0), pB = V(0, 0, 0), aA = V(0, 0, 0), aB = V(0, 0, 0);
function poseDe(i, t, pos, alvo) {
  const s = TIROS[i], dt = Math.min(Math.max(0, t - s.t0), 12);
  const ang = s.gira ? -Math.min(dt, 1.6) * .9 : dt * .012; // no "rebobinando" a câmera gira para trás
  const off = s.pos.clone().sub(s.alvo); off.applyAxisAngle(EIXO_Y, ang).multiplyScalar(1 - dt * .005);
  alvo.copy(s.alvo); pos.copy(s.alvo).add(off);
}
function camera_em(t) {
  let i = 0; while (i + 1 < TIROS.length && t >= TIROS[i + 1].t0) i++;
  poseDe(i, t, pA, aA);
  const k = i > 0 ? inOut(prog(t, TIROS[i].t0, TIROS[i].dur)) : 1;
  if (k < 1) { poseDe(i - 1, t, pB, aB); pA.lerpVectors(pB, pA, k); aA.lerpVectors(aB, aA, k); }
  camera.position.copy(pA); camera.lookAt(aA);
  camera.setViewOffset(W, H, 0, 40, W, H);
}

// ---------- chips HTML presos a pontos 3D ----------
const camada = document.getElementById('rotulos');
const chips = [];
function chip(txt, cls, ancora, de, ate) {
  if (de == null || ate == null) return;
  const el = document.createElement('div'); el.className = 'chip ' + (cls || ''); el.textContent = txt; camada.append(el);
  chips.push({ el, ancora, de, ate });
}
const sobre = (g, dy) => () => { const v = V(0, 0, 0); g.getWorldPosition(v); v.y += dy; return v; };
const tmp = V(0, 0, 0);
function posicionaChips(t, apaga) {
  for (const c of chips) {
    if (t < c.de || t >= c.ate) { c.el.style.opacity = 0; continue; }
    tmp.copy(c.ancora()).project(camera);
    const cw = c.el.offsetWidth / 2 + 30;
    const x = clamp((tmp.x * .5 + .5) * W, cw, W - cw), y = clamp((-tmp.y * .5 + .5) * H, 230, H - 240);
    const k = backOut(prog(t, c.de, .35));
    c.el.style.opacity = Math.min(1, prog(t, c.de, .12)) * (1 - prog(t, c.ate - .2, .2)) * (1 - apaga);
    c.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%) scale(${.4 + .6 * k})`;
  }
}
chip('TENTATIVA 1', 'erro', sobre(beto, 4.0), EV.t1 + 1.3 + (EV.abre == null ? 3 : 0), EV.pausa1);
chip('TENTATIVA 2', 'ok', sobre(beto, 4.0), EV.t2 + 1.5, EV.pausa2);
chip('+1 PONTO', 'amarelo grande', sobre(beto, 3.9), EV.ponto, EV.ponto + 3.2);
if (EV.abre == null) { // sem abertura, os papéis aparecem na primeira fala de cada um
  chip('LIA · tech lead', 'amarelo', sobre(lia, 4.0), EV.pergunta + .2, EV.pergunta + 3.0);
  chip('BETO · candidato', 'amarelo', sobre(beto, 4.0), EV.t1 + 1.5, EV.t1 + 4.3);
}

// ---------- HUD: pergunta, painel do Tico, títulos, legenda, fim ----------
const elPerg = document.getElementById('pergunta'), elPausa = document.getElementById('pausa');
const painel = document.getElementById('painel'), vhs = document.getElementById('vhs');
const ESC = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const VERSOES = {};
function versao(id, cls, titulo, itens) {
  const d = document.createElement('div'); d.className = 'versao ' + cls;
  d.innerHTML = `<h3>${titulo}</h3>` + itens.map((x, i) => `<div class="item" data-i="${i}"><b>${x.icone || ''}</b><span>${x.html ?? ESC(x.texto)}</span></div>`).join('');
  painel.append(d); VERSOES[id] = { el: d, itens: [...d.querySelectorAll('.item')], tempos: itens.map(x => x.t) };
}
if (EV.abre != null) versao('abre', 'abre', 'ENTREVISTA SIMULADA', [
  { html: '<em>LIA</em> faz a tech lead', icone: '', t: T.nomes.lia }, { html: '<em>BETO</em> é o candidato', icone: '', t: T.nomes.beto },
  { html: '<em>TICO</em> pausa e explica', icone: '', t: T.nomes.tico }]);
versao('ruim', 'mal', 'POR QUE SOOU MAL', T.ruim.map(x => ({ ...x, icone: '' })));
versao('boa', 'bem', 'POR QUE FUNCIONOU', T.boa.map(x => ({ ...x, icone: '' })));
versao('regra', 'regra', 'A REGRA', [{ html: T.regra, t: EV.regra + .3 }]);
const FAIXAS = [['abre', EV.abre, EV.abre_fim], ['ruim', EV.pausa1 + .5, EV.pausa1_fim], ['boa', EV.pausa2 + .5, EV.pausa2_fim], ['regra', EV.regra + .1, EV.card + .4]];
function hud(t) {
  // a pergunta fica no alto desde que a Lia pergunta
  const kp = janela(t, EV.pergunta, EV.card, .3);
  elPerg.style.opacity = kp; elPerg.style.transform = `translateX(-50%) translateY(${(1 - backOut(prog(t, EV.pergunta, .4))) * -40}px)`;
  // pausa do Tico
  const kc = Math.max(janela(t, EV.pausa1, EV.pausa1_fim), janela(t, EV.pausa2, EV.pausa2_fim));
  elPausa.style.opacity = kc;
  // painel
  let ativo = null, k = 0;
  for (const [id, a, b] of FAIXAS) { const kk = VERSOES[id] ? janela(t, a, b, .3) : 0; if (kk > k) { k = kk; ativo = id; } }
  painel.style.opacity = k; painel.style.transform = `translateX(${(1 - backOut(prog(t, FAIXAS.find(f => f[0] === ativo)?.[1] ?? 0, .45))) * 80}px)`;
  for (const [id, v] of Object.entries(VERSOES)) {
    v.el.style.display = id === ativo ? '' : 'none';
    if (id !== ativo) continue;
    v.itens.forEach((it, i) => { const ti = v.tempos[i]; const kk = backOut(prog(t, ti, .35)); it.style.opacity = prog(t, ti, .1); it.style.transform = `translateX(${(1 - kk) * 50}px) scale(${.85 + .15 * kk})`; });
  }
  // rebobinando: listras de fita
  vhs.style.opacity = janela(t, EV.rebobina, EV.t2 + .2, .15) * .9;
  vhs.style.backgroundPositionY = `${Math.round(t * 900) % 1080}px`;
}
const tp = document.getElementById('titulo-peca'), tt1 = document.getElementById('titulo-texto'), tt2 = document.getElementById('titulo-sub');
const TITS = T.titulos;
function tituloK(t) { let k = 0; for (const x of TITS) if (t >= x.t - .1 && t < x.t + x.dur) k = Math.max(k, Math.min(prog(t, x.t - .1, .2), 1 - prog(t, x.t + x.dur - .3, .3))); return k; }
function titulos(t) {
  let a = null; for (const x of TITS) if (t >= x.t && t < x.t + x.dur) a = x;
  if (!a) { tp.style.opacity = 0; return; }
  const k = backOut(prog(t, a.t, .45));
  tt1.textContent = a.texto; tt2.textContent = a.sub || ''; tt2.style.display = a.sub ? '' : 'none';
  tt1.style.fontSize = Math.round(clamp(1650 / (a.texto.length * .62), 80, 140)) + 'px';
  tp.style.opacity = prog(t, a.t, .1) * (1 - prog(t, a.t + a.dur - .3, .3));
  tp.style.transform = `scale(${.3 + .7 * k}) rotate(${(1 - k) * -6}deg)`;
}
const pal = document.getElementById('palavra'), quem = document.getElementById('quem');
const NOME = { LIA: ['LIA', 'lia'], BETO: ['BETO', 'beto'], LLM: ['TICO', 'tico'] };
function legenda(t) {
  let L = null; for (const x of T.linhas) if (t >= x.s - .05 && t < x.s + x.d + .3) L = x;
  if (!L || !L.w.length || t >= EV.card) { pal.style.opacity = 0; quem.style.opacity = 0; return; }
  let p = L.w[0]; for (const x of L.w) if (t >= x[1] - .03) p = x;
  pal.textContent = p[0].replace(/[.,!?:;…]+$/, ''); pal.className = p[2] ? 'kw' : '';
  pal.style.fontSize = p[0].length > 14 ? Math.round(104 * 14 / p[0].length) + 'px' : '';
  const k = backOut(prog(t, p[1] - .03, .14));
  pal.style.opacity = 1; pal.style.transform = `scale(${.7 + .3 * k})`;
  const [n, cls] = NOME[L.quem]; quem.textContent = n; quem.className = cls; quem.style.opacity = 1;
}
const fim = document.getElementById('fim');

// ---------- a cena no tempo t ----------
const falando = (q, t) => T.linhas.some(L => L.quem === q && t >= L.s && t < L.s + L.d);
const voo = (obj, de, para, k, altura) => { obj.position.lerpVectors(de, para, inOut(clamp(k))); obj.position.y += Math.sin(clamp(k) * Math.PI) * altura; };
const FRENTE = T.frente, CONGELA = T.congela; // janelas [início, fim] vindas do video.py
function anima(p, q, t, idx) {
  const u = p.userData, fala = falando(q, t);
  u.boca.scale.y = fala ? .5 + Math.abs(Math.sin(t * 13 + idx)) * 2.4 : 1;
  u.cabeca.rotation.x = fala ? Math.sin(t * 5 + idx) * .06 : Math.sin(t * .8 + idx) * .02;
  u.cabeca.rotation.y = fala ? Math.sin(t * 2.3 + idx) * .12 : 0;
  u.bracos.forEach((b, i) => { b.rotation.x = -1.1 + (fala && i === 1 ? Math.sin(t * 4.5 + idx) * .32 - .2 : Math.sin(t * .9 + i) * .02); b.position.z = .35; });
  p.position.y = fala ? Math.abs(Math.sin(t * 6 + idx)) * .05 : 0;
}
function cena(t) {
  const kCong = Math.max(...CONGELA.map(([a, b]) => janela(t, a, b, .4)));
  congela(kCong);
  if (kCong < .5) { anima(lia, 'LIA', t, 0); anima(beto, 'BETO', t, 2); }
  // o Beto encolhe quando erra e se endireita na segunda tentativa
  beto.rotation.z = -.06 * janela(t, EV.pausa1, EV.rebobina, .5);
  // quem fala ganha um anel no chão
  const fl = falando('LIA', t) ? lia : falando('BETO', t) ? beto : null;
  anel.visible = !!fl && kCong < .3;
  if (fl) { const k = (t * .8) % 1; anel.position.x = fl.position.x; anel.position.z = fl.position.z + .3; anel.scale.setScalar(1.1 + k * .5); anel.material.opacity = (1 - k) * .8; }
  // o Tico: espera no canto; na pausa vem para a frente
  let k = 0; for (const [a, b] of FRENTE) k = Math.max(k, janela(t, a, b, .8));
  tico.position.lerpVectors(TICO_CASA, TICO_FRENTE, inOut(k));
  tico.position.y = Math.sin(clamp(k) * Math.PI) * .5 * (k > 0 && k < 1 ? 1 : 0);
  tico.rotation.y = .55 - .5 * inOut(k);
  tico.scale.setScalar(1.15 + .15 * inOut(k));
  const u = tico.userData, fala = falando('LLM', t);
  u.bracos.forEach((b, i) => { b.rotation.x = fala ? -.3 + Math.sin(t * 4 + i * 2.2) * .45 : -.15 + Math.sin(t * 2 + i) * .06; b.rotation.z = (i ? -1 : 1) * (fala ? .35 : .12); });
  u.cabeca.rotation.y = fala ? Math.sin(t * 2.2) * .18 : Math.sin(t * .9) * .15;
  u.cabeca.rotation.z = fala ? Math.sin(t * 3.1) * .05 : 0;
  u.boca.scale.x = fala ? .4 + Math.abs(Math.sin(t * 12)) * .9 : 1; u.boca.scale.y = fala ? 1 + Math.abs(Math.sin(t * 12)) * 2.5 : 1;
  const pisca = (t % 3.1) < .12 ? .15 : 1; u.olhos.forEach(o => { o.scale.y = pisca; });
  u.bola.material.emissiveIntensity = 1 + .6 * Math.sin(t * 6);
  // X vermelho sobre o Beto na análise da resposta ruim; selo verde na boa
  const cab = V(0, 0, 0); beto.getWorldPosition(cab); cab.y += 4.1;
  const kx = pop(t, EV.pausa1 + .5, .4) * (1 - prog(t, EV.pausa1_fim, .3));
  marcaX.visible = kx > .001; marcaX.position.copy(cab).y += Math.sin(t * 3) * .06; marcaX.quaternion.copy(camera.quaternion); marcaX.scale.setScalar(Math.max(.001, kx));
  const ko = pop(t, EV.pausa2 + .1, .45) * (1 - prog(t, EV.ok_fim, .3));
  marcaOk.visible = ko > .001; marcaOk.position.copy(cab).y += Math.sin(t * 3) * .06; marcaOk.quaternion.copy(camera.quaternion); marcaOk.rotateY(Math.sin(t * 2.5) * .3); marcaOk.scale.setScalar(Math.max(.001, ko));
  confete.forEach(c => { const dt = t - EV.ponto; c.visible = dt > 0 && dt < 4.5;
    if (c.visible) { const p = c.userData.p; c.position.set(p.x + Math.sin(dt * 2 + c.userData.r) * .4, Math.max(.05, p.y - dt * 2.4 * c.userData.s), p.z); c.rotation.set(dt * 4 + c.userData.r, dt * 3, dt * 2); } });
}

function desenhaQuadro(t) {
  cena(t); camera_em(t); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  const tk = tituloK(t);
  hud(t); posicionaChips(t, tk); titulos(t); legenda(t);
  fim.style.opacity = prog(t, EV.card, .5);
}

// ---------- pronto para renderizar ----------
let pronto = false, ultimo = 0;
async function preparar() {
  await Promise.all([document.fonts.load('900 64px Nunito'), document.fonts.load('800 64px Nunito')]);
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
window.__hf.buildReady['entrevista'] = preparar();
window.addEventListener('hf-seek', e => { ultimo = e.detail.time; if (pronto) desenhaQuadro(e.detail.time); });
