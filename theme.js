/* ==========================================================================
   ShopTavitrine — thèmes et palette
   --------------------------------------------------------------------------
   5 ambiances x 6 couleurs d'accent = 30 combinaisons.
   Le choix est posé sur <html> puis gardé en mémoire par le visiteur :
     <html data-theme="sombre" data-accent="orange">
   Ce fichier est chargé par CHAQUE page.

   THEME PAR DEFAUT : sombre.
   Avant, le defaut etait « clair » : un visiteur qui decouvrait le site pour
   la premiere fois n'avait aucun reglage en memoire, et tombait donc sur le
   theme clair, alors que l'identite du site est sombre. Le defaut est
   desormais « sombre » pour tout nouveau visiteur. Un visiteur qui avait deja
   choisi une ambiance la garde : son choix est lu avant le defaut.
   ========================================================================== */

(function () {
  'use strict';

  var THEMES = [
    { id: 'clair',     nom: 'Clair',     apercu: '#fffdfb' },
    { id: 'sombre',    nom: 'Sombre',    apercu: '#0a0a0d' },
    { id: 'nuit',      nom: 'Nuit',      apercu: '#06080f' },
    { id: 'sable',     nom: 'Sable',     apercu: '#faf6f0' },
    { id: 'contraste', nom: 'Contraste', apercu: '#000000' }
  ];

  var ACCENTS = [
    { id: 'orange', nom: 'Orange', c: '#ff6b35' },
    { id: 'bleu',   nom: 'Bleu',   c: '#2f7dff' },
    { id: 'violet', nom: 'Violet', c: '#8b5cf6' },
    { id: 'vert',   nom: 'Vert',   c: '#10b981' },
    { id: 'rose',   nom: 'Rose',   c: '#ec4899' },
    { id: 'rouge',  nom: 'Rouge',  c: '#ef4444' }
  ];

  var CLE_THEME = 'st-theme';
  var CLE_ACCENT = 'st-accent';

  /* Le defaut a change : sombre au lieu de clair. */
  var DEFAUT = { theme: 'sombre', accent: 'orange' };

  var racine = document.documentElement;

  function lire(cle, defaut) {
    try {
      var v = window.localStorage.getItem(cle);
      return v || defaut;
    } catch (e) {
      return defaut;
    }
  }

  function ecrire(cle, valeur) {
    try { window.localStorage.setItem(cle, valeur); } catch (e) { /* navigation privée */ }
  }

  function couleur(accentId) {
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].id === accentId) return ACCENTS[i].c;
    }
    return ACCENTS[0].c;
  }

  function appliquer(theme, accent) {
    racine.setAttribute('data-theme', theme);
    racine.setAttribute('data-accent', accent);
    ecrire(CLE_THEME, theme);
    ecrire(CLE_ACCENT, accent);
    majBoutons(theme, accent);
  }

  function construire() {
    var boiteThemes = document.getElementById('optThemes');
    var boiteCouleurs = document.getElementById('optCouleurs');
    if (!boiteThemes || !boiteCouleurs) return;

    THEMES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.theme = t.id;
      b.innerHTML = '<span class="opt__swatch" style="background:' + t.apercu + '"></span><span>' + t.nom + '</span>';
      b.addEventListener('click', function () {
        appliquer(t.id, racine.getAttribute('data-accent') || DEFAUT.accent);
      });
      boiteThemes.appendChild(b);
    });

    ACCENTS.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt opt--color';
      b.dataset.accent = a.id;
      b.innerHTML = '<span class="opt__swatch" style="background:' + a.c + '"></span><span>' + a.nom + '</span>';
      b.addEventListener('click', function () {
        appliquer(racine.getAttribute('data-theme') || DEFAUT.theme, a.id);
      });
      boiteCouleurs.appendChild(b);
    });
  }

  function majBoutons(theme, accent) {
    document.querySelectorAll('.opt[data-theme]').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.theme === theme);
    });
    document.querySelectorAll('.opt[data-accent]').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.accent === accent);
    });
    document.querySelectorAll('#themeDot').forEach(function (pastille) {
      pastille.style.background = 'linear-gradient(135deg,' + couleur(accent) + ',var(--accent-2))';
    });
  }

  function panneau() {
    var p = document.getElementById('panel');
    var fond = document.getElementById('backdrop');
    function ouvrir() {
      if (p) p.classList.add('is-open');
      if (fond) fond.classList.add('is-open');
    }
    function fermer() {
      if (p) p.classList.remove('is-open');
      if (fond) fond.classList.remove('is-open');
    }
    document.querySelectorAll('[data-open-panel]').forEach(function (b) {
      b.addEventListener('click', ouvrir);
    });
    if (fond) fond.addEventListener('click', fermer);
    var x = document.getElementById('panelClose');
    if (x) x.addEventListener('click', fermer);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fermer();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var theme = lire(CLE_THEME, DEFAUT.theme);
    var accent = lire(CLE_ACCENT, DEFAUT.accent);

    var okTheme = THEMES.some(function (t) { return t.id === theme; });
    var okAccent = ACCENTS.some(function (a) { return a.id === accent; });
    if (!okTheme) theme = DEFAUT.theme;
    if (!okAccent) accent = DEFAUT.accent;

    construire();
    appliquer(theme, accent);
    panneau();
  });
})();
