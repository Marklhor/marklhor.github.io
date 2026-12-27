import { batchTime, qualify, clockLabel } from "./reception";
import { reception, defaultDraft, Workshop } from "./rules";
import { createData as createWorkshops } from "./workshops";
import { createData as createStories } from "./stories";
export function createCatalog() {
    const { labs, missions, guides, teaching, sharedWords, scenes, skills8, goals8, reviews, kind8 } =
        createWorkshops(replayBase);

    const phases = [
        ["Plan", "Préparer"],
        ["Do", "Réaliser"],
        ["Check", "Vérifier"],
        ["Act", "Ajuster"],
    ];

    labs.push({
        label: "Client & fournisseur",
        caption: "52 / 55 s",
        metrics: ["Cycle exigé", "≤ 55 s", "Cycle livré", "52 s"],
        title: "La machine tient-elle la promesse ?",
        quote: "Le fournisseur annonce des essais réussis. Pourtant, à la fin de l’heure, mon lot de 60 pièces conformes n’est toujours pas prêt.",
        need: "Je mets en regard trois documents avant de conclure avec le client et le fournisseur.",
        hyp: [
            [
                "Le temps de cycle livré dépasse la limite convenue.",
                "Je compare les relevés. Le cycle mesuré est de 52 s pour un maximum signé de 55 s. Cette exigence est tenue.",
            ],
            [
                "Le client et le fournisseur mesurent deux performances différentes.",
                "Je chronomètre le lot complet. Les 62 cycles prennent 53 min 44 s. Avec les 8 min de changement, le lot finit en 61 min 44 s. Les 52 s annoncées sont exactes, mais le besoin horaire reste insatisfait.",
            ],
            [
                "Les deux rebuts expliquent à eux seuls le retard.",
                "Je retire les deux rebuts du calcul. Les 60 cycles prennent 52 min. Avec le changement, on arrive juste à 60 min. Les rebuts font basculer le résultat, mais sans changement de série le lot avec rebuts prendrait seulement 53 min 44 s.",
            ],
        ],
        cause: 1,
        solutions: [
            [
                "S’en tenir au procès-verbal fournisseur",
                "Je compare le cycle à la seule limite de 55 s et je prends cette décision pour l’ensemble de la réception.",
            ],
            [
                "Remplacer le critère signé par le besoin horaire",
                "Je décide sur le délai du lot et j’attribue tout retard à un défaut de cycle de la machine.",
            ],
            [
                "Distinguer les deux constats dans un procès-verbal commun",
                "Je vérifie la clause signée et le résultat en usage. Je relève les données manquantes et je fais arbitrer l’écart avant de proposer une modification.",
            ],
        ],
        tests: [
            ["Lot observé", "Écart usage", 52, 480, 2],
            ["Réglage plus court", "Accepté", 52, 300, 2],
            ["Cycle lent, lot à temps", "Écart cycle", 56, 120, 0],
            ["Deux limites atteintes", "Accepté", 55, 300, 0],
            ["Un rebut de plus", "Écart usage", 55, 300, 1],
            ["Relevé incomplet", "À vérifier", 52, null, 2],
            ["Deux seuils dépassés", "Écart cycle", 57, 300, 1],
            ["Changement de 10 min", "Accepté", 50, 600, 0],
        ],
        run: qualify,
        reason: [
            "Un cycle conforme garantit le débit utile du poste.",
            "Le seul retard suffit à attribuer au fournisseur la responsabilité des rebuts.",
            "Le cycle respecte la clause, mais le lot dépasse l’heure. Je documente les deux faits et je fais préciser le périmètre de la correction avec les parties.",
        ],
        why: 2,
        ux: [
            "Réception validée · cycle conforme.",
            "Cycle mesuré 52 s sur 55 s maximum. Lot conforme terminé en 61 min 44 s. Objectif dépassé de 104 s. Proposition de contre-essai à valider ensemble.",
        ],
        loop: "Je partage le relevé avec le client, le fournisseur et la production. Je distingue ce qui est constaté, ce qui doit être expliqué et ce qui nécessite un accord sur le coût et le délai.",
        next: "Définir ensemble un protocole de contre-essai qui reprend les conditions réelles du client.",
    });
    // Le matériel et l'incident sont fictifs. L'état du parc sert aux deux interfaces simulées.
    const devices = [
        {
            id: "PC-17",
            type: "PC",
            state: "archivé",
        },
        {
            id: "PC-31",
            type: "PC",
            state: "en panne",
        },
        {
            id: "PC-42",
            type: "PC",
            state: "en service",
        },
        {
            id: "IM-08",
            type: "imprimante",
            state: "archivé",
        },
        {
            id: "IM-12",
            type: "imprimante",
            state: "en service",
        },
    ];

    function readDevice(mode, id, view) {
        return visibility(mode, id, view);
    }
    labs.push({
        label: "Développement",
        caption: "WEB ↔ API",
        metrics: ["Parc fictif", "5 appareils", "Retirés", "2 appareils"],
        title: "Pourquoi ce PC est-il encore proposé ?",
        quote: "J’ai retiré le PC-17 du parc hier. Ce matin, je peux encore le choisir pour signaler une panne. Et je dois garder ses anciens tickets.",
        need: "Un appareil retiré doit disparaître des nouvelles demandes sur ordinateur et téléphone. Les anciens tickets doivent rester lisibles. Un appareil en panne reste dans le parc.",
        hyp: [
            [
                "La liste du téléphone n’a pas été actualisée.",
                "J’ouvre une session neuve sur ordinateur. Le PC-17 apparaît aussi. Un problème de mémoire du téléphone ne suffit pas à expliquer les deux listes.",
            ],
            [
                "Le retrait du PC n’a pas été enregistré.",
                "Dans la fiche du matériel, le serveur renvoie bien « archivé ». Réenregistrer la fiche ne résoudrait pas la différence entre les écrans.",
            ],
            [
                "Le service de sélection renvoie aussi les archives.",
                "Je suis le PC-17 de la fiche au formulaire. Son statut est bien « archivé », mais la réponse qui alimente les deux listes contient encore son identifiant. Je reproduis cet écart avec un test avant de modifier le code.",
            ],
        ],
        cause: 2,
        solutions: [
            [
                "Corriger uniquement la liste sur ordinateur",
                "Je cache les appareils archivés dans le formulaire Web. Le téléphone utilise une autre vue. Le changement est rapide, mais local.",
            ],
            [
                "Définir une règle commune pour les nouvelles demandes",
                "Je distingue dans le service la sélection et la consultation des anciens tickets. Les deux écrans réutilisent le même sélecteur. Je vérifie aussi la règle lors de l’enregistrement.",
            ],
            [
                "Supprimer les appareils retirés du jeu de données",
                "Leur nom disparaît partout. Les anciennes demandes dépendent encore de ces fiches. Cette piste est simulée sans supprimer de fichier.",
            ],
        ],
        tests: [
            ["PC-17 · Web", "Absent", "PC-17", "Web"],
            ["PC-17 · mobile", "Absent", "PC-17", "Mobile"],
            ["PC-31 · panne", "Visible", "PC-31", "Web"],
            ["PC-42 · mobile", "Visible", "PC-42", "Mobile"],
            ["PC-17 · ancien ticket", "Visible", "PC-17", "Historique"],
            ["IM-08 · mobile", "Absent", "IM-08", "Mobile"],
            ["IM-08 · ancien ticket", "Visible", "IM-08", "Historique"],
            ["PC-31 · mobile", "Visible", "PC-31", "Mobile"],
        ],
        run(mode, id, view) {
            const x = devices.find((item) => item.id === id);
            return [
                readDevice(mode, id, view),
                view +
                    " · " +
                    id +
                    " est " +
                    x.state +
                    ". " +
                    (view === "Historique"
                        ? "Je consulte une référence existante."
                        : "Je choisis le matériel pour un nouveau ticket."),
            ];
        },
        reason: [
            "Un seul écran suffit pour valider une règle qui concerne deux vues.",
            "Pour retirer une machine de la liste, il faut obligatoirement détruire sa fiche.",
            "Je distingue le droit de sélectionner un appareil de la possibilité de relire son histoire. Je vérifie la même règle sur les deux écrans.",
        ],
        why: 2,
        ux: [
            "Matériel indisponible.",
            "PC-17 retiré du parc. Choisissez un autre appareil. Ses anciens tickets restent consultables.",
        ],
        loop: "Je pars du symptôme affiché, je vérifie le contrat de l’API, puis je reviens à l’écran. Je confronte la même liste sur ordinateur et mobile et je contrôle l’historique après rechargement.",
        next: "Que se passe-t-il si le parc change entre l’ouverture du formulaire et la validation ?",
    });
    missions[0].expected = ["Accepter", "Bloquer", "Arrondir à 20"];
    missions[1].expected = ["Reconfirmer", "Imprimer C", "Imprimer D"];
    missions[2].expected = ["Lundi", "Mardi", "Mercredi"];
    missions[3].expected = ["Modifier D-042", "Signaler le conflit", "Créer un doublon"];
    missions.push({
        badge: "Réception",
        title: "Peut-on lever la réserve ?",
        field: "Le client et le fournisseur ont validé un nouveau protocole. Après réglage, deux lots consécutifs doivent chacun fournir 60 pièces bonnes en une heure maximum, changement inclus. Le cycle reste à 52 s et le changement à 6 min. On mesure 1 rebut puis 3.",
        sample: "Lot A · 1 rebut / Lot B · 3 rebuts",
        goal: "Maintenir la réserve",
        expected: ["Accepter sur la moyenne", "Maintenir la réserve", "Valider le premier lot"],
        brief: "Chaque lot doit réussir. Pour le second, 63 × 52 s + 360 s = 3 636 s. La cause des rebuts n’est pas encore établie.",
        choices: [
            "Présenter uniquement le premier lot au client",
            "Vérifier séparément les deux lots et documenter le dépassement",
            "Comparer la moyenne des deux lots à une heure",
        ],
        simulate(k, r) {
            if (r) return replayBase(r);
            const a = batchTime(52, 360, 1),
                b = batchTime(52, 360, 3);
            return k === 0 && a <= reception.maxBatchSeconds
                ? "Valider le premier lot"
                : k === 2 && (a + b) / 2 <= reception.maxBatchSeconds
                  ? "Accepter sur la moyenne"
                  : "Maintenir la réserve";
        },
        trace: [
            "Le premier lot finit en 58 min 52 s. Le second manque au dossier, alors que le protocole impose deux réussites.",
            "Lot A · 58 min 52 s. Lot B · 60 min 36 s. Je maintiens la réserve sur le débit utile et je demande un nouvel essai. Le critère de cycle reste satisfait.",
            "La moyenne de 59 min 44 s semble satisfaisante. Elle masque les 36 s de dépassement du lot B. Le nouveau protocole impose deux réussites.",
        ],
        messages: [
            "Je refuse la machine et j’impute les deux lots au fournisseur.",
            "Je clos la réception car le réglage de la machine est conforme.",
            "Je consigne les 36 s de dépassement du lot B. Production et fournisseur analyseront les rebuts et le changement de série avant deux nouveaux lots sous protocole commun.",
        ],
        answer: 2,
        retain: "Conserver dans le procès-verbal la limite de cycle, le débit utile, les deux relevés, les actions, leurs responsables et la date du contre-essai. Pour les futurs achats, préciser ces critères dès la consultation.",
        next: "Avec 3 rebuts et un cycle de 52 s, le changement doit durer au maximum 5 min 24 s. Vérifier la faisabilité et la répétabilité de ce réglage sur le terrain.",
    });
    missions.push({
        badge: "Logiciel",
        title: "Le parc change pendant la saisie",
        field: "Amina choisit le PC-42 et rédige sa demande sur son téléphone. Entre-temps, le service informatique retire cet appareil. Le serveur refuse le nouveau ticket. Amina ne veut pas perdre son texte.",
        sample: "PC-42 retiré après sélection · brouillon rempli",
        goal: "Conserver le texte",
        expected: ["Enregistrer quand même", "Conserver le texte", "Effacer le formulaire"],
        brief: "La réponse du serveur signale le retrait. Le formulaire doit garder la description, effacer la sélection obsolète et actualiser la liste avant une nouvelle validation.",
        choices: [
            "Faire confiance à la première liste et ignorer le retrait",
            "Recharger toute la page dès le refus du serveur",
            "Traiter le refus dans le sélecteur partagé et garder le brouillon sur les deux écrans",
        ],
        trace: [
            "Le formulaire tente de créer une demande sur une machine retirée. Cette décision contredit la règle du serveur.",
            "La liste est actualisée, mais le rechargement supprime la description. Amina doit tout ressaisir.",
            "Le serveur vérifie le statut au moment de créer le ticket. Le sélecteur retire PC-42, recharge les appareils autorisés et conserve « Écran noir au démarrage ». Aucun ticket n’est encore créé.",
        ],
        messages: [
            "Le PC-42 a été retiré pendant la saisie. Votre texte est conservé. Choisissez un autre appareil, puis validez à nouveau.",
            "Ticket créé pour PC-42.",
            "Erreur technique. Recommencez.",
        ],
        answer: 0,
        retain: "Garder le test qui reproduit la panne. Vérifier la règle seule, la réponse du service et les parcours Web et mobile, y compris les anciens tickets. Faire relire le résultat avant publication.",
        next: "Simuler deux réponses réseau dans le désordre. Vérifier que la plus ancienne ne fait pas réapparaître la machine retirée.",
    });
    guides.push({
        best: 1,
        patch: 2,
        start: "Les listes de création montrent deux machines archivées. Les anciens tickets ont encore besoin de ces fiches.",
        initial:
            "Le service informatique a bien enregistré le retrait. Le formulaire récupère pourtant tous les appareils. Je sépare deux usages distincts du même matériel, le choix pour une nouvelle demande et la lecture d’un ancien dossier.",
        method: "Je décris le cas avec les utilisateurs. Étant donné le PC-17 retiré du parc, quand une personne ouvre un nouveau ticket, alors PC-17 doit être absent de la liste. Je vérifie que ce test échoue avant de corriger la règle. Je le complète avec un ancien ticket qui doit toujours afficher PC-17.",
        decisions: [
            "Le correctif Web règle un seul des trois échecs. La liste mobile continue à proposer PC-17 et IM-08. Dupliquer le filtre dans chaque écran compliquerait les changements suivants.",
            "Je définis la règle métier une fois. Le service fournit les appareils sélectionnables et contrôle le choix lors de la création. Une lecture séparée conserve les références historiques. Le sélecteur commun affiche la liste sur grand et petit écran.",
            "Retirer la fiche rend les listes correctes, mais casse deux anciens tickets. Il faut garder la donnée et changer son usage.",
        ],
        cases: [
            "PC-17 est archivé. Le formulaire Web doit l’exclure des nouvelles demandes.",
            "Même besoin sur téléphone. Un correctif limité à la première vue ne suffit pas.",
            "PC-31 est en panne. C’est précisément pour cela qu’on doit pouvoir le signaler.",
            "PC-42 est en service. Ce comportement existant doit rester inchangé.",
            "Le ticket précède le retrait du PC. Sa référence doit rester visible pour retrouver les interventions effectuées.",
            "IM-08 est une imprimante retirée. La règle concerne tout le parc et ne doit pas être limitée aux ordinateurs.",
            "Les anciens tickets de l’imprimante restent accessibles. Ce test repère une suppression trop large.",
            "Un appareil en panne doit rester sélectionnable sur téléphone comme sur ordinateur.",
        ],
        challenge:
            "La liste était juste au moment de son affichage. Elle a vieilli pendant la saisie. Je vérifie de nouveau le statut côté serveur à l’enregistrement. L’écran interprète la réponse, conserve le texte, efface uniquement le choix retiré et recharge les possibilités.",
        whyMessage:
            "L’utilisateur sait ce qui a changé, ce qui a été conservé et comment reprendre. La confirmation ne s’affiche qu’après un enregistrement réussi.",
    });
    const { workshopStories } = createStories();

    function installStories() {
        workshopStories.forEach((item, i) => {
            const lab = labs[i];
            lab.title = item.title;
            lab.hyp = item.answers;
            lab.quote = item.quote.replace(/[«»]/g, "").trim();
            teaching[i].story = item.quote;
            teaching[i].ask = item.context;
            missions[i].field = item.incident;
            lab.loop = item.follow;
        });
        labs[3].solutions[1][0] = "Garder le numéro de la demande quand Noé réessaie";
        labs[0].solutions[1] = [
            "Lire les mesures de la même façon partout",
            "Je vérifie toute la valeur, au clavier comme dans le fichier, puis je compare la mesure aux limites.",
        ];
        labs[1].solutions[2][0] = "Vérifier le plan autorisé au moment d’imprimer";
        labs[2].solutions[0][0] = "Compter les jours de travail avant de réserver les essais";
        labs[4].solutions[2][0] = "Consigner le temps d’une pièce et celui du lot";
        missions[4].messages[2] =
            "Le second lot dépasse l’heure de 36 secondes. Je propose de revoir ensemble la préparation et les pièces à refaire, puis de chronométrer deux nouveaux lots.";
        missions[3].messages[1] =
            "Noé, vous aviez commandé deux pièces. Vous en demandez maintenant trois. Voulez-vous modifier la commande D-042 ?";
    }

    function replayBase(row) {
        const index = row.workshop;
        const lab = labs[index];
        return lab.run(guides[index].best, ...lab.tests[row.i].slice(2))[0];
    }
    const dev = labs[Workshop.development],
        follow = missions[Workshop.development];
    dev.hyp[2][0] = "Le programme envoie aussi les appareils retirés aux deux écrans.";
    dev.hyp[1][1] = "La fiche de PC-17 porte bien la mention « archivé ». Son retrait a été enregistré.";
    dev.solutions[1] = [
        "Partager une seule règle",
        "Le serveur fournit une liste filtrée aux deux écrans. Un composant commun affiche les choix. À l’envoi, le serveur vérifie encore le statut. Les anciennes demandes restent lisibles.",
    ];
    dev.solutions.push([
        "Filtrer séparément sur les deux écrans",
        "Chaque écran masque lui-même les appareils retirés. À l’envoi, le serveur contrôle le statut. Les anciennes demandes restent lisibles.",
    ]);
    guides[Workshop.development].decisions.push(
        "Les huit essais réussissent aussi. Mais une nouvelle tablette qui lit la liste brute affiche PC-17. Il faudra copier le filtre une troisième fois ou le partager. Ce coût de maintenance départage les deux solutions.",
    );
    dev.reason[2] =
        "Une nouvelle demande ne doit proposer que les appareils encore présents. Les anciens dossiers doivent conserver leurs références.";
    dev.next = "Une tablette rejoint le parc. La règle fonctionne-t-elle aussi sur ce nouvel écran ?";
    dev.loop =
        "Je vérifie la fiche du matériel, la liste envoyée par le serveur et enfin ce que chaque écran affiche. Un même résultat peut cacher deux façons de construire le programme.";
    teaching[Workshop.development].words.push(
        ["Composant", "Élément réutilisable, par exemple une liste de choix commune à plusieurs écrans."],
        ["Filtrer", "Ne montrer que les éléments qui respectent une règle, sans effacer les autres."],
    );

    function routeFor(mode, id, view, patch = -1) {
        const archived = devices.find((x) => x.id === id).state === "archivé";
        const history = view === "Historique";
        const removed = mode === 2 || patch === 0;
        const filtered = mode === 1 && !history;
        const sent = !(archived && (removed || filtered));
        const local = (view === "Web" && (mode === 0 || mode === 3)) || (view === "Mobile" && mode === 3);
        const shown = sent && !(local && archived) && !(patch === 1 && !history && id === "PC-31");
        return {
            archived,
            sent,
            shown,
        };
    }
    const visibility = (mode, id, view, k) => (routeFor(mode, id, view, k).shown ? "Visible" : "Absent");
    follow.choices = [
        "Purger les fiches retirées et garder le texte du formulaire",
        "Ne recharger que les appareils en service, en excluant ceux en panne",
        "Actualiser la liste commune, retirer le choix devenu invalide et garder le texte",
    ];
    follow.trace = [
        "Le brouillon est intact. En effaçant les fiches archivées, on perd aussi la référence des anciennes interventions.",
        "Le texte est conservé. Mais PC-31 a disparu des choix alors que sa panne doit précisément pouvoir être signalée.",
        "Le serveur refuse la demande pour PC-42, désormais retiré du parc. Sur ordinateur et téléphone, la liste se met à jour sans effacer le brouillon. Aucun dossier n’est encore créé.",
    ];

    function replayDraft(k, view, text = defaultDraft) {
        const draft = {
            selected: "PC-42",
            text,
        };
        const list = devices.filter((item) => item.id !== "PC-42" && routeFor(1, item.id, view, k).shown);
        if (!list.some((item) => item.id === draft.selected)) draft.selected = null;
        return {
            ...draft,
            list: list.map((item) => item.id),
        };
    }
    follow.simulate = (k, row, text = defaultDraft) => {
        if (row) return visibility(1, ...dev.tests[row.i].slice(2), k);
        return ["Web", "Mobile"].every((v) => {
            const draft = replayDraft(k, v, text);
            return draft.text === text && !draft.selected;
        })
            ? follow.goal
            : "À revoir";
    };
    guides[Workshop.development].challenge +=
        " Les trois propositions gardent le brouillon. Pour les départager, je rejoue aussi les anciens essais. Deux références disparaissent avec la première, et deux listes perdent le PC en panne avec la deuxième.";
    follow.retain =
        "Garder un seul filtre pour les nouvelles demandes. Tester aussi le brouillon après un refus, la lecture des anciens dossiers et le choix d’un appareil en panne. Faire valider les écrans avant de publier.";

    installStories();
    return {
        labs,
        missions,
        guides,
        teaching,
        devices,
        sharedWords,
        scenes,
        skills8,
        goals8,
        reviews,
        kind8,
        phases,
        workshopStories,
        batchTime,
        clockLabel,
        qualify,
        readDevice,
        routeFor,
        visibility,
        replayDraft,
    };
}
