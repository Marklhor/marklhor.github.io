export const questionBank = {
    "tie": {
        "title": "Quel problème traitez-vous en premier et pourquoi ?",
        "answers": [{
                "label": "L’étiquette, car le problème se produit plus souvent.",
                "ok": false,
                "why": "La fréquence favorise l’étiquette, mais les deux scores valent 20. Le client départage les risques par la gravité."
            },
            {
                "label": "L’étiquette, car sa correction rapide permettrait de réduire le nombre de reprises dès ce matin.",
                "ok": false,
                "why": "Une action rapide peut être utile. Ici, à égalité, le client demande de privilégier la gravité."
            },
            {
                "label": "La pièce défectueuse, car elle peut arriver chez le client et les conséquences sont plus graves.",
                "ok": true,
                "why": "5 × 2 × 2 et 2 × 5 × 2 donnent 20. La gravité de la pièce est de 5 contre 2 pour l’étiquette."
            }
        ]
    },
    "order": {
        "title": "Que faut-il comparer pour valider la règle dans les deux sens ?",
        "answers": [{
                "label": "Comparer les totaux acceptés et refusés et vérifier que le nombre de messages reçus est constant.",
                "ok": false,
                "why": "Un même total peut cacher un échange de pièces."
            },
            {
                "label": "Comparer les numéros reçus et la moyenne du lot avec les valeurs indiquées sur la machine.",
                "ok": false,
                "why": "La moyenne masque les différences individuelles. Contrôlez aussi les décisions."
            },
            {
                "label": "Comparer chaque décision aux mesures d’origine et vérifier que les contradictions restent visibles dans les deux sens.",
                "ok": true,
                "why": "Rapprochez chaque décision des messages d’origine. Un résultat stable peut être faux."
            }
        ]
    },
    "isolate": {
        "title": "Que demandez-vous avant de débloquer une pièce dont les mesures se contredisent ?",
        "answers": [{
                "label": "Utiliser la valeur reçue en dernier si elle est acceptable et conserver l’autre pour le bilan mensuel.",
                "ok": false,
                "why": "Le dernier message reçu peut avoir été envoyé en premier. Gardez la pièce à part."
            },
            {
                "label": "Vérifier la source, remesurer si nécessaire et conserver les preuves avant de décider.",
                "ok": true,
                "why": "Conservez les deux messages et vérifiez la mesure sur l’appareil. Remesurez en cas de doute avant de libérer la pièce."
            },
            {
                "label": "Retenir la valeur la plus proche du diamètre prévu, puis contrôler la moyenne du lot.",
                "ok": false,
                "why": "La valeur la plus proche de la cible n’est pas forcément celle de la pièce. La moyenne du lot ne résout pas la contradiction."
            }
        ]
    },
    "patch": {
        "title": "Quelle modification proposez-vous ?",
        "answers": [{
                "label": "Augmenter la précision du tableau de bord.",
                "ok": false,
                "why": "Changer le tableau de bord ne répare pas le fichier transmis au client."
            },
            {
                "label": "Enregistrer la mesure d’origine avec ses trois chiffres après la virgule, puis rouvrir le fichier et comparer les valeurs.",
                "ok": true,
                "why": "Enregistrez la mesure avant arrondi, puis rouvrez le fichier pour vérifier les trois décimales."
            },
            {
                "label": "Ajouter un zéro aux valeurs exportées.",
                "ok": false,
                "why": "20,20 peut provenir de 20,201 ou de 20,204. Un zéro ajouté ne restitue pas la valeur perdue."
            }
        ]
    },
    "review": {
        "title": "Si on utilise ce programme pour les deux bagues, quel problème voyez-vous ?",
        "answers": [{
                "label": "L’usage des entiers empêche de représenter les millièmes.",
                "ok": false,
                "why": "Un entier peut représenter les millièmes. Par exemple 20,201 mm se code 20 201."
            },
            {
                "label": "Le code ignore la référence. Rien ne permet de rattacher le verdict à une version des tolérances.",
                "ok": true,
                "why": "Le calcul ne sait pas quelle bague il contrôle. Il risque d’utiliser les limites du modèle A pour une bague B."
            },
            {
                "label": "Les deux comparaisons devraient être strictes.",
                "ok": false,
                "why": "Le contrat accepte les valeurs exactement sur les limites. Une comparaison stricte rejetterait ces pièces."
            }
        ]
    },
    "refactor": {
        "title": "Quelle modification voulez-vous tester ?",
        "answers": [{
                "label": "Remplacer les limites de A par celles de B.",
                "ok": false,
                "why": "Remplacer les limites empêche le poste de contrôler les anciennes pièces. Rejouez aussi A."
            },
            {
                "label": "Utiliser le même calcul avec les limites de chaque bague. Enregistrer la version de la règle et bloquer les modèles inconnus.",
                "ok": true,
                "why": "Conservez le même calcul avec les limites propres à chaque modèle. Vérifiez A, B et un modèle inconnu sur le banc."
            },
            {
                "label": "Conserver le calcul de A et adapter seulement le titre de l’écran.",
                "ok": false,
                "why": "Changer le titre laisse les limites de A en place. Testez une mesure acceptable pour B."
            }
        ]
    },
    "talk": {
        "title": "Comment ouvrez-vous la discussion ?",
        "answers": [{
                "label": "Demander une remise en se fondant uniquement sur le compte rendu des essais (PV).",
                "ok": false,
                "why": "Avant de négocier le prix, refaites le même essai avec le fournisseur et l’opérateur pour comprendre le problème."
            },
            {
                "label": "Refaire un essai ensemble et comparer la mesure aux exigences du contrat.",
                "ok": true,
                "why": "En vérifiant ensemble, chacun voit ce que la machine accepte et ce que le contrat exige."
            },
            {
                "label": "Envoyer les mesures par écrit et prévoir une réunion après la réponse du fournisseur.",
                "ok": true,
                "why": "Votre message garde une preuve du problème. Dans ce jeu, reporter la réunion coûte 200 € et fait perdre quatre points de confiance."
            }
        ]
    },
    "need": {
        "title": "Le fournisseur propose de changer uniquement l’affichage. Que demandez-vous pour vérifier le besoin du client ?",
        "answers": [{
                "label": "Une comparaison des affichages avant et après correction sur les dix pièces du premier essai.",
                "ok": false,
                "why": "Comparer deux affichages sur dix pièces proches du centre ne dit pas ce qui se passe juste au-delà de la limite. Vérifiez aussi le blocage et le fichier."
            },
            {
                "label": "Un essai sur 20,201 mm qui démontre le refus de la pièce et la restitution exacte de la mesure.",
                "ok": true,
                "why": "20,201 mm dépasse la limite de 0,001 mm. La machine doit refuser la pièce et garder la mesure exacte quand on rouvre sa fiche."
            },
            {
                "label": "Un relevé des trente mesures affichées, signé par le fournisseur.",
                "ok": false,
                "why": "Le relevé signé prouve ce que l’écran affiche. Il reste à tester ce que la machine laisse sortir et à vérifier la mesure enregistrée."
            }
        ]
    },
    "cause": {
        "title": "Pourquoi la machine laisse-t-elle passer une bague trop grande ou trop petite ?",
        "answers": [{
                "label": "La base arrondit après la décision.",
                "ok": false,
                "why": "L’archivage intervient après la décision. Il explique la perte d’information, pas le voyant vert."
            },
            {
                "label": "Le calcul arrondit avant la comparaison. Le contrôle accepte une pièce hors cote.",
                "ok": true,
                "why": "Le programme transforme 20,201 en 20,2 avant de comparer. Il accepte ainsi une pièce trop grande."
            },
            {
                "label": "Le serveur a répondu après le départ de la pièce.",
                "ok": false,
                "why": "Aucun retard du serveur n’est établi. Suivez la mesure dans le calcul avant de conclure."
            }
        ]
    },
    "effect": {
        "title": "Que peut-il arriver chez le client ?",
        "answers": [{
                "label": "Une pièce non conforme peut être montée puis nécessiter une reprise.",
                "ok": true,
                "why": "La pièce livrée risque de bloquer le montage et d’obliger le client à le refaire."
            },
            {
                "label": "Seule la présentation du journal change.",
                "ok": false,
                "why": "Le problème atteint aussi la pièce livrée. Une correction de présentation ne protège pas le client."
            },
            {
                "label": "La fréquence d’échantillonnage augmente.",
                "ok": false,
                "why": "La fréquence des contrôles décrit l’organisation de l’atelier. Cherchez ce que subit le client au montage."
            }
        ]
    },
    "prevent": {
        "title": "Quelle action préventive confiez-vous au fournisseur ?",
        "answers": [{
                "label": "Afficher les trois décimales et demander à l’opérateur de signaler les erreurs.",
                "ok": false,
                "why": "L’écran peut afficher la bonne mesure tandis que la machine continue de décider sur un arrondi."
            },
            {
                "label": "Faire vérifier chaque décision par un second opérateur sur le même écran.",
                "ok": false,
                "why": "Deux personnes lisant le même voyant peuvent partager la même erreur. Comparez au résultat attendu."
            },
            {
                "label": "Comparer la mesure avant arrondi et tester automatiquement les deux limites à chaque livraison.",
                "ok": true,
                "why": "Décider avant l’arrondi élimine la cause. Répéter les essais près des deux limites protège les prochaines versions."
            }
        ]
    },
    "control": {
        "title": "Quelle mesure réduit le risque avant la correction ?",
        "answers": [{
                "label": "Relire le voyant à deux.",
                "ok": false,
                "why": "Deux relectures du même voyant reproduisent la même erreur. Il faut une référence indépendante."
            },
            {
                "label": "Bloquer le lot et comparer les pièces à une référence indépendante.",
                "ok": true,
                "why": "L’isolement empêche la sortie. La comparaison indépendante détecte les écarts."
            },
            {
                "label": "Afficher plus de chiffres sans changer la décision.",
                "ok": false,
                "why": "L’écran seul ne modifie pas le voyant. Bloquez puis contrôlez le lot indépendamment."
            }
        ]
    },
    "proof": {
        "title": "À quelles conditions pourra-t-on libérer les pièces mises de côté ?",
        "answers": [{
                "label": "Une démonstration du fournisseur et un courriel de la direction.",
                "ok": false,
                "why": "Le courriel et la démonstration ne prouvent ni le tri du lot ni les essais en présence du client."
            },
            {
                "label": "Un tri indépendant du lot, les tests sur site sans écart et un PV signé par les deux parties.",
                "ok": true,
                "why": "Le tri protège les pièces déjà produites. Les essais sur site et les deux signatures confirment la reprise prévue par la clause E4."
            },
            {
                "label": "Le déploiement du correctif et une semaine sans réclamation.",
                "ok": false,
                "why": "Une semaine sans plainte ne garantit pas la conformité du stock. La clause E4 impose un tri, des essais sur site et les deux signatures."
            }
        ]
    },
    "stop": {
        "title": "Quelle est votre première action ?",
        "answers": [{
                "label": "Laisser sortir les pièces, le calcul est juste.",
                "ok": false,
                "why": "Les voyants sont justes, mais la trace est fausse. Isolez les lots exposés."
            },
            {
                "label": "Isoler le lot depuis la mise à jour, conserver les journaux et informer les deux parties.",
                "ok": true,
                "why": "La date du changement délimite les lots à examiner. Conservez les preuves."
            },
            {
                "label": "Reconstituer les valeurs à partir du voyant et rouvrir le dossier à la prochaine réunion.",
                "ok": false,
                "why": "Un voyant vert ne permet pas de retrouver le diamètre exact. Gardez les fiches et mettez les pièces de côté."
            }
        ]
    },
    "fix": {
        "title": "Comment reprendre la production ?",
        "answers": [{
                "label": "Conserver les trois décimales, mesurer à nouveau les pièces dont la valeur d’origine est perdue et refaire les essais avant de demander le feu vert du service qualité.",
                "ok": true,
                "why": "Depuis la mise à jour, les fiches perdent un chiffre. Rouvrez-les après la correction et comparez-les aux mesures de départ."
            },
            {
                "label": "Ajouter un zéro aux anciennes valeurs et relancer le poste.",
                "ok": false,
                "why": "20,20 ne permet pas de retrouver 20,201. Corrigez la perte et remesurez sans source fiable."
            },
            {
                "label": "Changer de capteur puis vérifier uniquement le voyant.",
                "ok": false,
                "why": "La mesure brute reste exacte. Repérez d’abord où la valeur change, puis comparez-la à celle de l’instrument après correction."
            }
        ]
    },
    "close": {
        "title": "Quelle décision prenez-vous ?",
        "answers": [{
                "label": "Clôturer, la conformité dépasse 99 %.",
                "ok": false,
                "why": "Le seuil est zéro écart. 99,8 % ne suffit pas. Isolez puis analysez."
            },
            {
                "label": "Arrondir le taux d’erreur au pourcentage entier pour le rapport.",
                "ok": false,
                "why": "Arrondir à zéro cache la récidive. Un seul écart impose de relancer le cycle."
            },
            {
                "label": "Mettre de côté les pièces concernées, chercher la cause et ajouter ce cas aux essais de chaque mise à jour.",
                "ok": true,
                "why": "Rouvrez le dossier. Il reste à démontrer l’efficacité de la correction à J+37."
            }
        ]
    },
    "owner": {
        "title": "Qui pilote la suite ?",
        "answers": [{
                "label": "La qualité avec les opérateurs et le fournisseur. Comparaison quotidienne, arrêt au premier écart et nouvelle revue à J+37.",
                "ok": true,
                "why": "Le service qualité coordonne les contrôles avec les utilisateurs et le fournisseur. Fixez le prochain bilan à J+37 et arrêtez dès le premier écart."
            },
            {
                "label": "Le fournisseur seul, à la prochaine version majeure.",
                "ok": false,
                "why": "Une version future ne donne aucune date au client. Qui contrôlera les fiches demain ?"
            },
            {
                "label": "La production, en surveillant seulement la cadence mensuelle.",
                "ok": false,
                "why": "Le nombre de pièces produites ne révèle pas les mesures perdues. Comparez chaque jour les fiches aux valeurs d’origine."
            }
        ]
    }
};
export const recommended = Object.fromEntries(Object.entries(questionBank).map(([key, q]) => [key, q.answers
    .findIndex(a => a.ok)
]));
