# Migrations Prisma

Le schéma de la base évolue désormais avec `prisma migrate`. Chaque changement de `schema.prisma` produit un dossier daté dans `prisma/migrations/`, versionné avec le code, qui s'applique de la même façon sur toutes les bases.

La migration `0_init` décrit le schéma tel qu'il existait avant le passage aux migrations.

## Bases existantes : à faire une seule fois

Les tables de vos bases actuelles ont été créées avec `prisma db push`. Il ne faut pas rejouer `0_init` dessus (les tables existent déjà) : on la marque seulement comme appliquée.

Pour chaque base (développement, puis production), avec `DATABASE_URL` pointant vers elle :

1. Vérifier que la base correspond bien au schéma. La commande ne doit afficher aucun SQL :

   ```bash
   npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script
   ```

   Si du SQL s'affiche, la base a dérivé du schéma : corrigez cet écart avant de continuer.

2. Marquer `0_init` comme appliquée :

   ```bash
   npx prisma migrate resolve --applied 0_init
   ```

3. Contrôler l'état :

   ```bash
   npm run db:status
   ```

## Nouvelle base

```bash
npm run db:deploy
```

## Modifier le schéma

1. Modifier `prisma/schema.prisma`.
2. Créer et appliquer la migration sur la base de développement :

   ```bash
   npm run db:migrate -- --name description-du-changement
   ```

3. Commiter le nouveau dossier de `prisma/migrations/` avec le code.
4. Après le déploiement, appliquer les migrations en production :

   ```bash
   npm run db:deploy
   ```

`prisma db push` ne doit plus être utilisé sur ces bases : il modifie le schéma sans laisser de trace dans les migrations.
