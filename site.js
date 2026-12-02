// Textes en français / italien, galeries d'images et agrandissement au clic.
const T = {
  fr: {
    sous: 'Mes essais de scan 3D au drone', nScans: 'Scans 3D', nRendus: 'Vues 3D',
    titreJardin: 'Maison Claude et Patricia', scanTexte: 'Le jardin, filmé par mon drone puis reconstruit en 3D : chaque point est un petit morceau de photo.',
    charge: 'Chargement…', aideVue: 'Glisser : tourner · deux doigts, ou clic puis molette : zoom',
    trajet: 'Trajet du drone', tourne: 'Rotation', ecran: 'Plein écran', taille: 'Taille des points', maillage: 'Maillage',
    points: 'points', photos: 'photos placées', videos: 'vidéos du drone',
    titreVideos: 'Les vidéos qui ont servi au scan', videosTexte: "Le drone a tourné autour de la maison. L'ordinateur a pris des images dans ces vidéos pour reconstruire la 3D.",
    rendusTexte: 'La maison de Claude et Patricia, vue sous plusieurs angles dans le scan 3D.',
    pied: 'Fait par Luca, décembre 2026',
  },
  it: {
    sous: 'Le mie prove di scansione 3D con il drone', nScans: 'Scansioni 3D', nRendus: 'Viste 3D',
    titreJardin: 'Casa Claude e Patricia', scanTexte: 'Il giardino, filmato dal mio drone e poi ricostruito in 3D: ogni punto è un pezzetto di foto.',
    charge: 'Caricamento…', aideVue: 'Trascinare: girare · due dita, o clic e rotellina: zoom',
    trajet: 'Percorso del drone', tourne: 'Rotazione', ecran: 'Schermo intero', taille: 'Dimensione dei punti', maillage: 'Mesh',
    points: 'punti', photos: 'foto posizionate', videos: 'video del drone',
    titreVideos: 'I video usati per la scansione', videosTexte: 'Il drone ha girato intorno alla casa. Il computer ha preso delle immagini da questi video per ricostruire il 3D.',
    rendusTexte: 'La casa di Claude e Patricia, vista da più angolazioni nella scansione 3D.',
    pied: 'Fatto da Luca, dicembre 2026',
  },
};

const VIDEOS = [
  { src: 'vol-1', fr: 'Vol 1 · 4 min', it: 'Volo 1 · 4 min' },
  { src: 'vol-2', fr: 'Vol 2 · 1 min', it: 'Volo 2 · 1 min' },
  { src: 'vol-3', fr: 'Vol 3 · 50 s', it: 'Volo 3 · 50 s' },
];
const RENDUS = [
  { src: 'maison-trois-quarts.jpg', fr: 'La maison et le jardin', it: 'La casa e il giardino' },
  { src: 'maison-terrasse.jpg', fr: 'Les toits et la terrasse', it: 'I tetti e la terrazza' },
  { src: 'maison-cote-sud.jpg', fr: 'Un autre côté de la maison', it: "Un altro lato della casa" },
  { src: 'maison-cote-est.jpg', fr: 'Le long du jardin', it: 'Lungo il giardino' },
  { src: 'maison-hauteur-oeil.jpg', fr: 'Presque au niveau du sol', it: 'Quasi a livello del suolo' },
  { src: 'maison-dessus.jpg', fr: 'Vue du dessus', it: "Vista dall'alto" },
  { src: 'maison-trajet-drone.jpg', fr: 'En orange : le vol du drone', it: 'In arancione: il volo del drone' },
];

let langue = localStorage.getItem('langue') || (navigator.language.startsWith('it') ? 'it' : 'fr');

function galerie(id, liste) {
  const g = document.getElementById(id);
  g.innerHTML = '';
  for (const r of liste) {
    const f = document.createElement('figure');
    f.innerHTML = `<img loading="lazy" src="images/${r.src}" alt=""><figcaption></figcaption>`;
    f.querySelector('img').alt = f.querySelector('figcaption').textContent = r[langue];
    f.onclick = () => ouvrir(`images/${r.src}`, r[langue]);
    g.append(f);
  }
}

function appliquer() {
  document.documentElement.lang = langue;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T[langue][el.dataset.t]; });
  document.querySelectorAll('[data-l]').forEach((b) => b.classList.toggle('on', b.dataset.l === langue));
  galerie('gRendus', RENDUS);
  const gv = document.getElementById('gVideos');
  if (!gv.children.length) for (const v of VIDEOS) {
    const f = document.createElement('figure'); f.className = 'video';
    f.innerHTML = `<video controls playsinline preload="none" poster="videos/${v.src}.jpg" src="videos/${v.src}.mp4"></video><figcaption></figcaption>`;
    gv.append(f);
  }
  [...gv.children].forEach((f, k) => (f.querySelector('figcaption').textContent = VIDEOS[k][langue]));
}
document.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { langue = b.dataset.l; localStorage.setItem('langue', langue); appliquer(); }));

const boite = document.getElementById('boite');
function ouvrir(src, titre) { boite.querySelector('img').src = src; boite.querySelector('p').textContent = titre; boite.hidden = false; }
boite.onclick = () => (boite.hidden = true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') boite.hidden = true; });

appliquer();
