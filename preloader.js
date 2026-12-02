/* ==========================================================================
   ShopTavitrine — préchargeur : détection de l'accueil
   --------------------------------------------------------------------------
   PROBLÈME RÉSOLU ICI
   L'animation du logo était conditionnée par un sélecteur CSS `:has()` :

       body:has(.nav a.is-current[href="index.html"]) .preloader__logo-img

   Sur un navigateur qui ne connaît pas `:has()` (Safari avant 15.4,
   Firefox avant 121, et plusieurs navigateurs intégrés d'applications),
   la règle est ignorée EN BLOC : ni rotation, ni zoom, ni agrandissement.
   Le logo reste à 96 px, immobile. C'est ce qui se produisait.

   SOLUTION
   On ne dépend plus du tout de `:has()`. Ce fichier :
     1. regarde si la page est l'accueil (le lien courant du menu pointe
        vers index.html) ;
     2. si oui, ajoute la classe `st-accueil` sur <html>.

   Le CSS vise alors `.st-accueil .preloader__logo-img`. Une simple classe :
   reconnue par tous les navigateurs depuis toujours.

   Aucun risque si le fichier ne charge pas : le logo s'affiche
   normalement, simplement sans animation.
   ========================================================================== */

(function () {
  'use strict';

  var racine = document.documentElement;

  /* Le lien courant de la barre de navigation. Sur index.html, c'est
     « Accueil » ; sur les autres pages, c'est Services, Tarifs, etc. */
  var lienCourant = document.querySelector('.nav a.is-current');
  if (!lienCourant) return;

  var href = lienCourant.getAttribute('href') || '';

  /* Accueil si le lien courant pointe vers index.html, ou vers la racine.
     On accepte « index.html », « ./index.html », « /index.html » et « / ». */
  var estAccueil = /(^|\/)index\.html$/.test(href) || href === '/' || href === './';

  if (estAccueil) racine.classList.add('st-accueil');
})();
