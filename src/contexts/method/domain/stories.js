export function createData() {
    const workshopStories = [
        {
            label: "Lina · Contrôle qualité",
            title: "Pourquoi la mesure de Lina est-elle refusée ?",
            quote: "« Je viens de mesurer la pièce deux fois. Je trouve 20,1 mm et le logiciel refuse ma saisie. Est-ce que je dois régler la machine ? »",
            context:
                "Lina peut taper sa mesure ou la charger depuis un fichier. De 19,8 à 20,2 mm, la pièce est conforme, y compris aux deux limites.",
            question:
                "Quel essai permet de savoir si le problème vient de la façon dont le logiciel lit les nombres ?",
            answers: [
                [
                    "Mesurer une seconde pièce et entrer le résultat avec une virgule.",
                    "Vous changez de pièce. Si le résultat diffère, comment saurez-vous si c’est la pièce ou la virgule qui a fait la différence ?",
                ],
                [
                    "Essayer 20,1 puis 20.1 au clavier et dans le fichier, avec la même mesure.",
                    "Vous gardez la même valeur et changez seulement son écriture. Si seule la virgule pose problème, vérifiez la lecture des nombres avant de toucher à la machine.",
                ],
                [
                    "Saisir 19,8 et 20,2 pour contrôler les deux limites.",
                    "Ce test sera utile ensuite. Si les deux valeurs sont refusées, la virgule et les limites restent toutes deux en cause.",
                ],
            ],
            follow: "Après correction, essayez aussi « 20,1x ». Le logiciel doit signaler la faute au lieu de conserver seulement le début du nombre.",
            incident:
                "Lina vient de recevoir un fichier américain. À la ligne 8, elle lit « 20 in ». La machine travaille en millimètres et ne convertit pas les pouces. Que doit faire le logiciel ?",
            expect: [
                "Le nombre 20 paraît correct. Mais ici, il désigne des pouces. L’accepter reviendrait à contrôler une autre dimension.",
                "Oui. La ligne reste en attente jusqu’à ce que Lina dispose de la mesure en millimètres.",
                "Arrondir ne change pas l’unité. Vingt pouces et vingt millimètres désignent deux longueurs différentes.",
            ],
            message: [
                "Lina sait où se trouve la ligne et comment la corriger.",
                "Lina risque de changer une mesure juste. C’est l’unité qui pose problème.",
                "Quel fichier doit-elle reprendre ? Indiquez la ligne et l’unité attendue.",
            ],
            reasons: [
                "La pièce est conforme. Changer les limites ne change pas la lecture de la virgule.",
                "Les deux saisies suivent les mêmes règles et conservent les limites de fabrication.",
                "Un fichier peut arriver sans passer par le formulaire. Le serveur doit aussi contrôler son contenu.",
            ],
            bridge: "Lina reçoit aussi des mesures par fichier. Comment éviter qu’elle ait à corriger chaque ligne à la main ?",
        },
        {
            label: "Malik · Fabrication",
            title: "Quel plan Malik peut-il imprimer ?",
            quote: "« La découpe commence dans dix minutes. Le plan D vient d’arriver, mais notre registre indique encore C. Lequel est-ce que je donne à l’équipe ? »",
            context:
                "Chaque lettre désigne une version du dessin. Une fois la découpe lancée, il sera trop tard pour changer de plan.",
            question:
                "Malik doit imprimer le plan dans dix minutes. À quoi peut-il se fier pour choisir la bonne version ?",
            answers: [
                [
                    "La version en vigueur dans le registre et celle du fichier prêt à imprimer.",
                    "Si les deux indiquent C et que le fichier signé est disponible, Malik peut imprimer. En cas d’écart, suspendez l’impression.",
                ],
                [
                    "La signature du fichier que Malik a ouvert.",
                    "Un ancien plan peut rester signé après son remplacement. Il faut vérifier qu’il est encore en vigueur.",
                ],
                [
                    "La date du dernier fichier reçu.",
                    "D est arrivé ce matin, mais personne n’a encore autorisé sa mise en fabrication.",
                ],
            ],
            follow: "Pendant la prévisualisation, D est approuvé et remplace C. Demandez à Malik de confirmer le changement avant d’imprimer.",
            incident:
                "Malik ouvre l’aperçu du plan C. Juste avant l’impression, le bureau d’études approuve D et retire C. L’atelier demande de revoir tout plan modifié avant de lancer la découpe.",
            expect: [
                "Malik doit voir ce qui a changé avant de confirmer l’impression de D.",
                "C était valide à l’ouverture. Il vient d’être remplacé.",
                "D est maintenant autorisé, mais Malik a seulement vu C. Montrez-lui D avant d’imprimer.",
            ],
            message: [
                "Ce message laisse croire que C est toujours utilisable.",
                "Malik sait quelle version a changé et ce qu’il doit faire.",
                "Précisez ce qui a changé. Sinon Malik risque de recommencer avec C.",
            ],
            reasons: [
                "Un fichier récent peut encore être en attente de signature.",
                "Une ancienne version signée peut avoir été remplacée.",
                "La version autorisée doit aussi être disponible au moment d’imprimer.",
            ],
            bridge: "Un plan peut changer entre le moment où Malik le consulte et celui où il l’imprime.",
        },
        {
            label: "Inès · Installation",
            title: "Quand peut-on commencer les essais ?",
            quote: "« La machine arrive vendredi soir. Le planning prévoit les essais dimanche. Je dois confirmer la date au technicien. »",
            context:
                "Le montage demande deux journées de travail après la livraison. Le site ferme le week-end. Le technicien est disponible en semaine et peut commencer les essais à la fin du deuxième jour.",
            question: "Quel créneau proposez-vous à Inès pour commencer les essais au plus tôt ?",
            answers: [
                [
                    "Lundi matin.",
                    "Le site vient de rouvrir. Les deux jours du week-end n’ont pas permis de monter la machine.",
                ],
                [
                    "Mercredi matin.",
                    "Ce serait possible, mais un créneau est disponible dès mardi soir. Le technicien n’a pas besoin d’attendre le lendemain.",
                ],
                [
                    "Mardi en fin de journée.",
                    "L’équipe monte la machine lundi et mardi. Le technicien peut commencer dès la fin du montage.",
                ],
            ],
            follow: "Nouvelle information pour cette deuxième manche uniquement. Le site ferme aussi lundi. Le montage passe à mardi et mercredi. Inès doit faire confirmer le mercredi soir.",
            incident:
                "Inès rappelle. « Je viens d’apprendre que le site ferme aussi lundi. La livraison reste prévue vendredi soir. Le technicien est disponible toute la semaine. Quand peut-il venir ? »",
            expect: [
                "Les portes seront fermées lundi. L’équipe ne pourra même pas commencer le montage.",
                "Mardi devient le premier jour du montage. Il en faut deux.",
                "Le montage occupe mardi et mercredi. Inès peut proposer mercredi soir.",
            ],
            message: [
                "Le technicien est disponible. La fermeture du site explique le report.",
                "Inès doit rappeler le technicien. Donnez-lui le nouveau créneau.",
                "Inès comprend le décalage et peut confirmer mercredi soir.",
            ],
            reasons: [
                "Il faut d’abord finir le montage, puis trouver un moment où le technicien est disponible.",
                "Lundi n’est que le début du montage. Vérifiez le nombre de jours réellement travaillés.",
                "Un décalage fixe ignore les fermetures et les disponibilités de chacun.",
            ],
            bridge: "Inès vous demande maintenant de régler le calendrier pour les prochaines livraisons.",
        },
        {
            label: "Noé · Commandes",
            title: "Noé a-t-il commandé deux fois ?",
            quote: "« J’ai commandé deux pièces. L’écran s’est figé. Comme je n’avais pas de confirmation, j’ai réessayé. Maintenant j’ai deux numéros. Est-ce que je vais recevoir quatre pièces ? »",
            context:
                "Noé doit pouvoir réessayer après une coupure. Il doit aussi pouvoir passer deux vraies commandes identiques. Chaque envoi porte un numéro. Observez ce numéro dans les deux situations.",
            question: "Comment distinguer une relance d’un nouvel achat ?",
            answers: [
                [
                    "Regrouper deux commandes si elles contiennent les mêmes articles.",
                    "Noé peut acheter les mêmes articles pour deux équipes. Le contenu ne suffit pas pour décider à sa place.",
                ],
                [
                    "Donner un numéro à la demande et le conserver quand Noé réessaie.",
                    "La relance retrouve la commande déjà enregistrée. Si Noé passe une autre commande, elle reçoit son propre numéro, même si les articles sont identiques.",
                ],
                [
                    "Bloquer le bouton jusqu’à réception de la confirmation.",
                    "Cela limite les doubles clics. Si la confirmation se perd, Noé doit quand même pouvoir retrouver sa commande.",
                ],
            ],
            follow: "La quantité change alors que le numéro de demande reste identique. Montrez la commande existante à Noé et demandez-lui ce qu’il souhaite modifier.",
            incident:
                "Noé avait demandé deux pièces. Avant de réessayer, il remplace 2 par 3. La commande D-042 existe déjà et le nouvel envoi porte le même numéro de demande. Que doit voir Noé ?",
            expect: [
                "La première commande a peut-être déjà été préparée. Il faut l’accord de Noé avant de la modifier.",
                "Montrez à Noé les deux quantités. Il pourra décider s’il souhaite modifier D-042.",
                "Une seconde commande ajouterait trois pièces aux deux premières. Ce n’est peut-être pas ce qu’il souhaite.",
            ],
            message: [
                "Rien ne prouve que le changement a été accepté.",
                "Noé peut comparer les quantités avant de décider.",
                "Noé ignore toujours combien de pièces il recevra.",
            ],
            reasons: [
                "Noé peut vouloir deux commandes parfaitement identiques.",
                "Un écran bloqué ne protège pas contre une relance après une coupure.",
                "Le numéro reste le même quand Noé réessaie. Une nouvelle commande reçoit un autre numéro.",
            ],
            bridge: "Noé veut savoir ce qui se passera au prochain clic, même si la connexion coupe encore.",
        },
        {
            label: "Sarah et Hugo · Réception",
            title: "Pourquoi le lot est-il en retard ?",
            quote: "Hugo, le fournisseur, explique « Ma machine fait une pièce en 52 secondes. » Sarah lui répond « Alors pourquoi, au bout d’une heure, il me manque encore des pièces ? »",
            context:
                "Le contrat limite le cycle à 55 secondes. Sarah attend 60 pièces utilisables en une heure, préparation comprise. La préparation dure 8 minutes. Deux pièces doivent être refaites.",
            question:
                "Revenez aux valeurs de départ. Le fournisseur tient-il son engagement ? Et Sarah a-t-elle ses 60 pièces ?",
            answers: [
                [
                    "Le cycle de la machine dépasse les 55 secondes prévues.",
                    "Le cycle dure 52 secondes. Le retard du lot ne prouve pas que chaque cycle est trop long.",
                ],
                [
                    "Le cycle respecte la limite, mais le lot demande plus d’une heure.",
                    "Avec 62 cycles de 52 secondes et 8 minutes de préparation, le lot prend 61 min 44 s. Notez les deux résultats avec Hugo avant de chercher comment gagner du temps.",
                ],
                [
                    "Il faut retirer les huit minutes de préparation du calcul.",
                    "Ce calcul permet d’étudier la machine seule. Sarah, elle, attend aussi pendant la préparation.",
                ],
            ],
            follow: "Deux nouveaux lots sont exigés, chacun en une heure. Un lot rapide ne compense pas un second lot trop lent, même si la moyenne paraît bonne.",
            incident:
                "Sarah et Hugo conviennent de refaire deux lots. Chacun doit fournir 60 pièces utilisables en une heure, préparation comprise. Comptez six minutes de préparation par lot, 52 secondes par pièce et une pièce à refaire sur le premier lot, trois sur le second.",
            expect: [
                "La moyenne est bonne, mais elle cache les 36 secondes de trop du deuxième lot.",
                "Le premier lot passe en 58 min 52 s. Le second prend 60 min 36 s. Il faut deux réussites.",
                "Le premier lot est conforme. Sarah et Hugo ont demandé deux lots consécutifs.",
            ],
            message: [
                "Le chronomètre montre un retard. Il ne dit pas qui en est responsable.",
                "Le cycle est conforme, mais le second lot dépasse encore l’heure.",
                "Sarah et Hugo ont le même constat et savent quel essai refaire.",
            ],
            reasons: [
                "Le temps d’une pièce ne tient pas compte de la préparation et des reprises.",
                "Le retard est mesuré. Sa cause reste à établir avec le fournisseur.",
                "Le cycle et le lot répondent à deux questions différentes. Il faut garder les deux mesures.",
            ],
            bridge: "Sarah et Hugo vont refaire un essai ensemble. Que doivent-ils noter pour pouvoir comparer leurs résultats ?",
        },
        {
            label: "Amina · Assistance informatique",
            title: "Pourquoi le PC-17 apparaît-il encore ?",
            quote: "« On a retiré le PC-17 du parc hier, mais je peux encore le choisir pour déclarer une panne. Et j’ai besoin de relire ses anciennes interventions. »",
            context:
                "Le PC-31 est en panne et fait toujours partie du parc. Le PC-42 fonctionne. Le PC-17 a quitté le parc.",
            question:
                "Que doit voir Amina quand elle ouvre une nouvelle demande sur son téléphone ou son ordinateur ?",
            answers: [
                [
                    "Uniquement le PC-42, qui fonctionne.",
                    "Amina doit justement pouvoir signaler la panne du PC-31. Il appartient encore au parc.",
                ],
                [
                    "Les trois appareils, avec un avertissement pour le PC-17.",
                    "L’avertissement aide à comprendre la situation, mais la sélection reste possible. Essayez de créer une demande pour le PC-17.",
                ],
                [
                    "Le PC-31 et le PC-42. Le PC-17 reste visible dans les anciennes demandes.",
                    "Vous distinguez ce qu’Amina peut choisir aujourd’hui de ce qu’elle doit pouvoir relire demain. Vérifiez les deux écrans et ouvrez un ancien dossier.",
                ],
            ],
            follow: "Le PC-17 est retiré pendant qu’Amina écrit. Conservez son texte et invitez-la à choisir un autre appareil.",
            incident:
                "Amina écrit une demande depuis son téléphone. Entre-temps, son équipe retire le PC-42 du parc. Elle ne peut plus envoyer la demande pour cet appareil. « Je dois vraiment tout retaper ? »",
            expect: [
                "La demande viserait un appareil qui vient de quitter le parc.",
                "Gardez son texte et invitez-la à choisir un autre appareil.",
                "Le texte reste utile. Seul le choix de l’appareil doit être revu.",
            ],
            message: [
                "Amina sait que son texte est conservé et comment terminer sa demande.",
                "La création a été refusée. Annoncer sa réussite induirait Amina en erreur.",
                "Amina risque de perdre son travail en recommençant.",
            ],
            reasons: [
                "Une règle valable sur ordinateur doit aussi être vérifiée sur téléphone.",
                "Supprimer la fiche ferait perdre une partie de l’historique.",
                "Le PC doit disparaître des nouveaux choix et rester visible dans les anciennes demandes.",
            ],
            bridge: "Amina passe du téléphone à l’ordinateur. Comment lui proposer les mêmes appareils tout en gardant les anciennes fiches ?",
        },
    ];
    return {
        workshopStories,
    };
}
