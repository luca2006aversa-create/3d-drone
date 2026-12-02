// Textes en français / italien, galeries d'images et agrandissement au clic.
const T = {
  fr: {
    sous: 'Mes rendus et mes scans 3D', nScans: 'Scans 3D', nRendus: 'Rendus', nCartes: 'Cartes',
    scanTexte: 'Le jardin, filmé par mon drone puis reconstruit en 3D : chaque point est un petit morceau de photo.',
    charge: 'Chargement…', aideVue: 'Glisser : tourner · deux doigts, ou clic puis molette : zoom',
    trajet: 'Trajet du drone', tourne: 'Rotation', ecran: 'Plein écran',
    points: 'points', photos: 'photos placées', videos: 'vidéos du drone',
    rendusTexte: "Des images calculées sur l'ordinateur, à partir d'une maquette 3D.",
    cartesTexte: 'Des cartes faites pour mes cours : Hanoï et Rouen.', pied: 'Fait par Luca, décembre 2026',
  },
  it: {
    sous: 'I miei render e le mie scansioni 3D', nScans: 'Scansioni 3D', nRendus: 'Render', nCartes: 'Mappe',
    scanTexte: 'Il giardino, filmato dal mio drone e poi ricostruito in 3D: ogni punto è un pezzetto di foto.',
    charge: 'Caricamento…', aideVue: 'Trascinare: girare · due dita, o clic e rotellina: zoom',
    trajet: 'Percorso del drone', tourne: 'Rotazione', ecran: 'Schermo intero',
    points: 'punti', photos: 'foto posizionate', videos: 'video del drone',
    rendusTexte: 'Immagini calcolate al computer, a partire da un modello 3D.',
    cartesTexte: 'Mappe fatte per i miei corsi: Hanoi e Rouen.', pied: 'Fatto da Luca, dicembre 2026',
  },
};

const RENDUS = [
  { src: 'salon-lumiere-du-jour.jpg', fr: 'Salon, lumière du jour', it: 'Soggiorno, luce del giorno' },
  { src: 'maison-heure-doree.jpg', fr: "Maison à l'heure dorée", it: "Casa all'ora dorata" },
  { src: 'maquette-argile.jpg', fr: 'La même maison, en maquette blanche', it: 'La stessa casa, modello bianco' },
  { src: 'avant-apres.jpg', fr: 'Avant / après', it: 'Prima / dopo' },
];
const CARTES = [
  { src: 'carte-hanoi-quartier.jpg', fr: 'Hanoï, le quartier', it: 'Hanoi, il quartiere' },
  { src: 'carte-hanoi-contre-rouen.jpg', fr: 'Hanoï et Rouen à la même échelle', it: 'Hanoi e Rouen alla stessa scala' },
  { src: 'carte-rouen-equipements.jpg', fr: 'Rouen, les équipements', it: 'Rouen, i servizi' },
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
  galerie('gCartes', CARTES);
}
document.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { langue = b.dataset.l; localStorage.setItem('langue', langue); appliquer(); }));

const boite = document.getElementById('boite');
function ouvrir(src, titre) { boite.querySelector('img').src = src; boite.querySelector('p').textContent = titre; boite.hidden = false; }
boite.onclick = () => (boite.hidden = true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') boite.hidden = true; });

appliquer();
