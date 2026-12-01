# ShopTavitrine

Site vitrine une page, statique, publié avec GitHub Pages.
Thème sombre, animations au défilement, cartes 3D, curseur personnalisé, fond sonore.

**En ligne :** https://patrikar961.github.io/shoptavitrine/

---

## ⚠️ Les 2 choses à remplir

Le site est **prêt à publier tel quel**, mais deux emplacements sont volontairement
laissés vides. Tant qu'ils ne sont pas remplis, rien ne casse : les boutons
« Commander » s'affichent en grisé et expliquent quoi remplir au clic.

### 1. Le contact (WhatsApp + email)

Tout se règle dans **`script.js`**, dans le bloc `CONTACT` :

```js
var CONTACT = {
  WHATSAPP: 'WA_VOTRE_NUMERO',   // ← à remplacer
  EMAIL:    'VOTRE_EMAIL',       // ← à remplacer
  MESSAGE:  "Bonjour, je souhaite commander une prestation..."
};
```

| Valeur | À mettre | Exemple |
|---|---|---|
| `WHATSAPP` | votre numéro, format international, **sans `+` ni espace** | `33612345678` |
| `EMAIL` | votre adresse de contact | `contact@shoptavitrine.fr` |

Une fois remplacé, le bouton ouvre WhatsApp avec un message déjà écrit, ou le
logiciel de messagerie avec l'objet et le corps préremplis.

> **Modifier depuis GitHub :** ouvrir `script.js`, cliquer sur l'icône **crayon**,
> changer les valeurs, puis **Commit changes**. Le site se met à jour en une minute.

### 2. La vidéo démo

Déposez un fichier **`demo.mp4`** à la racine du dépôt (à côté de `index.html`).
Elle s'affiche automatiquement dans le bandeau du haut et le texte d'attente disparaît.

- Format conseillé : **9:16 vertical**, 1080 × 1920, moins de 30 s
- Si le fichier est absent, le site affiche un cadre d'attente — jamais d'erreur
- Pour changer la vidéo : uploader un nouveau `demo.mp4` et supprimer l'ancien

**Retirer le son de la vidéo démo** avant de la déposer : elle est lue en boucle
et en muet, mais un fichier sans piste audio est plus léger.

---

## Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | La page : structure et contenu texte |
| `style.css` | Toute la mise en forme et les animations |
| `script.js` | Les interactions + **le contact à remplir** |
| `son.js` | Le fond sonore — **contient le réglage du volume** |
| `demo.mp4` | La vidéo démo *(à déposer)* |
| `ambiance.mp3` | La musique de fond *(à déposer, libre de droits)* |

---

## Régler le volume du son

Dans **`son.js`** :

```js
var VOLUME = 0.15;   // 0 = muet · 0.15 = discret · 0.3 = fond sonore · 1 = maximum
```

Le son démarre au premier clic du visiteur (les navigateurs bloquent la lecture
automatique). Le bouton en bas à droite permet de le couper à tout moment.

L'audio est **facultatif** : si `ambiance.mp3` est absent, le site fonctionne
normalement, sans erreur.

---

## Changer les textes

Tout le contenu écrit est dans **`index.html`** :

- Le titre et le sous-titre (section `.hero`)
- Les trois cartes **Services** (`id="services"`)
- Les trois blocs **Tarifs** (`id="tarifs"`) — les prix sont dans les balises `<span>`
- Les quatre étapes **Méthode** (`id="methode"`)
- La section **Commander** (`id="commander"`)

---

## Activer GitHub Pages

**Settings → Pages**, puis :

- Source : **Deploy from a branch**
- Branche : **main**
- Dossier : **/ (root)**
- **Save**

Le site est en ligne une minute plus tard à l'adresse indiquée en haut du dépôt.

---

## Effets présents

Préchargeur animé · révélation des sections au défilement · parallaxe · halo
lumineux qui suit la souris · curseur personnalisé · boutons magnétiques ·
cartes inclinées en 3D · compteurs animés · bandeau défilant · barre de
progression · menu plein écran sur mobile · fond sonore.

Le site respecte le réglage système **« réduire les animations »** : tout
s'immobilise pour qui l'active, et le son ne se lance pas tout seul.

---

## Structure du site

```
index.html          structure et contenu
   └─ style.css     apparence
   └─ script.js    animations, interactions, contact
   └─ son.js       musique de fond
   └─ demo.mp4     vidéo démo (à déposer)
   └─ ambiance.mp3 musique de fond (à déposer)
```

HTML, CSS et JavaScript simple, sans framework ni dépendance externe —
sauf les polices *Syne* et *Inter*, chargées depuis Google Fonts.

---

## Licence

© 2026 ShopTavitrine. Tous droits réservés.
