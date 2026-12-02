// Visionneuse de nuage de points (lecture seule) : souris et tactile, rotation automatique.
// Les points sont en mètres (Est, Nord, Haut).
import * as THREE from './lib/three.module.js';

const toile = document.getElementById('vue3d');
const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true });
rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0b0c);
const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 5000);
const cible = new THREE.Vector3();
const vue = { az: 0.8, el: 0.55, dist: 90 };
let tourne = true, trajet = null, nuage = null, maillage = null;

function lirePly(buf) {
  const o = new Uint8Array(buf), m = new TextEncoder().encode('end_header');
  let fin = 0;
  while (!m.every((c, k) => o[fin + k] === c)) fin++;
  const entete = new TextDecoder().decode(o.subarray(0, fin));
  let debut = fin + m.length; if (o[debut] === 13) debut++; debut++;
  const n = +entete.match(/element vertex (\d+)/)[1];
  const dv = new DataView(buf, debut);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const b = i * 15, x = dv.getFloat32(b, true), y = dv.getFloat32(b + 4, true), z = dv.getFloat32(b + 8, true);
    pos[i * 3] = x; pos[i * 3 + 1] = z; pos[i * 3 + 2] = -y; // (Est, Nord, Haut) -> three
    col[i * 3] = dv.getUint8(b + 12) / 255; col[i * 3 + 1] = dv.getUint8(b + 13) / 255; col[i * 3 + 2] = dv.getUint8(b + 14) / 255;
  }
  return { n, pos, col };
}

async function charger() {
  const ply = lirePly(await (await fetch('scans/jardin.ply')).arrayBuffer());
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(ply.pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(ply.col, 3));
  // taille des points : curseur logarithmique, de 2 mm à 50 cm
  const tPts = document.getElementById('tPts'), tailleP = () => 0.002 * Math.pow(250, +tPts.value / 100);
  nuage = new THREE.Points(g, new THREE.PointsMaterial({ size: tailleP(), vertexColors: true }));
  tPts.oninput = () => { nuage.material.size = tailleP(); };
  scene.add(nuage);
  const med = (k) => { const a = []; for (let i = k; i < ply.pos.length; i += 3) a.push(ply.pos[i]); a.sort((u, v) => u - v); return a[a.length >> 1]; };
  cible.set(med(0), med(1), med(2));
  document.getElementById('nPts').textContent = ply.n.toLocaleString('fr-FR');
  document.getElementById('charge').remove();
  try {
    const t = await (await fetch('scans/jardin-trajet.json')).json();
    const pts = t.cameras.map(([x, y, z]) => new THREE.Vector3(x, z, -y));
    trajet = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff5a1f }));
    scene.add(trajet);
    document.getElementById('nCam').textContent = t.cameras.length;
  } catch { /* pas de trajet */ }
}

// --- souris et doigts : 1 pointeur = tourner (clic droit = déplacer), 2 doigts = zoom + déplacer ---
const doigts = new Map();
let avant = null;
const resume = () => {
  const p = [...doigts.values()];
  const x = p.reduce((s, q) => s + q.x, 0) / p.length, y = p.reduce((s, q) => s + q.y, 0) / p.length;
  const d = p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
  return { x, y, d, n: p.length };
};
const deplacer = (dx, dy) => {
  const k = vue.dist * 0.0015;
  cible.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrix, 0), -dx * k).addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrix, 1), dy * k);
};
toile.addEventListener('contextmenu', (e) => e.preventDefault());
toile.addEventListener('pointerdown', (e) => {
  toile.setPointerCapture(e.pointerId);
  doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
  avant = resume(); arreterRotation();
});
const lacher = (e) => { doigts.delete(e.pointerId); avant = doigts.size ? resume() : null; };
toile.addEventListener('pointerup', lacher);
toile.addEventListener('pointercancel', lacher);
toile.addEventListener('pointermove', (e) => {
  if (!doigts.has(e.pointerId)) return;
  const b = doigts.get(e.pointerId).b;
  doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, b });
  const now = resume();
  if (avant && now.n === avant.n) {
    const dx = now.x - avant.x, dy = now.y - avant.y;
    if (now.n === 1 && b !== 2) { vue.az -= dx * 0.006; vue.el = Math.max(0.05, Math.min(1.5, vue.el + dy * 0.006)); }
    else deplacer(dx, dy);
    if (now.n === 2 && avant.d > 0) vue.dist = Math.max(3, Math.min(400, vue.dist * avant.d / now.d));
  }
  avant = now;
});
// la molette zoome seulement après un clic dans la scène : sinon elle fait défiler la page
let actif = false;
toile.addEventListener('pointerdown', () => (actif = true));
toile.addEventListener('pointerleave', () => (actif = false));
toile.addEventListener('wheel', (e) => { if (!actif && !document.fullscreenElement) return; e.preventDefault(); arreterRotation(); vue.dist = Math.max(3, Math.min(400, vue.dist * Math.exp(e.deltaY * 0.001))); }, { passive: false });

