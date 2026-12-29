export const installation = {
    title: "Installer Marklhor",
    browser: "Appareil et navigateur",
    close: "Fermer l’aide",
    copy: "Copier le lien",
    copied: "Lien copié",
    manual: "Sélectionnez le lien pour le copier manuellement.",
    online: "Une connexion Internet reste nécessaire pour consulter le portfolio.",
    guides: {
        android: {
            label: "Android",
            steps: [
                "Ouvrez le menu du navigateur et cherchez « Ajouter à l’écran d’accueil ». Dans DuckDuckGo, ce menu se trouve près de la barre d’adresse.",
                "Si vous voyez « Installer », confirmez. Un simple raccourci peut rouvrir le site dans un onglet.",
                "Pas d’option pour installer ? Copiez le lien, ouvrez-le dans Chrome ou Edge et cherchez « Installer l’application » dans le menu du portfolio."
            ]
        },
        ios: {
            label: "iPhone et iPad · Safari",
            steps: [
                "Ouvrez cette page dans Safari. Au besoin, copiez le lien ci-dessous.",
                "Touchez « Partager », puis « Sur l’écran d’accueil » ou « Ajouter à l’écran d’accueil ». Faites défiler les actions si nécessaire.",
                "Activez « Ouvrir comme app web » si ce choix apparaît, puis touchez « Ajouter »."
            ]
        },
        mac: {
            label: "Mac · Safari",
            steps: [
                "Ouvrez le portfolio dans Safari.",
                "Dans le menu « Fichier », choisissez « Ajouter au Dock ». Vous pouvez aussi passer par « Partager ».",
                "Confirmez avec « Ajouter ». Si cette option est absente, essayez une version récente de Safari, Chrome ou Edge."
            ]
        },
        desktop: {
            label: "Ordinateur",
            steps: [
                "Ouvrez le portfolio dans une fenêtre normale de Chrome ou Edge.",
                "Cherchez l’icône d’installation dans la barre d’adresse ou la rubrique « Applications » du menu du navigateur.",
                "Choisissez l’installation et confirmez. Si l’option manque, vérifiez si Marklhor figure déjà parmi vos applications."
            ]
        }
    }
};

// Le navigateur suggère uniquement le guide. L’installation dépend de son invitation native.
export function suggestedGuide({ userAgent, maxTouchPoints }) {
    if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)) return "ios";
    if (/Android|DuckDuckGo\/.*Mobile/i.test(userAgent)) return "android";
    if (/Macintosh.*Version\/.*Safari\//i.test(userAgent) && !/Chrome|Chromium|Edg\//i.test(userAgent)) return "mac";
    return "desktop";
}
