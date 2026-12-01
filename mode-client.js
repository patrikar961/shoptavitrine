/* ==========================================================================
   ShopTavitrine — mode client
   --------------------------------------------------------------------------
   Ce fichier neutralise les commandes d'apparence pour le visiteur.

   POURQUOI : le client qui vient commander une video n'a rien a faire d'un
   selecteur de theme. On masque donc les boutons, sans rien retirer du site :

     · les 5 ambiances x 6 couleurs restent dans le code, intactes ;
     · theme.js et son.js continuent de fonctionner normalement ;
     · le site s'affiche avec le theme actuel (clair + orange) pour tout le
       monde, sans surprise.

   POUR VOUS, QUAND VOUS TRAVAILLEZ SUR LE SITE :
     · sur ordinateur  -> la touche T ouvre/ferme le panneau d'apparence
                          la touche S coupe/remet le son
     · sur telephone    -> un appui long (0,8 s) en haut a gauche du bandeau
                          ouvre le panneau

   Ces raccourcis ne s'affichent nulle part : aucun visiteur ne les verra.

   CE FICHIER SE CHARGE EN DERNIER, apres theme.js et son.js.
   Pour tout rouvrir aux clients plus tard : supprimez la ligne
     <script src="mode-client.js"></script>
   de chaque page. Les boutons reviennent, exactement comme avant.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------- MASQUER LES BOUTONS */
  (function masquer() {
    /* Le bouton « Theme » du bandeau */
    document.querySelectorAll('[data-open-panel]').forEach(function (el) {
      el.style.display = 'none';
    });

    /* La pastille flottante et le bouton « Son » */
    var flottants = document.querySelector('.floaters');
    if (flottants) flottants.style.display = 'none';

    /* Le panneau d'apparence lui-meme, au cas ou il serait deja ouvert */
    var panneau = document.getElementById('panel');
    var fond = document.getElementById('backdrop');
    if (panneau) panneau.classList.remove('is-open');
    if (fond) fond.classList.remove('is-open');
    document.body.classList.remove('is-locked');

    /* Un style de secours, plus fort qu'une classe : si la feuille de style
       reaffiche un de ces elements, il reste invisible. */
    var g = document.createElement('style');
    g.textContent = '[data-open-panel],.floaters{display:none !important;}';
    document.head.appendChild(g);
  })();

  /* -------------------------------------------------- RACCOURCIS DU PATRON */
  (function raccourcis() {
    function basculerPanneau() {
      var p = document.getElementById('panel');
      var b = document.getElementById('backdrop');
      if (!p) return;
      var ouvert = p.classList.toggle('is-open');
      if (b) b.classList.toggle('is-open', ouvert);
      document.body.classList.toggle('is-locked', ouvert);
    }

    function basculerSon() {
      var b = document.getElementById('soundToggle');
      if (b) b.click();
    }

    document.addEventListener('keydown', function (e) {
      /* On ignore la saisie dans un champ, au cas ou il y en aurait un. */
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;

      if (e.key === 't' || e.key === 'T') basculerPanneau();
      if (e.key === 's' || e.key === 'S') basculerSon();
    });

    /* Sur telephone : appui long dans le coin haut-gauche du bandeau. */
    var zone = null;
    var minuteur = null;

    function poserZone() {
      if (zone) return;
      zone = document.createElement('div');
      zone.setAttribute('aria-hidden', 'true');
      zone.style.cssText =
        'position:fixed;top:0;left:0;width:3.5rem;height:3.5rem;' +
        'z-index:9999;background:transparent;';
      document.body.appendChild(zone);

      zone.addEventListener('touchstart', function () {
        minuteur = setTimeout(basculerPanneau, 800);
      }, { passive: true });

      function annuler() {
        if (minuteur) { clearTimeout(minuteur); minuteur = null; }
      }
      zone.addEventListener('touchend', annuler);
      zone.addEventListener('touchmove', annuler);
      zone.addEventListener('touchcancel', annuler);
    }

    poserZone();
  })();

  /* ==========================================================================
     VIDEO DEMO — LECTURE AVEC LE SON
     --------------------------------------------------------------------------
     Le bouton « Son » etant masque, c'est ici que le son de la video se regle :
     elle demarre audible, avec ses propres commandes visibles.
     Le son de la video n'a rien a voir avec l'ambiance sonore du site.
     ========================================================================== */
  (function videoAvecSon() {
    var v = document.getElementById('demoVideo');
    if (!v) return;

    v.muted = false;
    v.volume = 1;
    v.removeAttribute('muted');
    v.setAttribute('playsinline', '');

    /* Certains navigateurs mobiles refusent le son si la video n'a pas ete
       lancee par un geste. On tente, et on retombe sur muet sans casser
       l'affichage si c'est refuse. */
    var p = v.play();
    if (p && typeof p.then === 'function') {
      p.catch(function () { v.muted = true; });
    }

    /* Au premier geste du visiteur, on redonne le son a la video. */
    function rendreLeSon() {
      v.muted = false;
      v.volume = 1;
      var q = v.play();
      if (q && typeof q.then === 'function') q.catch(function () {});
    }
    window.addEventListener('touchstart', rendreLeSon, { once: true, passive: true });
    window.addEventListener('click', rendreLeSon, { once: true });
  })();

})();
