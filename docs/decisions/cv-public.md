# CV public du site PN

La route `#/cv` présente le CV en HTML sémantique. Le contenu éditorial public se trouve dans `src/contexts/cv/domain/cv.content.js`. Le menu, le pied de page et la page À propos donnent accès à cette route.

Le téléchargement sert `public/cv/Patrick-Nardi-CV.pdf`. Cette version publique exclut l’adresse e-mail du CV privé. Lors d’une mise à jour, vérifier le texte HTML, les annotations et les métadonnées du PDF, ainsi que le nombre de pages.

`CvMotionMark.vue` utilise une scène indépendante de la version de PhiMotion embarquée dans `vendor/phimotion-course`. Les images SVG de cette scène se trouvent dans `public/assets/img/cv`. La scène est décorative, propose une commande de pause et conserve les images statiques si le mouvement réduit est demandé ou si le moteur ne peut pas démarrer. Les sources du moteur restent intactes.
