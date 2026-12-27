const LabCopy = Object.freeze({
    rules: {
        shared: "Relier le diagnostic et le compte rendu au même équipement",
        refresh: "Recopier le numéro quand on ouvre un autre dossier",
        identity: "Vérifier que la réponse concerne le dossier affiché",
        latest: "Ne garder que la réponse à la dernière demande",
        unique: "Retrouver l’intervention quand le même envoi revient",
        confirm: "Montrer le numéro à Amina avant de valider",
        hint: "Expliquer comment reprendre après une coupure",
        receiptVisible: "Afficher le numéro de l’intervention après l’enregistrement",
        accessible: "Agrandir les numéros et les messages",
    },
    faults: {
        copy: "Les rubriques ont gardé le numéro du dossier précédent.",
        late: "La réponse du premier dossier écrase celle du second.",
        duplicate: "Un seul envoi a créé deux interventions.",
        consent: "Amina ne peut pas vérifier son choix avant de valider.",
        obsolete: "Le dossier est le bon mais une ancienne version a remplacé la nouvelle.",
        unsynced: "Amina corrige le numéro sans changer de fiche et seule la première rubrique suit.",
    },
    devices: ["Ordinateur", "Téléphone", "Tablette"],
    scenarios: ["Changer de dossier", "Revenir après une modification", "Corriger sur la même fiche"],
    tips: [
        "Vérifiez quand le diagnostic récupère le numéro.",
        "Comparez les heures d’arrivée des deux réponses.",
        "Retrouvez l’intervention avec le numéro d’envoi.",
        "Montrez le numéro avant de demander l’accord.",
        "Comparez les versions, même quand les deux réponses concernent A.",
        "Une copie faite à l’ouverture ne suit pas une correction sur place.",
    ],
});
const fieldNotes = Object.freeze({
    objections: [
        "« J’ai entré le numéro une fois. Après l’envoi, je vois quelle intervention a été créée. Je veux bien qu’on essaie avec l’équipe. »",
        "« Je viens de valider. Quel numéro est-ce que je donne à mon collègue pour qu’il retrouve mon intervention ? Je ne le vois nulle part. »",
        "« Sur la tablette, je dois encore agrandir la page à la main pour lire le numéro. »",
        "« Quand la connexion coupe, je ne sais toujours pas si je dois renvoyer la demande. »",
    ],
    criteria: [
        "",
        "Sur la tablette, Amina doit pouvoir lire le numéro sans zoomer.",
        "Après une coupure, Amina doit savoir quoi vérifier avant de réessayer.",
    ],
    replies: [
        [
            "readability",
            "Essayer un affichage plus grand",
            "« Avec mes gants, agrandir la page sur la tablette, c’est compliqué. »",
            "Il faudra vérifier que la page reste lisible sur un petit écran.",
        ],
        [
            "recovery",
            "Guider la reprise après une coupure",
            "« Au fond de l’atelier, le réseau coupe souvent. Est-ce que ma demande est passée ? »",
            "Il faudra reproduire la coupure et vérifier le message de reprise.",
        ],
    ],
});
export { LabCopy, fieldNotes };
