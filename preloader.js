/* ==========================================================================
   ShopTavitrine — préchargeur : détection de l'accueil
   --------------------------------------------------------------------------
   CE QUE FAIT CE FICHIER
   Il pose la classe `st-accueil` sur <html> quand on est sur l'accueil.
   Le CSS et le JavaScript d'animation s'en servent pour savoir s'ils doivent
   faire tourner le logo (accueil) ou seulement le faire grandir (autres pages).

   --------------------------------------------------------------------------
   LE BUG QUI A EMPÊCHÉ LA ROTATION PENDANT TOUT CE TEMPS
   --------------------------------------------------------------------------
   Ce fichier est chargé dans le <head>, AVANT le <body>. À ce moment-là,
   le menu n'existe pas encore dans le document :

       var lienCourant = document.querySelector('.nav a.is-current');

   renvoyait donc `null` à chaque fois. Le script sortait par le `return`
   de la ligne suivante, et la classe n'était JAMAIS posée.

   Conséquence exacte sur le site :
     · pages intérieures -> le CSS applique son animation par défaut,
       le logo grandit. Ça marchait, mais par accident.
     · accueil -> sans la classe, le JavaScript ne savait pas qu'il était
       sur l'accueil et appliquait le mouvement des pages intérieures :
       zoom seul, AUCUNE rotation.

   C'est précisément le symptôme constaté : « il grossit sans tourner ».

   --------------------------------------------------------------------------
   LA CORRECTION
   On n'exécute plus la recherche immédiatement : on attend que le document
   soit construit (DOMContentLoaded).

   Si le script est chargé après coup (ce qui arrive quand le navigateur le
   prend dans son cache), le document est déjà prêt : on exécute tout de
   suite plutôt que d'attendre un événement qui ne viendra jamais.

   --------------------------------------------------------------------------
   FILET DE SÉCURITÉ
   Si le lien courant n'est pas trouvé, on regarde le nom du fichier dans
   l'adresse. C'est moins élégant, mais ça ne peut pas échouer :
     · shoptavitrine.fr/            -> accueil
     · shoptavitrine.fr/index.html  -> accueil
     · shoptavitrine.fr/tarifs.html -> pas l'accueil

   Et si ni l'un ni l'autre ne donne de réponse, on ne pose rien : le logo
   grandit sans tourner, ce qui reste correct et ne casse rien.
   ========================================================================== */

(function () {
  'use strict';

  var racine = document.documentElement;

  function estPageAccueil() {
    /* 1. Par le menu : sur index.html, le lien courant pointe vers
          index.html ; ailleurs, il pointe vers une autre page. */
    var lienCourant = document.querySelector('.nav a.is-current');
    if (lienCourant) {
      var href = lienCourant.getAttribute('href') || '';
      if (/(^|\/)index\.html$/.test(href) || href === '/' || href === './') {
        return true;
      }
      /* Le lien existe et pointe ailleurs : on est sûr de ne pas être
         sur l'accueil. Inutile de tester le filet de sécurité. */
      return false;
    }

    /* 2. Filet de sécurité : le nom du fichier dans l'adresse. */
    var chemin = window.location.pathname;
    if (chemin === '/' || chemin === '') return true;
    if (/(^|\/)index\.html$/.test(chemin)) return true;
    return false;
  }

  function appliquer() {
    if (estPageAccueil()) {
      racine.classList.add('st-accueil');
    }
  }

  /* Le document est-il déjà construit ? Si oui (script servi depuis le
     cache, ou chargé en fin de page), on exécute tout de suite.
     Sinon, on attend. */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', appliquer);
  } else {
    appliquer();
  }
})();
