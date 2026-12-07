# Marketplace de templates de slides Altazion

Ce dépôt est le catalogue public de templates de slides pour le digital signage Altazion. Le back-office le synchronise chaque nuit : chaque template apparaît dans **Signage > Contenus > Templates > Marketplace** et s'importe en un clic dans les templates du client.

Il ne contient que des templates de slides (`kind: slide`). Les thèmes de bornes et les kits de charte ont leurs propres dépôts.

## Organisation

```
marketplace.json          nom du catalogue et libellés des catégories
commerce/                 une catégorie = un dossier (sous-dossiers possibles)
  produit-vedette/        un template = un dossier qui contient manifest.json
    manifest.json         manifeste signage-1
    index.html            point d'entrée
    template.js, style.css
    slide.js, slide.css   socle commun, copié depuis _shared (ne pas modifier ici)
    README.md             le premier paragraphe sert de description dans le catalogue
    preview.png           vignette du catalogue (1280×720)
    demo/                 visuels des valeurs de démonstration
animation/ …
magasin/ …
_shared/                  socle commun et groupe d'options Habillage
_tools/                   validation, synchronisation du socle, vignettes
```

Les dossiers qui commencent par `.` ou `_` sont ignorés par la marketplace. Chaque dossier de template est zippé tel quel à l'import : il doit être autonome, sans dépendance hors de son dossier ni ressource externe (les écrans doivent fonctionner hors ligne).

## Templates

| Catégorie | Template | Code | Durée |
|---|---|---|---|
| Commerce | Produit vedette | `altazion-produit-vedette` | 10 s |
| Commerce | Offre prix barré | `altazion-prix-barre` | 8 s |
| Commerce | Grille de produits | `altazion-grille-produits` | 12 s |
| Commerce | Avis client | `altazion-avis-client` | 10 s |
| Animation | Événement et compte à rebours | `altazion-evenement` | 10 s |
| Animation | Message plein écran | `altazion-message` | 8 s |
| Animation | Appel au QR code | `altazion-qr-code` | 12 s |
| Animation | Vidéo avec bandeau | `altazion-video-bandeau` | 30 s |
| Magasin | Horaires du magasin | `altazion-horaires` | 8 s |
| Magasin | Services et avantages | `altazion-services` | 10 s |

Tous se rendent en paysage et en portrait.

## Contrat de rendu (v1)

Commerce sert `index.html` à une URL propre à la version du template, et insère dans le `head`, avant tout script :

```html
<script type="application/json" id="altazion-signage-slide">
  {"v":1,"slideId":"…","orientation":"landscape","durationSeconds":10,"values":{"titre":"…"}}
</script>
```

- `values` porte la valeur de chaque option du manifeste (saisie, sinon défaut). Une option facultative sans valeur est absente.
- Une option `dateTime` arrive en heure locale du magasin, au format `yyyy-MM-ddTHH:mm`.
- La page ne reçoit ni identifiant de device ni jeton, tourne dans un cadre isolé et sans interaction.
- La v1 ne transmet pas de données Commerce (prix, produits, horaires) : les templates les prennent dans des options saisies.

**Kit de charte.** Si le slide a un kit, Commerce insère avant le CSS du template les `@font-face` du kit et les variables `--charte-primary`, `--charte-accent`, `--charte-bg-light`, `--charte-bg-dark`, `--charte-font-title`, `--charte-font-text`, `--charte-logo-light` et `--charte-logo-dark`. Sans kit, rien n'est défini : `slide.css` prévoit des valeurs de repli. Les options du groupe Habillage dont la clé commence par `charte.` surchargent le kit.

## Écrire un template

1. Copier un dossier existant, changer `template.code` (unique, préfixe `altazion-`), le nom et les options.
2. Lire les valeurs avec `Slide.get`, `Slide.text`, `Slide.image`, `Slide.price` (voir `_shared/slide.js`). Toujours insérer le texte en `textContent`, jamais en HTML.
3. Mettre des valeurs de démonstration dans le bloc `#demo-values` de `index.html` : elles servent à l'aperçu local (`index.html?orientation=portrait`) et à la vignette.
4. Lancer `python3 _tools/sync_shared.py` (socle commun et groupe Habillage), `_tools/previews.sh <dossier>` (vignette) puis `python3 _tools/validate.py`.
5. Pour publier une nouvelle version, incrémenter `template.version` : les clients voient « mise à jour disponible », et leurs slides existants gardent leur version.

La CI refuse une pull request dont un manifeste ne passerait pas l'import (mêmes règles que Core-Business).

## Licences

`qrcode.js` (template QR code) : qrcode-generator, © Kazuhiko Arase, licence MIT.
