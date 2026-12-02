/* ==========================================================================
   ShopTavitrine — interactions communes à toutes les pages
   Préchargeur · en-tête · menu mobile · curseur · progression · compteurs ·
   révélation au défilement · cartes 3D · boutons magnétiques · sections
   repliables · contact (WhatsApp, email)
   --------------------------------------------------------------------------
   Ce fichier est chargé par CHAQUE page. Il ne cherche que les éléments
   présents : une page sans compteur ne provoque aucune erreur.
   ========================================================================== */

(function () {
  'use strict';

  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- ANNÉE */
  var annee = document.getElementById('year');
  if (annee) annee.textContent = new Date().getFullYear();

  /* ==========================================================================
     PRÉCHARGEUR + ANIMATION DU LOGO, EN JAVASCRIPT
     --------------------------------------------------------------------------
     POURQUOI ON ABANDONNE L'ANIMATION CSS SUR L'ACCUEIL

     L'animation etait declaree en CSS (@keyframes stLogoEntree), avec un
     selecteur .st-accueil pose par preloader.js. Le code etait correct,
     mais le resultat ne l'etait pas : le logo grandissait SANS TOURNER.

     Cause : sur un telephone, le navigateur demarre une animation CSS sur
     une image qui vient d'etre chargee avec un temps de retard. Le zoom
     arrivait a se jouer parce qu'il est visible a la fin, mais la phase de
     rotation — qui occupe le debut de l'animation — etait deja passee quand
     le rendu s'enclenchait. Le fait que l'element soit en plus touche par
     plusieurs feuilles de style (style.css, corrections.css) augmente ce
     retard : le navigateur recalcule la mise en page avant de lancer
     l'animation.

     SOLUTION : on anime a la main, image par image, avec
     requestAnimationFrame. La premiere image est posee des le premier appel
     — donc avant tout calcul de mise en page, et sans dependre du moteur
     d'animation CSS. Le mouvement est identique, mais il demarre toujours.

     LE MOUVEMENT
       ACCUEIL : rotation de -30 deg vers 0, puis zoom jusqu'a 1,18.
       AUTRES PAGES : zoom seul, plus discret et plus court.

     L'animation ne commence qu'une fois l'image chargee (evenement load),
     sinon on transformerait un element encore vide.

     Si JavaScript est desactive : le logo s'affiche normalement, immobile,
     et le prechargeur continue de fonctionner. Rien ne casse.
     ========================================================================== */

  function animerLogo(img, surAccueil, dureePreloader) {
    if (!img || reduit) return;

    /* Durees : l'animation tient toujours DANS le prechargeur, avec une
       petite marge pour que la derniere image soit visible. */
    var duree = surAccueil ? 2000 : 480;

    /* Rotations et echelles, selon la page. */
    var rotDepart = surAccueil ? -30 : 0;
    var echDepart = surAccueil ? 0.80 : 0.90;
    var echMax    = surAccueil ? 1.18 : 1.06;
    var echFin    = surAccueil ? 1.12 : 1.02;

    function courbe(t) {
      /* Sortie douce : demarre vite, se pose lentement. */
      return 1 - Math.pow(1 - t, 3);
    }

    function dessiner(t) {
      /* t va de 0 a 1 sur toute la duree. */
      var rot, ech;

      if (t < 0.62) {
        /* Phase 1 : la rotation se redresse, l'echelle remonte. */
        var p = courbe(t / 0.62);
        rot = rotDepart * (1 - p);
        ech = echDepart + (1 - echDepart) * p;
      } else {
        /* Phase 2 : le zoom prend le relais, puis se pose. */
        var q = (t - 0.62) / 0.38;
        if (q < 0.55) {
          var p2 = courbe(q / 0.55);
          rot = 0;
          ech = 1 + (echMax - 1) * p2;
        } else {
          var p3 = courbe((q - 0.55) / 0.45);
          rot = 0;
          ech = echMax + (echFin - echMax) * p3;
        }
      }

      img.style.transform = 'rotate(' + rot.toFixed(2) + 'deg) scale(' + ech.toFixed(3) + ')';
      img.style.opacity = t < 0.14 ? String(Math.min(1, t / 0.14)) : '1';
    }

    function lancer() {
      var debut = null;

      /* On pose tout de suite la premiere image : le logo part incline,
         avant meme la premiere frame. C'est ce qui garantit le mouvement. */
      dessiner(0);

      function pas(horodatage) {
        if (debut === null) debut = horodatage;
        var t = Math.min((horodatage - debut) / duree, 1);
        dessiner(t);
        if (t < 1) requestAnimationFrame(pas);
      }

      requestAnimationFrame(pas);
    }

    /* Si l'image est deja en cache, elle est chargee : on lance tout de suite. */
    if (img.complete && img.naturalWidth) {
      lancer();
    } else {
      img.addEventListener('load', lancer, { once: true });
      /* Filet : si l'evenement load n'arrive pas, on lance quand meme
         apres un court delai, plutot que de rester immobile. */
      setTimeout(function () {
        if (!img.dataset.stLance) lancer();
      }, 120);
    }
  }

  (function preloader() {
    var el = document.getElementById('preloader');
    var bar = document.getElementById('preloaderBar');
    var pct = document.getElementById('preloaderPct');
    var img = el ? el.querySelector('.preloader__logo-img') : null;
    if (!el) return;

    var surAccueil = document.documentElement.classList.contains('st-accueil');

    /* 2,4 s sur l'accueil, 0,6 s ailleurs. */
    var DUREE_MINI = surAccueil ? 2400 : 600;

    /* Le logo n'est plus anime par le CSS : on le fait ici. */
    if (img) {
      img.dataset.stLance = '';
      animerLogo(img, surAccueil, DUREE_MINI);
    }

    var v = 0;
    var fini = false;
    var charge = false;
    var debut = Date.now();

    document.body.classList.add('is-locked');

    function terminer() {
      if (fini) return;
      fini = true;
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100%';
      setTimeout(function () {
        el.classList.add('is-done');
        document.body.classList.remove('is-locked');
      }, 100);
    }

    function arreter() {
      var ecoule = Date.now() - debut;
      var reste = Math.max(0, DUREE_MINI - ecoule);
      clearInterval(tic);
      setTimeout(terminer, reste);
    }

    /* Le pas suit la duree : la barre doit atteindre ~92 % au bon moment. */
    var PAS = surAccueil ? 110 : 45;

    var tic = setInterval(function () {
      v = Math.min(v + Math.random() * 9, 92);
      if (bar) bar.style.width = v + '%';
      if (pct) pct.textContent = Math.round(v) + '%';
    }, PAS);

    window.addEventListener('load', function () {
      charge = true;
      arreter();
    });

    setTimeout(function () {
      if (!charge) arreter();
    }, DUREE_MINI + 1000);
  })();

  /* ----------------------------------------------------- EN-TÊTE/PROGRESS */
  (function entete() {
    var h = document.getElementById('header');
    var p = document.getElementById('progress');
    if (!h) return;
    function maj() {
      var y = window.scrollY || window.pageYOffset;
      h.classList.toggle('is-stuck', y > 40);
      if (p) {
        var total = document.documentElement.scrollHeight - window.innerHeight;
        p.style.width = (total > 0 ? (y / total) * 100 : 0) + '%';
      }
    }
    window.addEventListener('scroll', maj, { passive: true });
    maj();
  })();

  /* -------------------------------------------------------- MENU MOBILE */
  (function menuMobile() {
    var b = document.getElementById('burger');
    var m = document.getElementById('menu');
    if (!b || !m) return;
    function basculer() {
      var ouvert = m.classList.toggle('is-open');
      b.classList.toggle('is-open', ouvert);
      document.body.classList.toggle('is-locked', ouvert);
    }
    b.addEventListener('click', basculer);
    m.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        m.classList.remove('is-open');
        b.classList.remove('is-open');
        document.body.classList.remove('is-locked');
      });
    });
  })();

  /* --------------------------------------------------- LIENS D'ANCRAGE */
  (function ancres() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href').slice(1);
        if (!id) return;
        var cible = document.getElementById(id);
        if (!cible) return;
        e.preventDefault();
        cible.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
      });
    });
  })();

  /* ==========================================================================
     SECTIONS REPLIABLES  —  CORRIGE
     --------------------------------------------------------------------------
     Le script cherchait la zone a replier dans la MEME <section> que le
     bouton. Apres la suppression du bloc « Commander » sur la page Methode,
     le bouton et sa zone se sont retrouves dans deux sections differentes :
     le script ne trouvait rien et sortait sans erreur. Un bouton mort.

     On cherche desormais la zone dans cet ordre :
       1. par son id, que le bouton designe via aria-controls
       2. dans la meme section que le bouton
       3. dans tout le document, s'il n'y a qu'une seule zone
       4. la premiere zone APRES le bouton dans le document
     ========================================================================== */
  (function sectionsRepliables() {
    var boutons = document.querySelectorAll('[data-repli]');
    if (!boutons.length) return;

    var toutesZones = document.querySelectorAll('[data-zone-repli]');

    function trouverZone(btn) {
      var id = btn.getAttribute('aria-controls');
      if (id) {
        var parId = document.getElementById(id);
        if (parId) return parId;
      }

      var section = btn.closest('section');
      if (section) {
        var dedans = section.querySelector('[data-zone-repli]');
        if (dedans) return dedans;
      }

      if (toutesZones.length === 1) return toutesZones[0];

      var suivant = btn.nextElementSibling;
      while (suivant) {
        if (suivant.hasAttribute('data-zone-repli')) return suivant;
        var trouve = suivant.querySelector && suivant.querySelector('[data-zone-repli]');
        if (trouve) return trouve;
        suivant = suivant.nextElementSibling;
      }

      return null;
    }

    boutons.forEach(function (btn, index) {
      var zone = trouverZone(btn);
      if (!zone) return;

      var txt = btn.querySelector('.repli__txt');
      var libelleOuvert = txt ? txt.textContent : 'Masquer';
      var libelleFerme = 'Afficher la suite';

      var cle = 'st-repli-' + index;
      var ferme = false;
      try { ferme = window.localStorage.getItem(cle) === 'ferme'; } catch (e) {}

      function appliquer(estFerme) {
        zone.classList.toggle('is-ferme', estFerme);
        btn.classList.toggle('is-ferme', estFerme);
        if (txt) txt.textContent = estFerme ? libelleFerme : libelleOuvert;
        btn.setAttribute('aria-expanded', estFerme ? 'false' : 'true');
        try { window.localStorage.setItem(cle, estFerme ? 'ferme' : 'ouvert'); } catch (e) {}
      }

      btn.addEventListener('click', function () {
        appliquer(!zone.classList.contains('is-ferme'));
      });

      appliquer(ferme);
    });
  })();

  /* ------------------------------------------------------------- CURSEUR */
  (function curseur() {
    if (reduit || window.matchMedia('(hover:none)').matches) return;
    var c = document.getElementById('cursor');
    var d = document.getElementById('cursorDot');
    if (!c || !d) return;
    var x = 0, y = 0, cx = 0, cy = 0;

    window.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      d.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
    });

    (function boucle() {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      c.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(boucle);
    })();

    document.querySelectorAll('a,button,.card,.price,.order__btn,.apex__item,.reseau__item,.contact__item').forEach(function (el) {
      el.addEventListener('mouseenter', function () { c.classList.add('is-grow'); });
      el.addEventListener('mouseleave', function () { c.classList.remove('is-grow'); });
    });
  })();

  /* ------------------------------------------------------------ PARALLAXE */
  (function parallaxe() {
    if (reduit) return;
    var els = document.querySelectorAll('.parallax');
    if (!els.length) return;
    (function boucle() {
      var y = window.scrollY || window.pageYOffset;
      els.forEach(function (el) {
        var s = parseFloat(el.dataset.speed || '0.1');
        el.style.transform = 'translateY(' + (y * s) + 'px)';
      });
      requestAnimationFrame(boucle);
    })();
  })();

  /* --------------------------------------------------- HALO QUI SUIT LA SOURIS */
  (function halo() {
    if (reduit || window.matchMedia('(hover:none)').matches) return;
    var g = document.getElementById('heroGlow');
    if (!g) return;
    window.addEventListener('mousemove', function (e) {
      var dx = (e.clientX / window.innerWidth - 0.5) * 40;
      var dy = (e.clientY / window.innerHeight - 0.5) * 40;
      g.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    });
  })();

  /* ---------------------------------------------------------- RÉVÉLATION */
  (function revelation() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduit) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en, i) {
        if (en.isIntersecting) {
          var delai = (i % 4) * 90;
          setTimeout(function () { en.target.classList.add('is-visible'); }, delai);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ----------------------------------------------------------- COMPTEURS */
  (function compteurs() {
    var els = document.querySelectorAll('.counter');
    if (!els.length) return;

    function animer(el) {
      var cible = parseInt(el.dataset.target || '0', 10);
      if (reduit) { el.textContent = cible; return; }
      var debut = null, duree = 1500;
      function pas(t) {
        if (!debut) debut = t;
        var p = Math.min((t - debut) / duree, 1);
        var adouci = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(cible * adouci);
        if (p < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach(animer);
      return;
    }
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (en.isIntersecting) { animer(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ----------------------------------------------------------- CARTES 3D */
  (function cartes3D() {
    if (reduit || window.matchMedia('(hover:none)').matches) return;
    document.querySelectorAll('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (px * 7) + 'deg) rotateX(' + (-py * 7) + 'deg) translateY(-4px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  })();

  /* --------------------------------------------------- BOUTONS MAGNÉTIQUES */
  (function magnetiques() {
    if (reduit || window.matchMedia('(hover:none)').matches) return;
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'translate(' + (px * 12) + 'px,' + (py * 10) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  })();

  /* ==========================================================================
     CONTACT
     -------------------------------------------------------------------------- */
  var CONTACT = {
    WHATSAPP: '33637107719',
    TELEGRAM: '',
    EMAIL:    'contact@shoptavitrine.fr',
    MESSAGE:  "Bonjour, je souhaite commander une prestation (montage vidéo, site vitrine ou boutique en ligne). Voici mon besoin : "
  };

  (function commander() {
    var msg = encodeURIComponent(CONTACT.MESSAGE);
    var wa = String(CONTACT.WHATSAPP || '');
    var vm = String(CONTACT.EMAIL || '');

    var waPret = /^[0-9]{8,15}$/.test(wa);
    var mailPret = vm.indexOf('@') > -1 && vm.indexOf('VOTRE_') === -1;

    function brancher(el, type) {
      if (!el) return;

      if (type === 'tg') { el.style.display = 'none'; return; }

      var pret = type === 'wa' ? waPret : mailPret;
      if (!pret) {
        el.classList.add('is-disabled');
        el.setAttribute('aria-disabled', 'true');
        el.addEventListener('click', function (e) { e.preventDefault(); });
        return;
      }

      if (type === 'wa') {
        el.setAttribute('href', 'https://wa.me/' + wa + '?text=' + msg);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      } else {
        el.setAttribute('href', 'mailto:' + vm +
          '?subject=' + encodeURIComponent('Commande ShopTavitrine') +
          '&body=' + msg);
      }
    }

    brancher(document.getElementById('orderWhatsapp'), 'wa');
    brancher(document.getElementById('orderTelegram'), 'tg');
    brancher(document.getElementById('orderEmail'), 'mail');

    var cw = document.getElementById('contactWhatsapp');
    if (cw && waPret) {
      cw.setAttribute('href', 'https://wa.me/' + wa + '?text=' + msg);
      cw.setAttribute('target', '_blank');
      cw.setAttribute('rel', 'noopener');
    } else if (cw) {
      cw.classList.add('is-disabled');
      cw.addEventListener('click', function (e) { e.preventDefault(); });
    }
  })();

  /* ------------------------------------ VIDÉO DÉMO : basculer sur le texte */
  (function videoDemo() {
    var v = document.getElementById('demoVideo');
    var f = document.getElementById('mediaFallback');
    if (!v || !f) return;
    v.style.opacity = '0';
    v.style.transition = 'opacity .8s ease';
    v.addEventListener('loadeddata', function () {
      f.style.display = 'none';
      v.style.opacity = '1';
    });
    v.addEventListener('error', function () {
      f.style.display = 'flex';
      v.style.display = 'none';
    });
  })();

})();
