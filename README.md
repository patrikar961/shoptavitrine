# ShopTavitrine

Site vitrine, statique, publié avec GitHub Pages sur **shoptavitrine.fr**.
5 ambiances × 6 couleurs d'accent = 30 combinaisons de thème.

---

## Structure — 4 pages

| Page | Contenu |
|---|---|
| `index.html` | Accueil : hero, bandeau défilant, aperçu des 4 prestations, compteurs, réseaux |
| `services.html` | Les 4 prestations en fiches détaillées |
| `tarifs.html` | Grille tarifaire, paliers par nombre de pages, options |
| `methode.html` | Déroulé en 6 étapes, contact, questions fréquentes repliables |

---

## ⚠️ Les 2 choses à remplir

### 1. Le contact — dans `site.js`

```js
var CONTACT = {
  WHATSAPP: 'WA_VOTRE_NUMERO',   /* international, sans + ni espace */
  TELEGRAM: 'VOTRE_TELEGRAM',    /* identifiant, sans @ */
  EMAIL:    'VOTRE_EMAIL',       /* adresse de contact */
  MESSAGE:  "Bonjour, je souhaite commander une prestation..."
};
```

| Valeur | Exemple |
|---|---|
| `WHATSAPP` | `33612345678` |
| `TELEGRAM` | `shoptavitrine` |
| `EMAIL` | `contact@shoptavitrine.fr` |

Tant que les valeurs commencent par `VOTRE_` ou `WA_`, les trois boutons
s'affichent en grisé et expliquent quoi remplir au clic. Rien ne casse.

### 2. La vidéo démo

Déposez un fichier **`demo.mp4`** à la racine du dépôt. Elle s'affiche
automatiquement dans le bandeau du haut. Format conseillé : 9:16, 1080 × 1920,
moins de 30 s. Si le fichier est absent, le site affiche un cadre d'attente.

---

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page d'accueil |
| `services.html` | Fiches des 4 prestations |
| `tarifs.html` | Grille et options |
| `methode.html` | Déroulé, contact, FAQ repliable |
| `style.css` | Mise en forme, thèmes, animations |
| `theme.js` | Sélecteur d'ambiance et de couleur |
| `site.js` | Interactions + **le contact à remplir** |
| `son.js` | Fond sonore — contient le réglage du volume |
| `demo.mp4` | Vidéo démo *(à déposer)* |
| `ambiance.mp3` | Musique de fond *(à déposer, libre de droits)* |

---

## Thèmes

5 ambiances : Sombre, Nuit, **Clair** (par défaut), Sable, Contraste.
6 couleurs : Orange (défaut), Bleu, Violet, Vert, Rose, Rouge.

- Ambiance et couleur par défaut : première ligne de chaque `.html`
- Ajouter une couleur : tableau `ACCENTS` dans `theme.js` + bloc `[data-accent="..."]` dans `style.css`

**Un sélecteur combiné doit tenir sur une seule ligne** —
`[data-theme="clair"][data-accent="bleu"]` et non les deux sur deux lignes.

---

## Prestations et tarifs

| Prestation | Prix d'appel |
|---|---|
| Montage vidéo | dès 29,90 € la vidéo |
| Pack contenu mensuel | dès 250 €/mois |
| Site vitrine | dès 300 € (puis 80 € par page) |
| Logo & identité | dès 120 € |
| Carte de visite | 40 € |
| Flyer | 60 € |
| Kit logo + carte + flyer | 190 € |

---

## Sections repliables

Un bouton `data-repli` replie la zone `data-zone-repli` de sa propre section.
L'état est gardé dans le navigateur du visiteur. Utilisé sur `methode.html`
(FAQ) et `services.html` (section finale).

---

## Mise en ligne

Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.

Le domaine `shoptavitrine.fr` pointe vers GitHub Pages :

- A sur `@` : `185.199.108.153`, `.109.153`, `.110.153`, `.111.153`
- CNAME sur `www` : `patrikar961.github.io`

Vérifier ces adresses IP dans la documentation GitHub avant de les modifier.

---

## Effets présents

Préchargeur · révélation au défilement · halo qui suit la souris · curseur
personnalisé · boutons magnétiques · cartes 3D · compteurs animés · bandeau
défilant · barre de progression · menu plein écran mobile · fond sonore ·
sélecteur de thème · sections repliables.

Le site respecte le réglage système « réduire les animations ».

---

## Licence

© 2026 ShopTavitrine. Tous droits réservés.
