// Textes en français / italien, galeries d'images et agrandissement au clic.
const T = {
  fr: {
    sous: 'Mes essais de scan 3D au drone', nScans: 'Scans 3D', nRendus: 'Vues 3D',
    titreJardin: 'Maison Claude et Patricia', scanTexte: 'Le jardin, filmé par mon drone puis reconstruit en 3D : chaque point est un petit morceau de photo.',
    charge: 'Chargement…', aideVue: 'Glisser : tourner · deux doigts, ou clic puis molette : zoom',
    trajet: 'Trajet du drone', tourne: 'Rotation', ecran: 'Plein écran',
    points: 'points', photos: 'photos placées', videos: 'vidéos du drone',
    rendusTexte: 'La maison de Claude et Patricia, vue sous plusieurs angles dans le scan 3D.',
    pied: 'Fait par Luca, décembre 2026',
  },
  it: {
    sous: 'Le mie prove di scansione 3D con il drone', nScans: 'Scansioni 3D', nRendus: 'Viste 3D',
    titreJardin: 'Casa Claude e Patricia', scanTexte: 'Il giardino, filmato dal mio drone e poi ricostruito in 3D: ogni punto è un pezzetto di foto.',
    charge: 'Caricamento…', aideVue: 'Trascinare: girare · due dita, o clic e rotellina: zoom',
    trajet: 'Percorso del drone', tourne: 'Rotazione', ecran: 'Schermo intero',
    points: 'punti', photos: 'foto posizionate', videos: 'video del drone',
    rendusTexte: 'La casa di Claude e Patricia, vista da più angolazioni nella scansione 3D.',
    pied: 'Fatto da Luca, dicembre 2026',
  },
};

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
}
document.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { langue = b.dataset.l; localStorage.setItem('langue', langue); appliquer(); }));

const boite = document.getElementById('boite');
function ouvrir(src, titre) { boite.querySelector('img').src = src; boite.querySelector('p').textContent = titre; boite.hidden = false; }
boite.onclick = () => (boite.hidden = true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') boite.hidden = true; });

appliquer();
