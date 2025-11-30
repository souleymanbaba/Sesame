# 🚀 Guide de déploiement sur Vercel

## Méthode 1 : Via l'interface web Vercel (Recommandé)

### Étapes :

1. **Créer un compte Vercel** (si vous n'en avez pas)
   - Allez sur [vercel.com](https://vercel.com)
   - Connectez-vous avec GitHub, GitLab ou Bitbucket

2. **Préparer votre repository Git**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Sésame ouvre-toi"
   git branch -M main
   ```

3. **Pousser sur GitHub/GitLab**
   - Créez un nouveau repository sur GitHub
   - Poussez votre code :
   ```bash
   git remote add origin https://github.com/votre-username/votre-repo.git
   git push -u origin main
   ```

4. **Déployer sur Vercel**
   - Allez sur [vercel.com/new](https://vercel.com/new)
   - Cliquez sur "Import Git Repository"
   - Sélectionnez votre repository
   - Vercel détectera automatiquement que c'est un site statique
   - Cliquez sur "Deploy"
   - Attendez quelques secondes... C'est fait ! 🎉

## Méthode 2 : Via la CLI Vercel

### Installation de la CLI :

```bash
npm install -g vercel
```

### Déploiement :

1. **Dans le dossier du projet :**
   ```bash
   cd /home/souleyman/supnum/nuit_info/Sesame
   ```

2. **Se connecter à Vercel :**
   ```bash
   vercel login
   ```

3. **Déployer :**
   ```bash
   vercel
   ```
   
   Suivez les instructions :
   - Appuyez sur Entrée pour confirmer le nom du projet
   - Appuyez sur Entrée pour confirmer le dossier (actuel)
   - Vercel déploiera votre site

4. **Pour un déploiement en production :**
   ```bash
   vercel --prod
   ```

## Configuration automatique

Les fichiers suivants ont été créés pour faciliter le déploiement :

- `vercel.json` : Configuration Vercel pour site statique
- `package.json` : Métadonnées du projet
- `.vercelignore` : Fichiers à ignorer lors du déploiement

## Après le déploiement

- Vercel vous donnera une URL comme : `https://votre-projet.vercel.app`
- Vous pouvez ajouter un domaine personnalisé dans les paramètres
- Chaque push sur votre branche principale redéploiera automatiquement

## Notes importantes

- ✅ Votre application est 100% statique (HTML/CSS/JS)
- ✅ Pas besoin de build step
- ✅ Le localStorage fonctionnera (données stockées côté client)
- ✅ Compatible avec tous les navigateurs modernes

## Dépannage

Si vous rencontrez des problèmes :

1. Vérifiez que tous les fichiers sont bien commités
2. Assurez-vous que `index.html` est à la racine
3. Vérifiez les logs de déploiement sur Vercel

---

**Bon déploiement ! 🎉**


