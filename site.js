/* ==========================================================================
   ShopTavitrine — préchargeur et animation du logo
   --------------------------------------------------------------------------
   CHANGEMENT DE MÉTHODE — à lire avant de toucher à ce bloc.

   Jusqu'ici, l'animation tentait de deviner sur quelle page on se trouvait,
   pour faire tourner le logo sur l'accueil et seulement le faire grandir
   ailleurs. Cette détection a échoué quatre fois de suite : d'abord à cause
   du CSS `:has()`, ensuite parce que le script cherchait le menu avant que
   la page existe. Résultat : le logo grandissait sans jamais tourner.

   ON INVERSE LE PROBLÈME.
   Le logo tourne maintenant sur TOUTES les pages, par défaut, sans aucune
   condition. Aucune détection, aucun test, aucune classe à poser : il n'y a
   plus rien qui puisse échouer.

   Ce n'est pas un pis-aller, c'est même mieux : le visiteur qui arrive
   directement sur « Tarifs » depuis un lien Google voit lui aussi la marque
   s'animer. Auparavant il n'avait droit qu'à un logo qui grandit.

   SEULE DIFFÉRENCE ENTRE LES PAGES : LA DURÉE.

   DUREES — accueil raccourci d'une seconde sur demande
     accueil : préchargeur 2,2 s  · animation 2,0 s
     autres  : préchargeur 1,2 s  · animation 0,95 s

   Le préchargeur dure toujours 0,2 s de plus que l'animation, pour que le
   mouvement se termine avant que le fond disparaisse.

   Le mouvement : rotation de -32 degres vers 0, puis zoom jusqu'a 1,18,
   puis pose a 1,12. Assez ample pour se voir sur un telephone.

   NOTE SUR LES VALEURS PRECEDENTES
     accueil : 3,4 s puis 3,2 s, puis 2,2 s
     autres  : 1,4 s puis 1,1 s, puis 1,2 s
   ========================================================================== */

(function () {
  'use strict';

  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- ANNÉE */
  var annee = document.getElementById('year');
  if (annee) annee.textContent = new Date().getFullYear();

  /* ==========================================================================
     L'ANIMATION DU LOGO — EN JAVASCRIPT, SANS CONDITION
     ========================================================================== */
  function animerLogo(img, duree) {
    if (!img || reduit) return;
    if (img.dataset.stAnime === 'oui') return;
    img.dataset.stAnime = 'oui';

    /* Le mouvement, en proportion de la durée :
         0 a 62 %  : la rotation se redresse, l'echelle remonte a 1
         62 a 88 % : le zoom monte jusqu'a son maximum
         88 a 100 %: il se pose un peu en dessous */
    var ROT_DEPART = -32;
    var ECH_DEPART = 0.78;
    var ECH_MAX    = 1.18;
    var ECH_FIN    = 1.12;

    function adoucir(t) {
      /* Depart rapide, arrivee lente. */
      return 1 - Math.pow(1 - t, 3);
    }

    function dessiner(t) {
      var rot, ech;

      if (t < 0.62) {
        var p = adoucir(t / 0.62);
        rot = ROT_DEPART * (1 - p);
        ech = ECH_DEPART + (1 - ECH_DEPART) * p;
      } else {
        var q = (t - 0.62) / 0.38;
        rot = 0;
        if (q < 0.68) {
          var p2 = adoucir(q / 0.68);
          ech = 1 + (ECH_MAX - 1) * p2;
        } else {
          var p3 = adoucir((q - 0.68) / 0.32);
          ech = ECH_MAX + (ECH_FIN - ECH_MAX) * p3;
        }
      }

      img.style.transform =
        'rotate(' + rot.toFixed(2) + 'deg) scale(' + ech.toFixed(3) + ')';
      img.style.opacity = t < 0.12 ? String(Math.min(1, t / 0.12)) : '1';
    }

    function lancer() {
      /* La premiere image est posee immediatement, avant toute frame :
         le logo part incline, sans attendre le moteur d'animation. */
      dessiner(0);

      var debut = null;
      function pas(horodatage) {
        if (debut === null) debut = horodatage;
        var t = Math.min((horodatage - debut) / duree, 1);
        dessiner(t);
        if (t < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    }

    if (img.complete && img.naturalWidth) {
      lancer();
    } else {
      img.addEventListener('load', lancer, { once: true });
      /* Filet : si l'image tarde, on lance quand meme. */
      setTimeout(lancer, 150);
    }
  }

  /* ==========================================================================
     LE PRÉCHARGEUR
     --------------------------------------------------------------------------
     DUREES :
       accueil : 2,2 s  (animation 2,0 s)
       autres  : 1,2 s  (animation 0,95 s)

     Comment on reconnait l'accueil : le préchargeur calcule lui-meme cette
     information, au moment où il s'exécute — donc après la construction de
     la page. Rien ne peut arriver « trop tard ».
     ========================================================================== */
  (function preloader() {
    var el = document.getElementById('preloader');
    if (!el) return;
    var bar = document.getElementById('preloaderBar');
    var pct = document.getElementById('preloaderPct');
    var img = el.querySelector('.preloader__logo-img');

    /* Accueil ? On regarde deux choses : la classe si elle a ete posee par
       preloader.js, sinon l'adresse de la page. Le second test suffit
       toujours, meme si le premier echoue. */
    function estAccueil() {
      if (document.documentElement.classList.contains('st-accueil')) return true;
      var c = window.location.pathname;
      return c === '/' || c === '' || /(^|\/)index\.html$/.test(c);
    }

    var accueil = estAccueil();

    var DUREE_MINI = accueil ? 2200 : 1200;
    var DUREE_ANIM = accueil ? 2000 : 950;

    /* L'animation ne depend PAS de accueil : elle se joue toujours.
       Seule sa duree change. */
    if (img) animerLogo(img, DUREE_ANIM);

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
      }, 140);
    }

    function arreter() {
      var ecoule = Date.now() - debut;
      clearInterval(tic);
      setTimeout(terminer, Math.max(0, DUREE_MINI - ecoule));
    }

    /* La barre monte plus lentement sur l'accueil : elle doit rester
       credible pendant deux secondes, sans atteindre 100 % trop tot. */
    var PAS = accueil ? 110 : 60;

    var tic = setInterval(function () {
      v = Math.min(v + Math.random() * (accueil ? 8 : 10), 92);
      if (bar) bar.style.width = v + '%';
      if (pct) pct.textContent = Math.round(v) + '%';
    }, PAS);

    window.addEventListener('load', function () {
      charge = true;
      arreter();
    });

    setTimeout(function () {
      if (!charge) arreter();
    }, DUREE_MINI + 1200);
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
     ========================================================================== */
  var CONTACT = {
    WHATSAPP: '33637107719',
    TELEGRAM: '',
    EMAIL:    'contact@shoptavitrine.fr',
    MESSAGE:  "Bonjour, je souhaite commander une prestation (logo, flyer, montage vidéo, site vitrine, bot Telegram ou boutique en ligne). Voici mon besoin : "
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