// --- boutons ---
// maillage : chargé au premier clic (sommets xyz float + rgb, faces uchar + 3 uint), remplace le nuage
const bMaillage = document.getElementById('bMaillage');
async function chargerMaillage() {
  const buf = await (await fetch('scans/jardin-maillage.ply')).arrayBuffer();
  const o8 = new Uint8Array(buf), mq = new TextEncoder().encode('end_header');
  let d = 0; while (!mq.every((c, k) => o8[d + k] === c)) d++;
  const ent = new TextDecoder().decode(o8.subarray(0, d));
  d += mq.length; if (o8[d] === 13) d++; d++;
  const nV = +ent.match(/element vertex (\d+)/)[1], nF = +ent.match(/element face (\d+)/)[1];
  const dv = new DataView(buf), pos = new Float32Array(nV * 3), col = new Uint8Array(nV * 3), ind = new Uint32Array(nF * 3);
  for (let i = 0; i < nV; i++, d += 15) {
    pos[i * 3] = dv.getFloat32(d, true); pos[i * 3 + 1] = dv.getFloat32(d + 8, true); pos[i * 3 + 2] = -dv.getFloat32(d + 4, true);
    col[i * 3] = o8[d + 12]; col[i * 3 + 1] = o8[d + 13]; col[i * 3 + 2] = o8[d + 14];
  }
  for (let f = 0; f < nF; f++, d += 13) { ind[f * 3] = dv.getUint32(d + 1, true); ind[f * 3 + 1] = dv.getUint32(d + 5, true); ind[f * 3 + 2] = dv.getUint32(d + 9, true); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
  g.setIndex(new THREE.BufferAttribute(ind, 1));
  maillage = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  scene.add(maillage);
  return nF;
}
bMaillage.onclick = async () => {
  if (bMaillage.disabled) return;
  const voir = !bMaillage.classList.contains('on');
  if (voir && !maillage) {
    bMaillage.disabled = true; const t = bMaillage.textContent; bMaillage.textContent = '…';
    try { await chargerMaillage(); } catch { bMaillage.textContent = t; bMaillage.disabled = false; return; }
    bMaillage.textContent = t; bMaillage.disabled = false;
  }
  if (maillage) maillage.visible = voir;
  if (nuage) nuage.visible = !voir;
  document.getElementById('tPts').parentElement.style.display = voir ? 'none' : '';
  bMaillage.classList.toggle('on', voir);
};
const bTourne = document.getElementById('bTourne');
function arreterRotation() { tourne = false; bTourne.classList.remove('on'); }
bTourne.onclick = () => { tourne = !tourne; bTourne.classList.toggle('on', tourne); };
document.getElementById('bTrajet').onclick = (e) => { if (!trajet) return; trajet.visible = !trajet.visible; e.currentTarget.classList.toggle('on', trajet.visible); };
document.getElementById('bEcran').onclick = () => {
  const s = toile.parentElement;
  if (document.fullscreenElement) document.exitFullscreen();
  else if (s.requestFullscreen) s.requestFullscreen();
  else if (s.webkitRequestFullscreen) s.webkitRequestFullscreen();
};

function taille() {
  const w = toile.clientWidth, h = toile.clientHeight;
  if (toile.width !== Math.floor(w * rendu.getPixelRatio()) || toile.height !== Math.floor(h * rendu.getPixelRatio())) {
    rendu.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
}

(function boucle() {
  taille();
  if (tourne) vue.az += 0.0025;
  cam.position.set(cible.x + vue.dist * Math.cos(vue.el) * Math.sin(vue.az), cible.y + vue.dist * Math.sin(vue.el), cible.z + vue.dist * Math.cos(vue.el) * Math.cos(vue.az));
  cam.lookAt(cible);
  rendu.render(scene, cam);
  requestAnimationFrame(boucle);
})();

charger().catch(() => { document.getElementById('charge').textContent = '—'; });
