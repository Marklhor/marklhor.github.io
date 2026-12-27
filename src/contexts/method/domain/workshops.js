import { measurement } from "./rules";
export function createData(replayBase) {
    const labs = [
        {
            label: "Contrôle de cote",
            caption: "20 ± 0,2",
            metrics: ["Cote cible", "20 mm", "Tolérance", "± 0,2 mm"],
            title: "Pourquoi 20,1 mm est-il refusé ?",
            quote: "J’ai mesuré 20,1 mm. La pièce est bonne, mais l’application refuse de l’enregistrer.",
            need: "Je veux accepter les mesures de 19,8 à 20,2 mm inclus, avec virgule ou point, au clavier comme à l’import. Une valeur incomplète doit être refusée.",
            hyp: [
                [
                    "La tolérance est mal réglée.",
                    "Je saisis 20.1 puis 20,1 sur le même poste. Seule la seconde écriture échoue. La valeur physique est identique.",
                ],
                [
                    "Les deux chemins de saisie interprètent mal la virgule.",
                    "Je rejoue la même mesure. Le formulaire échoue sur 20,1 et le serveur refuse aussi le fichier contenant 20,1. Les deux acceptent 20.1.",
                ],
                [
                    "Le fichier est endommagé.",
                    "Je saisis 20,1 sans importer de fichier. Le problème se reproduit.",
                ],
            ],
            cause: 1,
            solutions: [
                [
                    "Adapter le formulaire",
                    "Je remplace la virgule avant l’envoi. Intervention rapide, limitée aux saisies manuelles.",
                ],
                [
                    "Partager la règle de conversion",
                    "Je vérifie le nombre entier ou décimal complet, normalise le séparateur et contrôle les bornes sur les deux chemins. Les deux composants évoluent ensemble.",
                ],
                [
                    "Lire le début numérique",
                    "Je normalise la virgule puis lis le préfixe numérique. Cette solution tolère les unités ajoutées après la cote.",
                ],
            ],
            tests: [
                ["20,1 au clavier", "Accepter", "20,1", 0],
                ["20,1 importé", "Accepter", "20,1", 1],
                ["19.8 au clavier", "Accepter", "19.8", 0],
                ["20.2 importé", "Accepter", "20.2", 1],
                ["20.5 au clavier", "Refuser", "20.5", 0],
                ["19.5 importé", "Refuser", "19.5", 1],
                ["20,1x importé", "Refuser", "20,1x", 1],
                ["20.0.5 au clavier", "Refuser", "20.0.5", 0],
            ],
            run(mode, s, file) {
                const text = mode < 0 || (mode === 0 && file) ? s : s.replace(",", ".");
                const x = mode === 2 ? parseFloat(text) : /^\d+(?:\.\d+)?$/.test(text) ? Number(text) : NaN;
                return [
                    x >= measurement.targetMm - measurement.toleranceMm &&
                    x <= measurement.targetMm + measurement.toleranceMm
                        ? "Accepter"
                        : "Refuser",
                    !Number.isFinite(x)
                        ? "Format non reconnu."
                        : "Valeur lue sur " +
                          (file ? "le serveur" : "le formulaire") +
                          " → " +
                          String(x) +
                          " mm.",
                ];
            },
            reason: [
                "Élargir la tolérance ferait accepter la virgule.",
                "La validation complète protège les imports et la saisie sans changer la tolérance.",
                "Le serveur peut se fier à toutes les valeurs qui arrivent du navigateur.",
            ],
            why: 1,
            ux: [
                "Erreur 422",
                "Ligne 8 · « 20,1x » contient un caractère inattendu. Saisissez une mesure telle que 20,1.",
            ],
            loop: "Je fais remonter la ligne et la cause depuis le serveur pour que l’opérateur corrige le fichier sans chercher la valeur en erreur.",
            next: "J’essaierais ensuite une saisie vide et un fichier mélangeant plusieurs unités.",
        },
        {
            label: "Dossier de fabrication",
            caption: "IND. C",
            metrics: ["Indice actif", "C", "Brouillon", "D"],
            title: "Quel plan envoyer à l’atelier ?",
            quote: "Le dossier vient de sortir avec le plan D. Pourtant, le dernier indice validé est le C.",
            need: "Je dois imprimer uniquement le PDF de l’indice C, validé, courant et disponible. À défaut, je bloque le dossier sans reprendre une ancienne version.",
            hyp: [
                [
                    "Le générateur choisit le dernier fichier reçu.",
                    "J’inverse l’ordre de réception de C et D sans changer les signatures. Le plan imprimé change lui aussi.",
                ],
                [
                    "Le poste conserve une copie en cache.",
                    "Je génère le dossier sur un second poste. Le même brouillon ressort. La liste transmise par le serveur contient déjà D.",
                ],
                [
                    "La validation de C manque.",
                    "Je consulte le registre. C est signé et actif, D est en préparation. Le PDF de C est bien présent.",
                ],
            ],
            cause: 0,
            solutions: [
                [
                    "Prendre le dernier plan signé disponible",
                    "Je filtre les brouillons et conserve le premier fichier signé, du plus récent au plus ancien. Le dossier reste souvent imprimable.",
                ],
                [
                    "Utiliser l’indice inscrit sur l’ordre de fabrication",
                    "Je conserve la référence choisie à la création de l’ordre. Le plan reste reproductible, même hors connexion.",
                ],
                [
                    "Revérifier le référentiel à l’impression",
                    "Je vérifie l’indice courant, la signature et le PDF au dernier moment. La génération dépend de la disponibilité du référentiel.",
                ],
            ],
            tests: [
                ["D reçu après C", "Plan C", "DC", "C"],
                ["C seul", "Plan C", "C", "C"],
                ["B archivé seul", "Bloquer", "B", "B"],
                ["D seul, non signé", "Bloquer", "D", "D"],
                ["PDF de C absent", "Bloquer", "", "C"],
                ["C puis B réimporté", "Plan C", "BC", "C"],
                ["Ordre ancien B, C actif", "Plan C", "CB", "B"],
                ["PDF C retiré, B présent", "Bloquer", "B", "C"],
            ],
            run(mode, list, order) {
                const signed = (x) => x === "B" || x === "C";
                const plan =
                    mode < 0
                        ? list[0]
                        : mode === 0
                          ? [...list].find(signed)
                          : mode === 1
                            ? list.includes(order) && signed(order)
                                ? order
                                : null
                            : [...list].find((x) => x === "C" && signed(x));
                return [
                    plan ? "Plan " + plan : "Bloquer",
                    "PDF présents, du plus récent au plus ancien → " +
                        ([...list].join(", ") || "aucun") +
                        ". Indice de l’ordre → " +
                        order +
                        ". Indice courant → C.",
                ];
            },
            reason: [
                "Le fichier arrivé en dernier est toujours celui qui fait foi.",
                "Un ancien PDF signé peut remplacer un document manquant.",
                "L’indice actif et la disponibilité du PDF doivent être vérifiés ensemble à l’impression.",
            ],
            why: 2,
            ux: [
                "Impression impossible",
                "Plan C indisponible. Demandez le PDF validé au service méthodes avant de relancer.",
            ],
            loop: "Je transforme le motif de blocage retourné par le référentiel en indication utile pour la personne qui prépare le dossier.",
            next: "Je simulerais une perte de connexion au référentiel pendant la génération.",
        },
        {
            label: "Planning de réception",
            caption: "J + N",
            metrics: ["Montage", "Jours ouvrés", "Essai", "Fin du jour"],
            title: "Le créneau annoncé est-il tenable ?",
            quote: "La machine arrive vendredi. Il faut deux jours de montage. Le planning annonce dimanche et le technicien ne travaille pas ce jour-là.",
            need: "Je démarre le montage le lendemain de la livraison. On travaille du lundi au vendredi. Les essais ont lieu en fin de montage ou le premier jour ouvré où le technicien est disponible.",
            hyp: [
                [
                    "Le montage est toujours trop court.",
                    "Je compare une livraison lundi et une vendredi, toutes deux avec deux jours de montage. La date du mercredi est juste. Celle du dimanche est impossible.",
                ],
                [
                    "Le technicien est le seul facteur de retard.",
                    "J’enlève toutes les absences. Le créneau du dimanche reste proposé. Le calendrier du montage est aussi en cause.",
                ],
                [
                    "Le calcul additionne des jours calendaires.",
                    "Je suis le calcul à partir du vendredi. Samedi et dimanche consomment chacun un jour de montage. Le planning ne consulte ensuite aucune disponibilité.",
                ],
            ],
            cause: 2,
            solutions: [
                [
                    "Calculer le montage puis chercher le créneau",
                    "Je compte les jours ouvrés de montage puis teste chaque date de réception jusqu’à trouver un jour ouvré disponible. Il faut maintenir deux calendriers.",
                ],
                [
                    "Reporter les dates finales indisponibles",
                    "Je garde la durée en jours calendaires puis reporte le rendez-vous si le jour final est fermé ou si le technicien est absent.",
                ],
                [
                    "Ajouter deux jours au délai",
                    "Je garde une marge fixe de deux jours sur chaque affaire pour absorber le week-end. Le calcul reste simple.",
                ],
            ],
            tests: [
                ["Ven. + 2 j", "Mardi", 4, 2, []],
                ["Lun. + 1 j, mar. absent", "Mercredi", 0, 1, [1]],
                ["Jeu. + 1 j", "Vendredi", 3, 1, []],
                ["Mar. + 2 j", "Jeudi", 1, 2, []],
                ["Ven. + 1 j, lun. absent", "Mardi", 4, 1, [7]],
                ["Mer. + 2 j, ven. absent", "Lundi", 2, 2, [4]],
                ["Jeu. + 3 j", "Mardi", 3, 3, []],
                ["Jeu. + 1 j, ven. et lun. absents", "Mardi", 3, 1, [4, 7]],
            ],
            run(mode, start, n, absent) {
                const day = (i) =>
                    ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"][i % 7];
                let i = start,
                    worked = [];
                while (worked.length < n) {
                    i++;
                    if (mode !== 0 || i % 7 < 5) worked.push(day(i));
                }
                const missed = [];
                if (mode === 2) i += 2;
                if (mode === 0 || mode === 1)
                    while (i % 7 > 4 || absent.includes(i)) {
                        missed.push(day(i));
                        i++;
                    }
                return [
                    day(i),
                    "Jours comptés → " +
                        worked.join(", ") +
                        ". " +
                        (mode === 2
                            ? "Marge de deux jours. "
                            : missed.length
                              ? "Créneaux écartés → " + missed.join(", ") + ". "
                              : "") +
                        "Réception à J+" +
                        (i - start) +
                        ".",
                ];
            },
            reason: [
                "Le montage et la disponibilité pour les essais sont deux contraintes successives.",
                "Décaler un dimanche au lundi suffit dans tous les cas.",
                "Deux jours de marge conviennent à toutes les livraisons.",
            ],
            why: 0,
            ux: [
                "Réception décalée",
                "Montage terminé vendredi. Technicien absent vendredi et lundi. Premier créneau possible mardi.",
            ],
            loop: "Je demande au calculateur la raison de chaque report pour la rendre visible dans le planning. La date seule ne suffit pas pour l’expliquer en réunion.",
            next: "J’intégrerais le calendrier des jours fériés du site et les fermetures exceptionnelles.",
        },
        {
            label: "Demandes en double",
            caption: "API REST",
            metrics: ["Une intention", "1 dossier", "Deux besoins", "2 dossiers"],
            title: "Pourquoi deux dossiers pour un envoi ?",
            quote: "Après avoir cliqué, je n’ai pas reçu de confirmation. J’ai réessayé. Deux numéros de dossier sont apparus.",
            need: "Je dois reconnaître les nouvelles tentatives pour une même demande et laisser passer deux besoins volontaires de contenu identique. Chaque essai est indépendant.",
            hyp: [
                [
                    "Le bouton est trop sensible.",
                    "Je rejoue une requête directement sur le serveur sans utiliser le bouton. Deux dossiers sont encore créés.",
                ],
                [
                    "La même intention est traitée plusieurs fois.",
                    "Je coupe la réponse après la création du premier dossier. La relance en crée un second. L’API ne rattache pas ces deux envois à la même intention.",
                ],
                [
                    "Deux textes identiques désignent toujours le même besoin.",
                    "Une équipe commande deux équipements identiques pour deux postes. Les textes sont les mêmes, mais elle attend deux références.",
                ],
            ],
            cause: 1,
            solutions: [
                [
                    "Comparer le contenu des demandes",
                    "Je fusionne les contenus identiques reçus dans la même période. Aucun changement de formulaire, mais il faut définir ce qui constitue un doublon.",
                ],
                [
                    "Conserver une clé par intention",
                    "Le navigateur réutilise la clé lors des relances. Le serveur réserve cette clé une seule fois et renvoie la référence existante. Il faut stocker la correspondance.",
                ],
                [
                    "Désactiver le bouton pendant l’envoi",
                    "Je bloque immédiatement le deuxième clic. Cette modification de l’écran ne change pas le serveur.",
                ],
            ],
            tests: [
                ["Double clic", "1 dossier", "AA", "xx", "clic"],
                ["Réponse perdue", "1 dossier", "AA", "xx", "relance"],
                ["Deux besoins identiques", "2 dossiers", "AB", "xx", "volontaire"],
                ["Envoi simple", "1 dossier", "A", "x", "simple"],
                ["Rejeu direct API", "1 dossier", "AA", "xx", "API"],
                ["Trois tentatives", "1 dossier", "AAA", "xxx", "relance"],
                ["Deux textes différents", "2 dossiers", "AB", "xy", "volontaire"],
                ["Relance puis autre besoin", "2 dossiers", "AAB", "xxx", "mixte"],
            ],
            run(mode, keys, contents, event) {
                const n =
                    mode === 0
                        ? new Set(contents).size
                        : mode === 1
                          ? new Set(keys).size
                          : mode === 2 && event === "clic"
                            ? 1
                            : keys.length;
                return [
                    n + " dossier" + (n > 1 ? "s" : ""),
                    "Intentions → " +
                        [...keys].join(" · ") +
                        ". Contenus → " +
                        [...contents].join(" · ") +
                        ". Une lettre répétée représente la même intention ou le même texte.",
                ];
            },
            reason: [
                "Deux contenus identiques sont toujours des doublons.",
                "Un bouton désactivé empêche aussi les relances réseau.",
                "Une clé identifie le besoin, même si la confirmation se perd ou si le texte est identique à un autre.",
            ],
            why: 2,
            ux: [
                "Envoi terminé",
                "Votre demande a déjà été enregistrée sous la référence D-042. Aucun nouveau dossier créé.",
            ],
            loop: "Je conserve la protection côté serveur et je teste un retour explicite dans le formulaire. Désactiver le bouton peut améliorer le confort sans garantir l’unicité.",
            next: "Je vérifierais avec une vraie base de test deux requêtes simultanées et le retour de la même référence.",
        },
    ];
    const missions = [
        {
            badge: "Métrologie",
            title: "Le fichier change d’unité",
            field: "Une machine exporte 20 en pouces. Le fichier précédent était en millimètres. Les deux portent la même valeur numérique.",
            sample: "20 · unité « in » · ligne 8",
            goal: "Bloquer",
            brief: "Seuls les imports en millimètres sont autorisés. Les anciens fichiers d’essai portent tous la mention mm.",
            choices: [
                "Vérifier l’unité dans le formulaire seulement",
                "Contrôler l’unité dans le service d’import avant la cote",
                "Suspendre tous les imports en attendant une conversion",
            ],
            simulate(k, r) {
                if (r) {
                    const imported = labs[0].tests[r.i][3];
                    return k === 2 && imported ? "Refuser" : replayBase(r);
                }
                return k === 0 ? "Accepter" : "Bloquer";
            },
            trace: [
                "Le fichier passe directement au serveur. La valeur 20 paraît conforme, mais son unité ne l’est pas.",
                "Le serveur lit « in » et refuse la ligne avant de contrôler la valeur. Les imports en mm restent traités.",
                "Le fichier en pouces est bloqué, mais les bonnes mesures en mm ne passent plus.",
            ],
            messages: [
                "Ligne 8 · Unité in non prise en charge. Exportez la mesure en mm avant de réessayer.",
                "Ligne 8 · Mesure hors tolérance. Modifiez la valeur.",
                "Erreur de traitement.",
            ],
            answer: 0,
            retain: "Conserver un import en pouces et un import conforme en mm dans les tests du service.",
            next: "Tester avec l’atelier la prise en charge d’un fichier dont l’unité est absente.",
        },
        {
            badge: "Traçabilité",
            title: "Le plan change après l’aperçu",
            field: "Une minute après l’aperçu du plan C, le référentiel passe à D. Le PDF signé de D est disponible. L’atelier demande une nouvelle confirmation si l’indice change.",
            sample: "Aperçu C → indice courant D → impression",
            goal: "Reconfirmer",
            brief: "Ne jamais imprimer une autre version que celle vue par l’opérateur sans son accord. Les huit premiers cas gardent leur indice pendant l’impression.",
            choices: [
                "Imprimer le plan mémorisé à l’ouverture",
                "Imprimer systématiquement le dernier plan actif",
                "Comparer les versions au moment de publier le dossier et redemander l’accord en cas de changement",
            ],
            simulate(k, r) {
                if (r) return replayBase(r);
                return ["Imprimer C", "Imprimer D", "Reconfirmer"][k];
            },
            trace: [
                "L’aperçu conserve C alors que seul D est encore actif.",
                "D est actif, mais l’opérateur a confirmé C. Il n’a pas vu le document imprimé.",
                "Le service compare les versions au moment de valider, renvoie le nouvel indice et suspend l’impression.",
            ],
            messages: [
                "Plan C imprimé avec succès.",
                "Indice passé de C à D. Ouvrez le nouvel aperçu et confirmez D pour imprimer.",
                "Version modifiée. Veuillez recommencer.",
            ],
            answer: 1,
            retain: "Ajouter un test qui change l’indice entre l’aperçu et la validation. Conserver la version confirmée dans le dossier.",
            next: "Vérifier avec les méthodes le comportement attendu si le nouveau PDF est encore absent.",
        },
        {
            badge: "Pilotage",
            title: "Un jour de fermeture imprévu",
            field: "Le site ferme exceptionnellement lundi. Une livraison est prévue vendredi avec deux jours de montage. Le technicien est disponible toute la semaine.",
            sample: "Vendredi + 2 jours · lundi fermé",
            goal: "Mercredi",
            brief: "Aucun montage ni essai pendant la fermeture. Les huit plannings précédents n’ont pas de fermeture exceptionnelle.",
            choices: [
                "Compter les jours ouverts du site pour le montage et les essais",
                "Vérifier la fermeture uniquement le jour de la réception",
                "Ajouter un jour à tous les plannings",
            ],
            simulate(k, r) {
                const days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
                if (r) return k === 2 ? days[(days.indexOf(replayBase(r)) + 1) % 7] : replayBase(r);
                let day = 4,
                    left = 2;
                while (left) {
                    day++;
                    if (day % 7 < 5 && (k !== 0 || day !== 7)) left--;
                }
                if (k === 2) day++;
                return days[day % 7];
            },
            trace: [
                "Lundi est fermé. Le montage se déroule mardi et mercredi. Le technicien est disponible mercredi.",
                "Le calcul consomme lundi malgré la fermeture et propose mardi, un jour trop tôt.",
                "La marge donne ici la bonne date par hasard. Les autres dossiers changent également.",
            ],
            messages: [
                "Le technicien est absent lundi.",
                "La réception est repoussée pour une raison technique.",
                "Site fermé lundi. Montage mardi et mercredi. Réception mercredi en fin de journée.",
            ],
            answer: 2,
            retain: "Partager le calendrier du site entre le calcul du montage et celui des essais. Tester une semaine avec et sans fermeture.",
            next: "Faire valider la conduite à tenir en cas de fermeture annoncée après confirmation.",
        },
        {
            badge: "Fiabilité API",
            title: "Une relance au contenu modifié",
            field: "Après une réponse perdue, une personne modifie la quantité de 2 à 3. Le formulaire renvoie la clé A déjà utilisée pour créer D-042 avec une quantité de 2.",
            sample: "Même clé A · quantité 2 → 3",
            goal: "Signaler le conflit",
            brief: "Un renvoi à contenu identique doit retrouver le dossier initial. Une demande différente sous la même clé doit être signalée, sans modifier le dossier.",
            choices: [
                "Renvoyer le dossier initial pour toute clé connue",
                "Comparer le contenu enregistré avec le nouvel envoi sous la même clé",
                "Écraser la quantité précédente si la clé est connue",
            ],
            simulate(k, r) {
                if (r) return replayBase(r);
                return ["Renvoyer D-042", "Signaler le conflit", "Modifier D-042"][k];
            },
            trace: [
                "Le nombre de dossiers est bon, mais l’interface peut laisser croire que la quantité 3 est enregistrée.",
                "Le serveur compare les deux demandes sous la clé A. Il conserve D-042 et signale que la quantité a changé.",
                "Le dossier existant est modifié sans demande explicite de mise à jour.",
            ],
            messages: [
                "Quantité modifiée dans D-042.",
                "D-042 contient 2 unités. Le nouvel envoi en demande 3. Vérifiez le dossier avant de confirmer une modification.",
                "Envoi terminé.",
            ],
            answer: 1,
            retain: "Conserver les tests de relance identique et de conflit sous une même clé. Vérifier la référence et le contenu retournés.",
            next: "Tester en environnement dédié les relances concurrentes, avec une vraie contrainte d’unicité.",
        },
    ];
    const guides = [
        {
            best: 1,
            patch: 1,
            start: "Le système refuse « 20,1 » au clavier et à l’import. Il accepte pourtant « 20.1 ».",
            initial:
                "La règle reconnaît uniquement le point comme séparateur décimal. Les deux écritures correspondent à la même dimension. La tolérance de 20 ± 0,2 mm donne un intervalle de 19,8 à 20,2 mm, limites comprises.",
            method: "Je saisis deux fois la même valeur en ne changeant que le séparateur. Je répète l’essai sur un fichier pour isoler la partie commune. Modifier les bornes ne corrigerait pas une erreur de lecture.",
            decisions: [
                "Le clavier fonctionne, mais le fichier ne passe pas par ce formulaire. La virgule reste refusée à l’import.",
                "Je valide toute la chaîne de caractères, puis je convertis la virgule en point. Je compare ensuite le nombre aux deux limites incluses. Le formulaire guide la saisie et le serveur répète le contrôle pour tous les envois.",
                "Lire seulement le début de la chaîne transforme deux valeurs mal formées en nombres apparemment valides. Deux erreurs sont corrigées, deux autres apparaissent. Un total inchangé peut masquer une régression.",
            ],
            cases: [
                "20,1 est compris entre 19,8 et 20,2. La virgule est un séparateur autorisé. Le formulaire doit accepter la mesure.",
                "Le même nombre arrive directement dans un fichier. Le serveur doit appliquer la même règle sans dépendre de l’écran.",
                "19,8 est exactement la limite basse. Une comparaison strictement supérieure refuserait à tort cette pièce.",
                "20,2 est exactement la limite haute. Elle reste conforme, même en import.",
                "20,5 dépasse la limite haute de 0,3 mm. Le formulaire doit le signaler.",
                "19,5 est inférieur de 0,3 mm au minimum. Le serveur doit bloquer cette ligne.",
                "Après conversion, « 20.1x » contient encore un x. Lire uniquement 20,1 ferait accepter une donnée invalide.",
                "Deux points ne forment pas un nombre décimal valide. Garder uniquement 20.0 masquerait l’erreur.",
            ],
            challenge:
                "Le nombre 20 est dans la plage autorisée, mais l’unité « in » indique des pouces. Ici, le besoin n’autorise que les millimètres. Je contrôle donc l’unité à l’entrée du service avant de vérifier la valeur. Je ne transforme pas silencieusement les données.",
            whyMessage:
                "La ligne et l’unité sont identifiées. L’opérateur sait quoi réexporter, sans être incité à modifier une valeur physique correcte.",
        },
        {
            best: 2,
            patch: 2,
            start: "Le générateur choisit le dernier fichier reçu, même si ce plan est un brouillon ou une archive.",
            initial:
                "Le registre désigne C comme indice courant. B est signé mais dépassé, D est en préparation. La date de réception du fichier ne prouve ni son statut ni son applicabilité.",
            method: "Je garde les mêmes documents et je change uniquement leur ordre d’arrivée. Si le plan imprimé change, le générateur utilise un mauvais critère. Je distingue alors trois vérifications : indice actif, signature et présence du PDF.",
            decisions: [
                "Une ancienne version signée reste une ancienne version. B peut être sélectionné quand C manque ou lorsque B a été réimporté après lui.",
                "L’indice mémorisé sur un ordre peut avoir vieilli. Dans le septième essai, le dossier aurait contenu C avant la modification et contient maintenant B.",
                "Au dernier moment, je consulte le registre, vérifie la signature et retrouve le PDF correspondant. Si une preuve manque, je bloque l’impression et j’explique pourquoi à l’atelier.",
            ],
            cases: [
                "D est arrivé après C mais n’est pas signé. C est toujours le plan actif et disponible.",
                "C remplit les trois conditions. Imprimer est le comportement de référence à préserver.",
                "B est signé, mais le registre désigne C. Sans le PDF de C, aucune impression n’est autorisée.",
                "D est en préparation. Sa présence seule ne constitue pas un accord de fabrication.",
                "Le registre indique C mais le PDF est absent. Je bloque et demande le document.",
                "B a été réimporté en dernier. Cela ne modifie pas l’indice courant C.",
                "L’ordre cite B. Selon la règle de cette mission, le registre à jour prévaut et le PDF de C est disponible.",
                "Le retrait du fichier C ne réactive pas B. La génération doit s’arrêter.",
            ],
            challenge:
                "Le nouvel essai ajoute une exigence de confirmation. L’opérateur a vu C et le registre est passé à D entre l’aperçu et l’impression. C est dépassé et D n’a pas été confirmé. Je suspends l’impression, recharge le nouvel aperçu et demande l’accord.",
            whyMessage:
                "L’utilisateur connaît l’ancien indice, le nouvel indice et la prochaine action. Aucun plan n’est imprimé à son insu.",
        },
        {
            best: 0,
            patch: 0,
            start: "Le calendrier de départ additionne des jours consécutifs, y compris les week-ends. Il ignore aussi les absences.",
            initial:
                "Le jour de livraison ne compte pas. Je compte d’abord les jours de montage du lundi au vendredi. À la fin du dernier jour, je vérifie la disponibilité du technicien. Si nécessaire, je cherche le jour ouvré suivant.",
            method: "Je compare deux montages de même durée, l’un commençant en semaine, l’autre traversant le week-end. Je retire ensuite les absences pour distinguer l’erreur de calendrier de celle liée aux ressources.",
            decisions: [
                "Je parcours les jours ouverts jusqu’à la fin du montage. Je cherche ensuite un créneau compatible avec la présence du technicien. Les deux contraintes sont testées séparément.",
                "Reporter uniquement la date finale ne répare pas les jours de montage consommés pendant le week-end. Une livraison vendredi avec deux jours de montage serait annoncée lundi au lieu de mardi.",
                "Une marge fixe peut tomber juste par hasard. Elle décale aussi des créneaux déjà corrects, notamment les livraisons du mardi et du jeudi.",
            ],
            cases: [
                "Vendredi est la livraison. Lundi est le premier jour de montage, mardi le deuxième. Essai mardi.",
                "Livraison lundi, montage mardi. Le technicien est absent mardi. Essai mercredi.",
                "Livraison jeudi, montage vendredi. Le technicien est disponible en fin de journée. Essai vendredi.",
                "Livraison mardi. Mercredi et jeudi sont ouvrés. Essai jeudi.",
                "Livraison vendredi. Le montage se termine lundi, mais le technicien est absent. Essai mardi.",
                "Livraison mercredi. Montage jeudi et vendredi. Le technicien est absent vendredi et le week-end est fermé. Essai lundi.",
                "Livraison jeudi. Les trois jours sont vendredi, lundi et mardi. Reporter seulement la date finale au lundi ferait manquer un jour de montage.",
                "Montage vendredi. Le technicien est absent vendredi et lundi. Samedi et dimanche sont fermés. Le premier créneau libre est mardi.",
            ],
            challenge:
                "La fermeture exceptionnelle du lundi concerne autant le montage que les essais. Après livraison vendredi, les deux jours utilisables deviennent mardi et mercredi. Une marge générale de 24 heures donnerait aussi mercredi ici, mais décalerait tous les autres dossiers.",
            whyMessage:
                "Le report est attribué à la fermeture du site. Le planning explique quels jours sont consacrés au montage et quand la réception pourra avoir lieu.",
        },
        {
            best: 1,
            patch: 1,
            start: "Le serveur crée un dossier à chaque envoi. Une relance après une réponse perdue crée donc un doublon.",
            initial:
                "Je distingue la demande métier de son transport. Dans les essais, A et B désignent deux intentions distinctes. Les lettres x et y représentent le contenu. Deux intentions peuvent partager le même texte.",
            method: "Je reproduis volontairement une perte de réponse après la création du dossier. Je rejoue ensuite la requête sans passer par le bouton. Si un deuxième dossier apparaît, une correction de l’interface seule sera insuffisante.",
            decisions: [
                "Fusionner les textes identiques supprime aussi des demandes volontaires. Le nombre de dossiers paraît meilleur, mais une commande légitime peut disparaître.",
                "Je donne une clé à chaque nouvelle intention. Le navigateur conserve la clé en cas de relance. Le serveur garantit son unicité et retrouve la référence déjà créée. La simulation illustre la règle, elle ne teste pas une base réelle.",
                "Désactiver le bouton améliore le confort et évite le double clic. Cela ne protège ni les relances réseau ni les envois directs au serveur.",
            ],
            cases: [
                "Deux clics pour A. La seconde émission doit retrouver le dossier du premier clic.",
                "Le serveur a enregistré A avant de perdre la réponse. Une relance de A doit renvoyer la même référence.",
                "A et B ont le même contenu x, mais correspondent à deux besoins distincts. Il faut deux dossiers.",
                "Un envoi normal doit créer exactement un dossier.",
                "Le même appel arrive deux fois directement sur le serveur. Seule la protection côté serveur est disponible.",
                "Trois tentatives pour A. Le nombre d’essais réseau ne change pas le nombre de demandes.",
                "A et B portent deux contenus distincts. Le traitement doit créer deux dossiers.",
                "A, A puis B représentent deux intentions. La première relance ne doit rien créer et B doit rester une vraie demande.",
            ],
            challenge:
                "La clé A existe déjà avec deux unités. Une relance en indique trois. Le nombre de dossiers ne suffit plus pour juger la réponse. Je compare les contenus, conserve le dossier existant et demande une décision explicite pour toute modification.",
            whyMessage:
                "Le message précise la référence, les deux quantités et l’action requise. L’utilisateur ne peut pas confondre une relance avec une modification enregistrée.",
        },
        {
            best: 2,
            patch: 1,
            start: "Le fournisseur vérifie un cycle de 55 s maximum. Le client attend aussi 60 pièces conformes en une heure, changement de série compris.",
            initial:
                "Le cycle mesuré de 52 s respecte la limite signée. Le besoin horaire porte sur un lot entier. Dans ce cas fictif, le cahier des charges ne garantit pas le délai du lot. Je constate l’écart d’usage sans attribuer automatiquement la responsabilité au fournisseur.",
            method: "Je calcule le temps du lot comme suit. Nombre de cycles = 60 pièces bonnes + nombre de rebuts. Durée = nombre de cycles × durée du cycle + changement de série. Je compare séparément le cycle à 55 s et le lot à 3 600 s. Les autres arrêts sont exclus de ce modèle.",
            decisions: [
                "Le cycle est contrôlé, mais je ne sais pas si le besoin est satisfait. Ce choix reproduit la règle de départ et laisse passer deux retards ainsi qu’un relevé incomplet.",
                "Le temps du lot ne remplace pas le cycle signé. Le troisième essai masque un cycle trop long. Aux essais 1 et 5, un retard est attribué au cycle alors que le seuil signé est respecté.",
                "Je relève le respect de la clause et la performance en usage dans deux colonnes du procès-verbal. Je demande les mesures absentes, puis je fais arbitrer avec les parties les actions, leurs responsables, le coût et le délai.",
            ],
            cases: [
                "62 × 52 + 480 = 3 704 s, soit 61 min 44 s. Le cycle est conforme. Le besoin horaire est dépassé de 104 s.",
                "62 × 52 + 300 = 3 524 s, soit 58 min 44 s. Les deux critères sont respectés.",
                "60 × 56 + 120 = 3 480 s, soit 58 min. Le lot est à temps mais 56 s dépasse la clause de 55 s.",
                "60 × 55 + 300 = 3 600 s. Le cycle et le lot sont exactement à leurs limites. Les deux limites sont incluses.",
                "61 × 55 + 300 = 3 655 s, soit 60 min 55 s. Le rebut ajoute un cycle. Le délai du lot est dépassé, le cycle reste conforme.",
                "Le cycle de 52 s est connu. Sans le temps de changement, le délai total reste inconnu. Je complète le relevé avant de statuer.",
                "61 × 57 + 300 = 3 777 s, soit 62 min 57 s. Les deux seuils sont dépassés. Le tableau affiche en priorité l’écart de cycle. Le procès-verbal doit mentionner les deux.",
                "60 × 50 + 600 = 3 600 s. Le changement prend dix minutes mais le cycle de 50 s permet encore de tenir le délai.",
            ],
            challenge:
                "Le nouveau protocole impose deux lots consécutifs réussis. A donne 61 × 52 + 360 = 3 532 s, soit 58 min 52 s. B donne 63 × 52 + 360 = 3 636 s, soit 60 min 36 s. La moyenne de 59 min 44 s masque le dépassement de B. Je maintiens donc la réserve sur le débit utile.",
            whyMessage:
                "Je documente les 36 secondes de dépassement et organise l’analyse avec la production et le fournisseur. À trois rebuts, le changement maximal vaut 3 600 − 63 × 52 = 324 s, soit 5 min 24 s. C’est une piste à vérifier, pas une preuve de responsabilité.",
        },
    ];
    const teaching = [
        {
            story: "Une pièce doit entrer dans un logement. Trop grande, elle bloque. Trop petite, elle prend du jeu. L’atelier accepte les dimensions de 19,8 à 20,2 mm, limites comprises.",
            ask: "Faites accepter les bonnes mesures sans laisser passer un nombre mal écrit.",
            words: [
                ["Cote", "Dimension à contrôler sur une pièce. Ici, on vise 20 mm."],
                ["Tolérance", "Écart permis autour de la dimension visée. Ici, 0,2 mm de chaque côté."],
                ["Import", "Lecture automatique de mesures depuis un fichier."],
                ["Borne", "Limite basse ou haute d’une plage. Ici les deux sont admises."],
            ],
            tips: [
                "Comparez deux écritures de la même valeur.",
                "Essayez le point et la virgule dans le formulaire, puis dans le fichier.",
                "Vérifiez aussi ce que devient « 20,1x ». Lire le début du nombre peut masquer une faute.",
            ],
            source: "20,1 mm",
            before: ["Virgule inconnue", "Pièce refusée"],
            after: ["Nombre vérifié", "Pièce acceptée"],
            why: "Le problème vient de la lecture du nombre. Une mesure identique doit donner la même décision, quel que soit le chemin utilisé.",
            expert: "Cas limite à maintenir : 19,8 et 20,2 sont acceptés. Une chaîne partiellement numérique est refusée. Le contrôle final appartient au serveur.",
        },
        {
            story: "Un opérateur va fabriquer une série de pièces. Trois versions du plan circulent. B est ancienne, C est validée, D est encore un brouillon. Une impression erronée peut faire perdre toute la série.",
            ask: "Aidez l’atelier à imprimer uniquement le document autorisé, même si les fichiers arrivent dans le désordre.",
            words: [
                ["Indice", "Lettre ou numéro qui distingue les versions d’un plan."],
                ["Référentiel", "Registre qui indique la version autorisée à un instant donné."],
                ["Ordre de fabrication", "Document qui demande à l’atelier de fabriquer une série."],
                ["PDF", "Fichier contenant le plan à afficher ou à imprimer."],
            ],
            tips: [
                "Le dernier document arrivé est-il forcément le bon ?",
                "Comparez un plan signé mais ancien et un brouillon récent.",
                "Cherchez ce qui fait autorité au moment de l’impression. Vérifiez aussi que le fichier existe.",
            ],
            source: "C puis D",
            before: ["Dernier reçu", "Brouillon D"],
            after: ["Version validée", "Plan C"],
            why: "La date de réception ne remplace pas une validation. Si C manque, mieux vaut arrêter l’impression que lancer une série avec le mauvais plan.",
            expert: "Tester deux étapes distinctes : la sélection du document autorisé, puis la confirmation de la version affichée. Un changement entre les deux doit interrompre le tirage.",
        },
        {
            story: "Une machine arrive vendredi. Il faut deux jours pour la monter. Le rendez-vous proposé tombe dimanche, alors que le site est fermé.",
            ask: "Trouvez la première date où la machine sera prête et le technicien disponible pour les essais.",
            words: [
                ["Réception", "Vérification de la machine avec le fournisseur, une fois le montage terminé."],
                ["Jour ouvré", "Jour où le site travaille. Ici, du lundi au vendredi."],
                ["Jour calendaire", "Chaque jour du calendrier, y compris le week-end."],
                ["Créneau", "Moment où les personnes et le matériel sont disponibles ensemble."],
            ],
            tips: [
                "À quel moment commence le comptage ?",
                "Le montage consomme-t-il du temps le samedi ?",
                "Séparez la fin du montage et la recherche du premier rendez-vous possible.",
            ],
            source: "Vendredi + 2 j",
            before: ["Sam. → dim.", "Dimanche"],
            after: ["Lun. → mar.", "Mardi"],
            why: "Il faut deux jours réellement travaillés. Vérifier seulement que la date finale est ouverte peut faire perdre une journée de montage.",
            expert: "Le jour de livraison est exclu. Seuls les jours du calendrier du site comptent pour le montage. Les absences du technicien ne repoussent que les essais.",
        },
        {
            story: "Vous confirmez une commande. La page reste figée. Vous cliquez à nouveau et recevez deux confirmations. Comment éviter le doublon tout en autorisant deux commandes volontaires ?",
            ask: "Faites la différence entre une demande renvoyée et deux besoins identiques.",
            words: [
                [
                    "API REST",
                    "Interface qui permet à une application de demander au serveur de lire ou enregistrer une information.",
                ],
                ["Clé", "Identifiant attribué à une demande. Une nouvelle tentative garde la même clé."],
                ["Relance", "Nouvel envoi après une réponse manquante."],
                ["Requête", "Message envoyé par l’application au serveur."],
            ],
            tips: [
                "Une réponse perdue signifie-t-elle que le dossier n’existe pas ?",
                "Comparez deux clics sur la même demande et deux achats du même produit.",
                "Cherchez une information qui reste stable pour chaque tentative d’un seul achat.",
            ],
            source: "A envoyé 2 fois",
            before: ["2 traitements", "2 dossiers"],
            after: ["Clé A reconnue", "1 dossier"],
            why: "Le texte peut être identique pour deux achats volontaires. Il faut reconnaître la demande d’origine et retrouver son numéro après une relance.",
            expert: "La simulation dénombre des intentions. En production, la réservation d’une clé doit aussi résister aux accès simultanés et distinguer deux contenus sous une même clé.",
        },
        {
            story: "Le client veut 60 pièces utilisables en une heure. Le fournisseur démontre que sa machine respecte la durée prévue par pièce. Pourtant, à la fin de l’heure, le lot est incomplet.",
            ask: "Distinguez le critère signé du résultat attendu en atelier avant d’attribuer une responsabilité.",
            words: [
                ["Cycle machine", "Temps nécessaire à la machine pour produire une pièce."],
                [
                    "Rebut",
                    "Pièce inutilisable qu’il faut remplacer pour obtenir le nombre de bonnes pièces demandé.",
                ],
                ["Changement de série", "Temps de préparation pour passer à une autre fabrication."],
                ["Réserve", "Écart consigné qui reste à traiter avant de clore la réception."],
                ["Débit utile", "Nombre de pièces utilisables produites sur une durée donnée."],
                ["Contre-essai", "Nouvel essai organisé après une modification pour vérifier son effet."],
                ["Procès-verbal", "Compte rendu des mesures, décisions et actions convenues."],
            ],
            tips: [
                "Comparez les unités des deux engagements.",
                "Combien de cycles faut-il pour obtenir 60 pièces bonnes avec 2 rebuts ?",
                "Ajoutez le changement de série au temps des 62 cycles, puis examinez séparément les deux critères.",
            ],
            source: "52 s par pièce",
            before: ["Cycle seul", "Clause tenue"],
            after: ["62 cycles + 8 min", "61 min 44 s"],
            why: "La machine satisfait la limite de 55 secondes. Le lot dépasse l’heure de 104 secondes. Les deux constats sont compatibles et appellent une décision commune.",
            expert: "Temps du lot = (60 + rebuts) × cycle + préparation. Avec 3 rebuts et 52 secondes par pièce, il reste 324 secondes pour la préparation. Les hypothèses excluent les autres arrêts.",
        },
        {
            story: "Un ordinateur retiré du parc reste proposé pour déclarer une panne. Le service informatique doit corriger les nouvelles demandes tout en gardant la trace des anciennes interventions.",
            ask: "Reproduisez le défaut, corrigez la règle commune et vérifiez les deux écrans sans casser l’historique.",
            words: [
                ["Ticket", "Fiche qui décrit un problème et permet de suivre sa résolution."],
                ["Archivé", "Retiré du parc actuel mais conservé pour relire les anciens dossiers."],
                ["API", "Interface par laquelle le formulaire demande au serveur la liste du matériel."],
                ["Sélecteur partagé", "Composant qui propose le choix d’un appareil dans plusieurs vues."],
                ["Brouillon", "Texte en cours de rédaction, non envoyé au serveur."],
                [
                    "Contrat API",
                    "Accord sur ce qu’un programme demande et sur la réponse que l’autre doit fournir.",
                ],
            ],
            tips: [
                "Le même PC apparaît-il sur les deux écrans ?",
                "La fiche et la liste présentent-elles le même état du matériel ?",
                "Séparer les appareils proposés aujourd’hui de ceux que les anciens tickets doivent encore citer.",
            ],
            source: "PC-17 retiré",
            before: ["Liste complète", "Encore proposé"],
            after: ["Choix filtré", "Historique gardé"],
            why: "Une fiche peut être utile pour relire un dossier sans être proposée pour un nouveau ticket. Une règle de sélection commune évite que les écrans divergent.",
            expert: "Je fais d’abord échouer le test de sélection pour PC-17. Je corrige le service, puis je simplifie le composant commun. Je rejoue les tests de la règle, du contrat API et du parcours utilisateur.",
        },
    ];
    const sharedWords = [
        ["PDCA", "Préparer, réaliser, vérifier, ajuster. Une nouvelle contrainte ouvre un autre cycle."],
        ["Prototype", "Première solution à essayer avant de la retenir."],
        ["Régression", "Situation qui fonctionnait avant la correction et qui échoue après."],
        ["Serveur", "Programme qui conserve les données et applique les règles communes."],
        ["Interface", "Ce que la personne voit et manipule à l’écran."],
    ];
    const scenes = [
        [
            "Lina · Contrôle qualité",
            "Lina mesure une pièce à 20,1 mm. Elle doit accepter les pièces entre 19,8 et 20,2 mm inclus. Pourtant, le logiciel refuse sa mesure. Peut-elle lancer la fabrication ?",
            "Comparez les deux écritures de la même mesure.",
            "20,1 mm|20.1 mm|20,5 mm",
        ],
        [
            "Malik · Atelier",
            "Malik doit imprimer le plan avant de découper une série. B est périmé, C est signé et D reste un brouillon. Une mauvaise version gâcherait toute la série.",
            "Ouvrez les plans et essayez de retrouver la version autorisée.",
            "B · ancien|C · signé|D · brouillon",
        ],
        [
            "Inès · Installation",
            "Inès reçoit une machine vendredi soir. Elle doit prévoir deux jours de montage avant les essais, qui peuvent commencer à la fin du second jour. Le site ferme le week-end.",
            "Choisissez les deux jours de montage sur le calendrier.",
            "Sam|Dim|Lun|Mar|Mer",
        ],
        [
            "Noé · Commandes",
            "Noé commande deux pièces. L’écran se fige après l’envoi. S’il réessaie, comment éviter une deuxième livraison sans bloquer une autre commande volontaire ?",
            "Envoyez une commande puis répétez la même demande. Comparez avec un nouvel achat.",
            "Envoyer|Réessayer|Autre achat|Effacer",
        ],
        [
            "Sarah · Réception client",
            "Sarah attend 60 pièces utilisables en une heure. Hugo, le fournisseur, annonce 52 secondes par pièce pour une limite de 55. Pourquoi le lot arrive-t-il en retard ?",
            "Modifiez le temps de préparation ou le nombre de pièces à refaire. Vérifiez les deux engagements.",
            "Lot reçu|Préparation 5 min|Aucune à refaire",
        ],
        [
            "Amina · Assistance",
            "Amina veut signaler une panne. PC-17, son ancien ordinateur, apparaît encore dans la liste. Il a quitté l’entreprise, mais elle doit pouvoir relire ses anciennes demandes.",
            "Comparez ce que voit Amina avec la fiche du matériel. Un ordinateur en panne doit rester proposé.",
            "Ordinateur|Téléphone|Ancien dossier",
        ],
    ];
    const skills8 = [
        "Rigueur",
        "Traçabilité",
        "Anticipation",
        "Fiabilité",
        "Analyse du besoin",
        "Conception durable",
    ];
    const goals8 = [
        "Comparez 20,1 et 20.1.",
        "Ouvrez les trois plans.",
        "Essayez un jour fermé puis choisissez les deux premiers jours disponibles.",
        "Envoyez, réessayez, puis simulez un autre achat.",
        "Comparez le lot reçu à une autre configuration.",
        "Consultez les deux écrans et un ancien dossier.",
    ];
    const reviews = [
        [
            "Envoyer la ligne en pouces à Lina pour une nouvelle exportation",
            "Autoriser le fichier car 20 est dans les limites",
            "Unité inconnue. Lina doit exporter à nouveau en millimètres.",
            0,
        ],
        [
            "Distribuer le nouveau plan immédiatement",
            "Faire confirmer le nouveau plan par Malik avant impression",
            "Le plan signé a changé après la prévisualisation.",
            1,
        ],
        [
            "Faire confirmer mercredi soir par Inès et le technicien",
            "Conserver le rendez-vous du mardi pour éviter de décaler",
            "Le site fermé lundi, le montage finit mercredi.",
            0,
        ],
        [
            "Confirmer la nouvelle quantité automatiquement",
            "Faire vérifier le dossier existant par Noé avant toute modification",
            "Noé doit confirmer si sa demande a changé.",
            1,
        ],
        [
            "Lever la réserve car la moyenne respecte le délai",
            "Maintenir la réserve et organiser deux nouveaux essais avec Sarah et Hugo",
            "Le lot B dépasse la limite de 36 secondes. Chaque lot doit réussir.",
            1,
        ],
        [
            "Faire tester le formulaire par Amina en local avant de fusionner et publier",
            "Publier directement dès que tous les tests sont verts",
            "Je fais valider le parcours réel avant de fusionner puis de publier.",
            0,
        ],
    ];
    const kind8 = [
        "Réexporter le fichier",
        "Confirmer le plan",
        "Confirmer le créneau",
        "Vérifier la commande",
        "Maintenir la réserve",
        "Valider en local",
    ];
    return {
        labs,
        missions,
        guides,
        teaching,
        sharedWords,
        scenes,
        skills8,
        goals8,
        reviews,
        kind8,
    };
}
