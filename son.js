/* ==========================================================================
   ShopTavitrine — fond sonore
   --------------------------------------------------------------------------
   RÉGLAGE DU VOLUME — la seule valeur à modifier ici.
   0 = muet · 0.15 = discret (par défaut) · 0.3 = fond sonore ·
   0.5 = bien audible · 1 = maximum
   --------------------------------------------------------------------------
   Le son démarre au premier clic du visiteur, jamais avant : les navigateurs
   bloquent la lecture automatique. Le bouton en bas à droite le coupe.
   Si le fichier ambiance.mp3 est absent, rien ne casse.
   ========================================================================== */

var VOLUME = 0.15;

var audioST = null;
var demarreST = false;
var actifST = true;

function creerAudio() {
  if (audioST) return audioST;
  audioST = new Audio('ambiance.mp3');
  audioST.loop = true;
  audioST.volume = VOLUME;
  audioST.preload = 'auto';
  return audioST;
}

function majBouton() {
  var b = document.getElementById('soundToggle');
  var l = document.getElementById('soundLabel');
  if (!b || !l) return;
  if (actifST && demarreST) {
    b.classList.add('is-on');
    l.textContent = 'Son on';
  } else {
    b.classList.remove('is-on');
    l.textContent = 'Son off';
  }
}

function demarrerSon() {
  if (demarreST || !actifST) return;
  var a = creerAudio();
  var p = a.play();
  if (p && typeof p.then === 'function') {
    p.then(function () {
      demarreST = true;
      majBouton();
    }).catch(function () {
      /* Lecture refusée ou fichier absent : on ne bloque rien. */
    });
  }
}

function couperSon() {
  actifST = false;
  if (audioST) audioST.pause();
  majBouton();
}

function remettreSon() {
  actifST = true;
  var a = creerAudio();
  a.play().then(function () {
    demarreST = true;
    majBouton();
  }).catch(function () {});
  majBouton();
}

document.addEventListener('DOMContentLoaded', function () {
  var b = document.getElementById('soundToggle');
  if (b) {
    b.addEventListener('click', function () {
      if (actifST) { couperSon(); } else { remettreSon(); }
    });
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    actifST = false;
    majBouton();
    return;
  }

  window.addEventListener('click', demarrerSon, { once: true });
  window.addEventListener('touchstart', demarrerSon, { once: true });
});
