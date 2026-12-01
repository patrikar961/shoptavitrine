/* ==========================================================================
   ShopTavitrine — interactions communes à toutes les pages
   Préchargeur · en-tête · menu mobile · curseur · progression · compteurs ·
   révélation au défilement · cartes 3D · boutons magnétiques · sections
   repliables · contact (WhatsApp, Telegram, email)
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

  /* --------------------------------------------------------- PRÉCHARGEUR */
  (function preloader() {
    var el = document.getElementById('preloader');
    var bar = document.getElementById('preloaderBar');
    var pct = document.getElementById('preloaderPct');
    if (!el) return;
    var v = 0;
    var fini = false;

    document.body.classList.add('is-locked');

    function terminer() {
      if (fini) return;
      fini = true;
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100%';
      setTimeout(function () {
        el.classList.add('is-done');
        document.body.classList.remove('is-locked');
      }, 320);
    }

    var tic = setInterval(function () {
      v = Math.min(v + Math.random() * 14, 92);
      if (bar) bar.style.width = v + '%';
      if (pct) pct.textContent = Math.round(v) + '%';
    }, 130);

    function arreter() {
      clearInterval(tic);
      terminer();
    }

    window.addEventListener('load', function () { setTimeout(arreter, 300); });
    setTimeout(arreter, 2600);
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
     SECTIONS REPLIABLES
     --------------------------------------------------------------------------
     Chaque bouton [data-repli] replie le contenu marqué [data-zone-repli] de
     sa propre section. Rien d'autre n'est touché : ni le pied de page, ni les
     sections voisines. L'état est gardé en mémoire, donc une section repliée
     le reste quand on revient sur la page.
     Aucun serveur, aucun compte : tout se passe dans le navigateur.
     ========================================================================== */
  (function sectionsRepliables() {
    var boutons = document.querySelectorAll('[data-repli]');
    if (!boutons.length) return;

    boutons.forEach(function (btn, index) {
      var section = btn.closest('section');
      if (!section) return;

      var zone = section.querySelector('[data-zone-repli]');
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

    document.querySelectorAll('a,button,.card,.price,.order__btn,.apex__item,.reseau__item').forEach(function (el) {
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
     CONTACT — À REMPLIR PLUS TARD
     --------------------------------------------------------------------------
     Remplacez les trois valeurs ci-dessous, entre les guillemets :
       WHATSAPP : numéro au format international, SANS « + » ni espace
                  exemple : '33612345678'
       TELEGRAM : identifiant Telegram, SANS « @ »
                  exemple : 'shoptavitrine'
       EMAIL    : adresse de contact
                  exemple : 'contact@shoptavitrine.fr'
     Tant que les valeurs commencent par VOTRE_ ou WA_, les boutons s'affichent
     en grisé et expliquent quoi remplir. Rien ne casse.
     ========================================================================== */
  var CONTACT = {
    WHATSAPP: 'WA_VOTRE_NUMERO',
    TELEGRAM: 'VOTRE_TELEGRAM',
    EMAIL:    'VOTRE_EMAIL',
    MESSAGE:  "Bonjour, je souhaite commander une prestation (montage vidéo ou site vitrine). Voici mon besoin : "
  };

  (function commander() {
    function brancher(el, type) {
      if (!el) return;

      var valeur = '';
      if (type === 'wa') valeur = CONTACT.WHATSAPP || '';
      else if (type === 'tg') valeur = CONTACT.TELEGRAM || '';
      else valeur = CONTACT.EMAIL || '';

      /* Telegram accepte un identifiant avec ou sans @ : on le retire. */
      if (type === 'tg') valeur = String(valeur).replace(/^@/, '');

      var pret;
      if (type === 'wa') {
        pret = /^[0-9]{8,15}$/.test(valeur);
      } else if (type === 'tg') {
        pret = /^[A-Za-z0-9_]{4,32}$/.test(valeur) && valeur.indexOf('VOTRE_') === -1;
      } else {
        pret = valeur.indexOf('@') > -1 && valeur.indexOf('VOTRE_') === -1;
      }

      if (!pret) {
        el.classList.add('is-disabled');
        el.setAttribute('aria-disabled', 'true');
        el.addEventListener('click', function (e) {
          e.preventDefault();
          var txt;
          if (type === 'wa') {
            txt = "Le numéro WhatsApp n'est pas encore configuré.\n\nOuvrez site.js et remplacez WA_VOTRE_NUMERO par votre numéro au format international, sans + (exemple : 33612345678).";
          } else if (type === 'tg') {
            txt = "L'identifiant Telegram n'est pas encore configuré.\n\nOuvrez site.js et remplacez VOTRE_TELEGRAM par votre nom d'utilisateur Telegram, sans @ (exemple : shoptavitrine).";
          } else {
            txt = "L'adresse email n'est pas encore configurée.\n\nOuvrez site.js et remplacez VOTRE_EMAIL par votre adresse de contact.";
          }
          alert(txt);
        });
        return;
      }

      var msg = encodeURIComponent(CONTACT.MESSAGE);
      if (type === 'wa') {
        el.setAttribute('href', 'https://wa.me/' + valeur + '?text=' + msg);
        el.setAttribute('target', '_blank');
      } else if (type === 'tg') {
        el.setAttribute('href', 'https://t.me/' + valeur + '?text=' + msg);
        el.setAttribute('target', '_blank');
      } else {
        el.setAttribute('href', 'mailto:' + valeur +
          '?subject=' + encodeURIComponent('Commande ShopTavitrine') +
          '&body=' + msg);
        el.setAttribute('target', '_self');
      }
    }

    brancher(document.getElementById('orderWhatsapp'), 'wa');
    brancher(document.getElementById('orderTelegram'), 'tg');
    brancher(document.getElementById('orderEmail'), 'mail');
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
      f.style.display = '';
      v.style.display = 'none';
    });
  })();

})();
