import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readPublication } from "nouveautes/publication";
import { news } from "../src/core/domain/news.content.js";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { contentSecurityPolicy } from "../security-policy.js";

// Mettre à jour chaque empreinte uniquement après relecture du PDF public.
const documents = new Map([
    ["cv/Patrick-Nardi-CV.pdf", "664da8b038277171e407bbf2b8790ab78d10045ba2c894e487a0ea972e272472"],
    ["rapports/2isa-jalon-1.pdf", "da8cdf36968b5e9eadff4cdbc250eafdc0fafc448deb32d9de496be26d8f1842"],
    ["rapports/2isa-jalon-2.pdf", "168034b27166dac33d8c28ba2860c6920262019552bd15b00e9afc6e263d667c"],
    ["rapports/stage-ntico-2024-v3-1.pdf", "c9ed493e92077a91e203705d47d249fda9876b64a73e1ea52756eda5b932f2cc"],
]);
const pages = new Set(["index.html", "patricknardi/index.html", "phimotion/index.html", "phimotion/course/index.html"]);
const root = resolve(process.argv[2] || "dist");
const publication = JSON.parse(readFileSync(join(root, "version.json"), "utf8"));
assert.deepEqual(readPublication(publication), publication, "Format de publication inattendu");
assert.ok(Number.isSafeInteger(publication.version) && publication.version > 0);
assert.equal(publication.app, news.app);
assert.deepEqual(publication.items, news.items.map(({ id, type, title, revision }) => ({ id, type, title, revision })));
const shownVersions = [];
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    assert.doesNotMatch(entry.name, /^(MethodPage|MissionPage)-/, "Atelier réservé au développement local");
    const file = join(entry.parentPath, entry.name);
    const name = relative(root, file).split(sep).join("/");
    if (!entry.isFile()) throw Error("Entrée inattendue : " + name);
    if (/\.pdf$/i.test(name)) {
        const digest = createHash("sha256").update(readFileSync(file)).digest("hex");
        if (documents.get(name) !== digest) throw Error("PDF nouveau ou modifié à vérifier : " + name);
        documents.delete(name);
    }
    if (!/\.(?:html?|m?js|json|map)$/i.test(name)) continue;
    const text = readFileSync(file, "utf8");
    if (name.endsWith(".js") && text.includes("/version.json")) {
        // Le minificateur peut écrire l’horodatage en hexadécimal.
        for (const match of text.matchAll(/\bshown:\s*([\dxabcdef.+-]+)\s*,\s*publicationUrl:/gi)) {
            shownVersions.push(Number(match[1]));
        }
    }
    if (/jeu[- ]biom[ée]canique/i.test(text)) throw Error("Projet exclu du catalogue : " + name);
    if (/\.html?$/i.test(name)) {
        // Vite encode les apostrophes des attributs HTML.
        const policy = text.replaceAll("&#39;", "'").indexOf(`<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}"`);
        const script = text.search(/<script\b/i);
        if (policy < 0 || (script >= 0 && script < policy)) throw Error("Politique absente ou tardive : " + name);
        pages.delete(name);
    }
}
if (documents.size || pages.size) throw Error("Fichiers manquants : " + [...documents.keys(), ...pages].join(", "));
assert.deepEqual(shownVersions, [publication.version], "Version de la feuille absente du code compilé ou différente de version.json");
console.log("Documents, politique HTML et catalogue vérifiés.");
