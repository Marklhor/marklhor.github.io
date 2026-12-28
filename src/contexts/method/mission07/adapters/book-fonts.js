const faces = [
    ["Syncopate", "syncopate", "Syncopate-Regular.ttf", "400"],
    ["JetBrains Mono", "jetbrains-mono", "jetbrains-mono-latin.woff2", "100 800"],
    ["Inter", "inter", "inter-latin.woff2", "100 900"]
];

function dataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

async function embeddedFace([family, folder, file, weight]) {
    const base = import.meta.env.BASE_URL + "assets/fonts/" + folder + "/";
    const [font, license] = await Promise.all([fetch(base + file), fetch(base + "LICENSE.txt")]);
    if (!font.ok || !license.ok) return "";
    const source = await dataUrl(await font.blob());
    const notice = (await license.text()).replaceAll("*/", "* /").replaceAll("<", "&lt;");
    return "/* " + notice + " */\n@font-face{font-family:'" + family + "';font-weight:" + weight + ";src:url(" + source + ")}";
}

// Une police indisponible ne doit pas empêcher le téléchargement du carnet.
export async function bookFonts() {
    const styles = await Promise.allSettled(faces.map(embeddedFace));
    return styles.filter(item => item.status === "fulfilled").map(item => item.value).join("\n");
}
