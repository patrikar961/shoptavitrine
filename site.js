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
     PRÉCHARGEUR
     --------------------------------------------------------------------------
     DEUX DUREES :
       - accueil : 2,4 s. L'animation du logo dure 2,2 s (voir
         corrections.css) : elle finit donc AVANT la fermeture.
       - autres  : 1,2 s. Court, propre, ca ne retarde rien.

     Repere de page : preloader.js pose la classe .st-accueil sur <html>
     quand on est sur l'accueil. On lit cette classe, plutot que de refaire
     le test ici — une seule source de verite.

     Si preloader.js ne charge pas, on retombe sur les durees des pages
     interieures : le prechargeur reste court partout, rien ne casse.
     ========================================================================== */
  (function preloader() {
    var el = document.getElementById('preloader');
    var bar = document.getElementById('preloaderBar');
    var pct = document.getElementById('preloaderPct');
    if (!el) return;

    var surAccueil = document.documentElement.classList.contains('st-accueil');

    var DUREE_MINI = surAccueil ? 2400 : 1200;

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
      }, 120);
    }

    function arreter() {
      var ecoule = Date.now() - debut;
      var reste = Math.max(0, DUREE_MINI - ecoule);
      clearInterval(tic);
      setTimeout(terminer, reste);
    }

    var PAS = surAccueil ? 110 : 55;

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
     CE QUI N'ALLAIT PAS
     Le script cherchait la zone a replier ainsi :

         var zone = section.querySelector('[data-zone-repli]');

     Il fallait donc que le bouton et sa zone soient DANS LA MEME <section>.
     Apres la suppression du bloc « Commander » sur la page Methode, ce n'est
     plus le cas : la zone FAQ et son bouton se sont retrouves dans deux
     sections differentes. Le script ne trouvait rien, sortait proprement
     (return), et le clic n'avait plus aucun effet — sans la moindre erreur
     dans la console. Un bouton mort, silencieusement.

     CORRECTION
     On cherche la zone dans cet ordre :
       1. par son id, que le bouton designe via aria-controls  (le plus sur)
       2. dans la meme section que le bouton                   (ancien cas)
       3. dans tout le document, s'il n'y a qu'une seule zone

     Le clic fonctionne donc quelle que soit l'organisation de la page, et
     rien ne casse si la structure change encore plus tard.

     L'id de la zone va de pair avec aria-controls sur le bouton : le lien
     entre les deux est declare dans le HTML, pas devine par le script.
     ========================================================================== */
  (function sectionsRepliables() {
    var boutons = document.querySelectorAll('[data-repli]');
    if (!boutons.length) return;

    var toutesZones = document.querySelectorAll('[data-zone-repli]');

    function trouverZone(btn) {
      /* 1. Par l'id designe par le bouton. */
      var id = btn.getAttribute('aria-controls');
      if (id) {
        var parId = document.getElementById(id);
        if (parId) return parId;
      }

      /* 2. Dans la meme section que le bouton. */
      var section = btn.closest('section');
      if (section) {
        var dedans = section.querySelector('[data-zone-repli]');
        if (dedans) return dedans;
      }

      /* 3. Une seule zone dans la page : c'est forcement elle. */
      if (toutesZones.length === 1) return toutesZones[0];

      /* 4. Sinon : la premiere zone APRES le bouton dans le document. */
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
     --------------------------------------------------------------------------
     WhatsApp et email sont renseignes. Les boutons ouvrent directement la
     conversation avec le message deja ecrit : il ne reste qu'a envoyer.
     Telegram n'est pas renseigne : son bouton reste masque.
     ========================================================================== */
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

    /* Les trois boutons de la page Methode. Le bloc a ete retire du HTML :
       ces appels ne trouvent plus rien et ne font rien. On les garde pour
       que le jour ou le bloc revient, tout fonctionne sans retoucher le JS. */
    brancher(document.getElementById('orderWhatsapp'), 'wa');
    brancher(document.getElementById('orderTelegram'), 'tg');
    brancher(document.getElementById('orderEmail'), 'mail');

    /* Les liens de la section Contact. */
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
