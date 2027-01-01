# Frontend STRATECH

Angular 22. Avec Node.js 24, lancer `npm ci` puis `npm start`. Le proxy local attend le backend sur 127.0.0.1:8080. Pour une démonstration sans backend, lancer `npm run mock` dans un autre terminal. Ne jamais exposer ce serveur de démonstration ni le serveur de développement sur Internet.

En production, placer Nginx derrière un proxy HTTPS qui remplace X-Forwarded-Proto et empêcher tout accès direct au port 80 du conteneur.

## Organisation

```
src/app/core       modèles, session, gardes, erreurs HTTP, sélection du devis
src/app/shared     brand (logo, racines), motion (GSAP, Lenis), ui (composants communs)
src/app/layout     cadre du site public et cadre de l'administration
src/app/features   une page ou un écran par dossier, chargé à la demande
src/styles         tailwind.css (couleurs, polices, classes communes) et styles.scss (thème Material)
mock               API simulée
```

## Choix à connaître

- **Tailwind et Sass restent dans deux fichiers.** Tailwind 4 se configure en CSS et ne passe pas par Sass.
- **Couleurs.** Elles sont définies dans `tailwind.css`. Le cuivre et l'acier sont ensuite remplacés par les valeurs des réglages.
- **Animations.** Tout passe par `Motion`, qui charge GSAP à la demande, respecte le réglage « animations réduites » et nettoie à la sortie de la page.
- **3D (Three.js).** `shared/three` contient le cadre commun. `features/home/roots-scene.ts` met le symbole en volume et `features/solutions/layers-scene.ts` empile les quatre familles de solutions. Three.js est chargé après la page. Sans accélération graphique, avec « animations réduites » ou l'économie de données, le site garde la version SVG.
- **React Bits** est une bibliothèque React. Deux de ses idées ont été réécrites en directives Angular : `appSplitHeading` (titre dévoilé ligne par ligne) et `appSpotlight` (halo sous le pointeur).
- **PWA.** Le service worker ne fonctionne qu'avec le build de production. L'administration n'est jamais mise en cache.
