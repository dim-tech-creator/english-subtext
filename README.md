# Sous-entendu

Application Next.js pour lire l'anglais réel à travers des répliques de séries ou de films, et leurs sous-entendus. Pas de compte, pas de base de données.

## Lancer

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

Les leçons viennent de `public/lessons-pack.json`. Chaque matin, l'application affiche le jour suivant du pack, en boucle. Le sélecteur en haut de page permet de changer de jour.

## Déployer

Importer le dépôt sur [Vercel](https://vercel.com/new). Le build par défaut (`next build`) suffit.
