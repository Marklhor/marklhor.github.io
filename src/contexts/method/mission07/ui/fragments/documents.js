import { documentsCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { mm, verdict, measure, baseline } from "../../domain/domain";
import { valid } from "../../domain/specification";

export function table(heads,rows) {
    return h("table", [
        h("thead", [h("tr", heads.map(title => h("th", [title])))]),
        h("tbody", rows.map(row => h("tr", row.map(cell => h("td", [cell])))))
    ]);
}
export function documentView(index) {
    const [, title, body] = documents[index];
    return [h("h2", title), body()];
}
export const documents = [
    ["Besoin", "Ce que les opérateurs attendent",
        () => [h("p", null, [words.jeDoisSavoirSiLaPiece]), h("p", null, [words.laMachineMesureLeDiametreDe]), h(
            "p", null, [h("strong", null, [words.ok]), words.autoriseLaSortie, h("strong", null, [words.nok]),
                words.bloqueLaPieceSiLaMesure
            ])]
    ],
    ["Exigences", "Cahier des charges signé",
        () => [h("p", null, [h("strong", null, [words.e1Diametre]), words.laBagueDoitMesurerEntre19]), h("p", null,
            [h("strong", null, [words.e2Lecture]), words.presenterUnResultatLisibleLOperateur]), h("p", null, [
            h("strong", null, [words.e3Entree]), words.nAccepterQueDesMesuresRenseignees
        ]), h("p", null, [h("strong", null, [words.e4Reception]), words.leClientEtLeFournisseurDoivent])]
    ],
    ["Offre", "Proposition du fournisseur",
        () => [h("p", null, [words.pourFaciliterLaLectureNousAfficherons]), h("p", null, [words
            .leCapteurExporteTroisDecimalesLe
        ]), h("p", null, [words.lOffreNeModifiePasLes])]
    ],
    ["Flux", "Du capteur à la fiche de contrôle",
        () => [h("div", {
            "class": "notice"
        }, [words.capteurSaisieCalculVoyantOkNok]), h("p", null, [words.laSaisieRecoitUnNombreEt]), h("p", null,
            [words.lesPiecesSuspectesRestentAPart])]
    ],
    ["PV", "Compte rendu des essais du fournisseur (PV)",
        () => [h("p", null, [words.surLesDixPiecesTesteesChez]), table(["Diamètre (mm)", "Attendu", "Obtenu"], [
            19600, 19700, 19900, 19950, 20000, 20050, 20100, 20140,
            20300, 20400
        ].map(v => [mm(v), verdict(valid(v)), verdict(measure(v).ok)])), h("p", null, [words
            .conclusionProposeeParLeFournisseur10
        ])]
    ],
    ["30 essais", "Relevé indépendant de l’atelier",
        () => [h("p", null, [words.valeursEnMmComparezLaMesure]), table(["N°", "Brut", "Voyant", "Archive"],
            baseline.results.map((x, i) => [i + 1, mm(x.value), verdict(x
                .ok), mm(x.saved).slice(0, -1)]))]
    ],
    ["Programme", "Règle de contrôle livrée",
        () => [h("pre", null, [words.lireValeurUniteSiValeurVide]), h("p", null, [words.aucunControleDeLUniteL]), h(
            "p", null, [words.laSimulationTravailleEnMilliemesEntiers])]
    ],
    ["Données", "Comment les résultats sont enregistrés",
        () => [h("pre", null, [words.controleIdEntierClePrimaireMesure]), h("p", null, [words
            .decimal62ConserveAuMaximum
        ]), h("p", null, [words.uniteEtVersionDeLaRegle])]
    ],
    ["Arbitrage", "Messages et contraintes",
        () => [h("p", null, [h("strong", null, [words.productionLundi]), words.aLaLigne06MonInstrument]), h("p",
            null, [h("strong", null, [words.fournisseur]), words.nousAvonsAppliqueLOffrePouvons]), h("p", null,
            [h("strong", null, [words.direction]), words.ilReste12000Et10]), h("p", null, [words
            .uneSeuleEquipeTachesSuccessivesVous
        ])]
    ]
];
