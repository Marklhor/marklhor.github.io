# Home, architecture et sécurité

## Besoin et périmètre

Le site présente deux compétences professionnelles sur un hébergement statique. La page Home doit rester utilisable au clavier et au toucher, afficher un X de cubes animé avec discrétion et donner accès au parcours. Le pied de page doit apparaître à la demande sans ouvrir tout le bas de l’écran au simple passage du pointeur. Le moteur PhiMotion et sa scène restent sous la responsabilité de leur développement dédié.

## Décisions

- Conserver les contextes Vue existants et le noyau partagé. Les textes restent dans le domaine, les composants dans l’interface et la politique de construction dans la configuration du site. Le X est un composant décoratif autonome.
- Conserver un site statique. Le besoin actuel ne justifie aucun service d’identité, base de données ou API métier supplémentaire.
- Appliquer une politique de sécurité du contenu à la compilation de production. Le serveur de développement conserve le fonctionnement du rechargement à chaud. Le thème est initialisé par un script local avant affichage.
- Les styles en ligne restent autorisés dans la politique de styles pour les styles dynamiques de l’interface. Les scripts en ligne et l’évaluation de code sous forme de chaîne restent interdits par la politique de scripts.
- La prévisualisation Vite envoie des en-têtes HTTP complémentaires. Leur configuration sur le serveur de production dépend de l’hébergeur.

## Architecture retenue

Le navigateur charge les ressources statiques depuis l’hébergeur. Vue compose les pages à partir des contextes Home et À propos, ainsi que du noyau partagé. Les données éditoriales sont livrées avec le site. Les liens externes ouvrent des sites indépendants. La chaîne de construction et de publication constitue une autre frontière de confiance.

La séparation des responsabilités suit les principes de cohésion et de faible couplage étudiés dans les cours d’architecture. La décision de conserver une application statique modulaire évite d’ajouter des services qui auraient leurs propres accès, coûts et opérations. Les principes de gestion des risques et de vérification des exigences servent à examiner chaque mesure de sécurité.

La convention BEM identifie les blocs, leurs éléments et leurs modificateurs. Le pied de page utilise par exemple `home-footer`, `home-footer__toggle` et `home-footer--open`. Les styles propres au composant restent dans le composant Vue. Les sélecteurs existants de PhiMotion restent inchangés. La spécificité des règles d’identité de Home est limitée au périmètre nécessaire pour respecter les styles historiques.

Référence de convention [BEM](https://en.bem.info/methodology/).

| Risque | Mesure | Limite à surveiller |
|---|---|---|
| Exécution de script injecté | Échappement Vue des textes et politique de scripts limitée à la même origine | Ne jamais compiler de modèle fourni par un tiers ni héberger des scripts non fiables sur la même origine |
| Dépendance compromise | Verrou avec empreintes et installation reproductible | Une mise à jour malveillante peut entrer lors d’une modification du verrou |
| Intégration dans un cadre | En-tête HTTP de protection prévu pour la prévisualisation | L’hébergement public doit envoyer cet en-tête |
| Compte de publication compromis | Authentification multifacteur et droits limités à configurer sur le service de publication | Les réglages du compte et de l’hébergement restent à vérifier |
| Indisponibilité du site | Ressources statiques et reconstruction reproductible | La disponibilité dépend de l’hébergeur et de la configuration DNS |

## Confrontation du besoin à la réponse technique

| Besoin | Réponse | Vérification |
|---|---|---|
| X aligné sur le premier métier | Composant décoratif aligné sur la première ligne de l’identité | Contrôle visuel sur mobile et ordinateur, respect de la réduction des animations |
| Accès au parcours | Lien de navigation conservé et remonté sur grand écran | Contrôle du point cliquable aux formats étroits et larges, navigation vers À propos |
| Pied de page à la demande | Survol de sa commande, activation au toucher et au clavier, fermeture par Échap | Tests du composant et vérification de navigation |
| Préservation de PhiMotion | Aucune modification du moteur et de ses ressources protégées | Inventaire SHA-256 avant/après, géométrie de la scène et tests dédiés |
| Limitation des injections | Scripts limités à la même origine, objets et cadres interdits par la politique | Tests de politique, inspection du HTML compilé et essai de la version compilée |
| Réduction de la dépendance à l’installation locale | Verrou npm et installation reproductible | Installation propre, audit npm et suite de tests |

## Mise en production

Configurer l’hébergement HTTPS pour envoyer les en-têtes définis dans `securityHeaders` de `security-policy.js`. La politique intégrée au HTML protège les ressources chargées après sa déclaration. La directive `frame-ancestors` doit être envoyée par en-tête HTTP pour empêcher l’intégration dans un cadre. La politique de prévisualisation ne configure pas à elle seule l’hébergement public.

Activer HSTS sur l’hébergement HTTPS après validation du domaine et de ses sous-domaines. Protéger les comptes de publication avec une authentification multifacteur, limiter les droits des jetons et contrôler les changements de dépendances dans la revue de code. Ne pas placer de secrets dans les fichiers publics ou les variables intégrées au build.

Sur GitHub Pages, vérifier les possibilités réelles de personnalisation des en-têtes. Si la protection contre l’intégration en cadre est nécessaire et que l’hébergeur ne permet pas cet en-tête, prévoir un hébergement ou un intermédiaire qui le prend en charge.

## Limites

Cette conception réduit la surface d’attaque du site statique. Elle ne constitue pas un test d’intrusion de l’hébergement public. Les comptes, le DNS, le certificat, les en-têtes effectivement servis et la configuration de publication doivent être contrôlés sur l’environnement réel.

## Résultat de l’audit des dépendances

L’audit du verrou a signalé zéro vulnérabilité connue dans les dépendances de production et cinq alertes modérées sur la chaîne de développement de `@vue/test-utils`. Les paquets concernés comprennent `js-beautify`, `editorconfig`, `glob` et `minimatch`. La correction automatique sans changement forcé n’a pas supprimé toutes les alertes. Une mise à jour de la chaîne de test doit être évaluée avec la suite de tests avant adoption.

Le verrou a été produit dans un répertoire propre. Une installation avec `npm ci --ignore-scripts` a été réalisée dans la copie de vérification. Les avis évoluent et une nouvelle vérification doit accompagner les mises à jour.
