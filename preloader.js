/* ==========================================================================
   ShopTavitrine — préchargeur : détection de l'accueil
   --------------------------------------------------------------------------
   CE FICHIER NE SERT PLUS QU'À UNE CHOSE : poser la classe `st-accueil`
   sur <html> quand on est sur l'accueil.

   Il est devenu presque inutile : la rotation du logo ne dépend plus de
   cette classe (voir site.js, où l'animation est décidée autrement, avec
   un filet de sécurité qui ne peut pas échouer). On le garde parce que
   d'autres règles CSS s'en servent encore — la taille du logo, notamment.

   --------------------------------------------------------------------------
   LE BUG QUI A EMPÊCHÉ LA ROTATION PENDANT TOUT CE TEMPS
   --------------------------------------------------------------------------
   Ce fichier est chargé dans le <head>, AVANT le <body>. À ce moment-là,
   le menu n'existe pas encore dans le document :

       var lienCourant = document.querySelector('.nav a.is-current');

   renvoyait donc `null` à chaque fois. Le script sortait par le `return`
   de la ligne suivante, et la classe n'était JAMAIS posée.

   C'est précisément ce qui faisait que le logo grandissait sans tourner.

   --------------------------------------------------------------------------
   LA CORRECTION
   On attend que le document soit construit (DOMContentLoaded) avant de
   chercher le menu. Si le script est servi depuis le cache, le document est
   déjà prêt : on exécute tout de suite.

   FILET DE SÉCURITÉ : si le menu reste introuvable, on regarde le nom du
   fichier dans l'adresse. C'est moins élégant, mais ça ne peut pas échouer.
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', appliquer);
  } else {
    appliquer();
  }
})();
