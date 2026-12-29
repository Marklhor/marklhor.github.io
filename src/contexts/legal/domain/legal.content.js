import phiMotion from "../../../../vendor/phimotion-course/manifest.json";

const openFontLicense = "SIL Open Font License 1.1";

export const legal = {
    title: "Mentions légales",
    publisherTitle: "Édition du site",
    publisherName: "Marklhor",
    publisherText: "Ce portfolio personnel est édité par Patrick Nardi sous le pseudonyme Marklhor. Il présente son parcours professionnel, ses compétences et ses réalisations.",
    hostTitle: "Hébergement",
    hostName: "GitHub, Inc.",
    hostAddress: "88 Colin P. Kelly Jr. St., San Francisco, CA 94107, États-Unis",
    hostService: "GitHub Pages",
    hostUrl: "https://pages.github.com/",
    hostPrivacyUrl: "https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement",
    privacyTitle: "Données personnelles et stockage local",
    privacyText: "Le site mémorise le thème dans le navigateur. Les préférences de lecture et de jeu du parcours peuvent être conservées pendant la session. Ces réglages sont stockés sur l’appareil.",
    privacyNews: "Pour vous présenter les nouveautés, l’application installée garde sur votre appareil la dernière publication consultée et, si vous demandez une mise à jour, la publication attendue. Votre choix « Plus tard » est conservé jusqu’à la fin de la session.",
    privacyHost: "Pour les traitements effectués par l’hébergeur, consultez la déclaration de confidentialité de GitHub.",
    privacyLabel: "Confidentialité de GitHub",
    rightsTitle: "Propriété intellectuelle",
    rightsText: "Les textes, images et marques restent soumis aux droits de leurs titulaires. Les sources de PhiMotion distribuées avec le site sont disponibles sous licence MPL-2.0.",
    motionVersionLabel: "Version de PhiMotion embarquée dans ce site",
    motionVersion: `v${phiMotion.version} · ${phiMotion.commit.slice(0, 7)}`,
    sourceLabel: "Sources et licence PhiMotion",
    sourceUrl: "/phimotion/course/",
    fontsTitle: "Polices de caractères",
    fontsText: "Le site héberge les fichiers de ces quatre familles de caractères. Chaque lien donne accès au texte de la licence applicable.",
    fonts: [
        { name: "Inter", credit: "© 2016 The Inter Project Authors", license: openFontLicense, url: "/assets/fonts/inter/LICENSE.txt" },
        { name: "JetBrains Mono", credit: "© 2020 The JetBrains Mono Project Authors", license: openFontLicense, url: "/assets/fonts/jetbrains-mono/LICENSE.txt" },
        { name: "IBM Plex Sans", credit: "© 2017, 2018 IBM Corp.", license: openFontLicense, url: "/assets/fonts/ibm-plex-sans/LICENSE.txt" },
        { name: "Syncopate", credit: "© 2010 Brian J. Bonislawsky DBA Astigmatic (AOETI)", license: "Apache License 2.0", url: "/assets/fonts/syncopate/LICENSE.txt" },
    ],
};
