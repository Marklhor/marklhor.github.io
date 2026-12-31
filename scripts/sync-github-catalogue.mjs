import { writeFile, rename, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { isHiddenRepository } from "../src/contexts/github/domain/repositoryVisibility.js";

// Exécution explicite uniquement. Le site et la compilation fonctionnent hors ligne.
const spaces = [
    { owner: "Marklhor", endpoint: "users/Marklhor" },
    { owner: "TimmyWeatherhead", endpoint: "users/TimmyWeatherhead" },
];
const destination = fileURLToPath(new URL("../src/contexts/github/domain/github.repositories.json", import.meta.url));
const temporary = destination + ".tmp";

async function readSpace({ owner, endpoint }) {
    const repositories = [];
    for (let page = 1; page <= 100; page++) {
        const response = await fetch("https://api.github.com/" + endpoint + "/repos?per_page=100&page=" + page, {
            headers: { Accept: "application/vnd.github+json", "User-Agent": "PN-public-catalogue" },
            signal: AbortSignal.timeout(30000),
        });
        if (!response.ok) throw new Error("GitHub " + response.status + " pour " + owner);
        const items = await response.json();
        if (!Array.isArray(items)) throw new Error("Réponse GitHub inattendue pour " + owner);
        for (const item of items) {
            if (item.private || item.visibility !== "public") continue;
            // Seul le dépôt de référence Marklhor/PhiMotion a une fiche.
            if (owner !== "Marklhor" && /^PhiMotion$/i.test(item.name)) continue;
            if (/^RapportStage2024_/i.test(item.name)) continue;
            if (owner === "TimmyWeatherhead" && /^jeu-biomecanique$/i.test(item.name)) continue;
            if (isHiddenRepository(owner, item.name)) continue;
            if (!/^[A-Za-z0-9._-]+$/.test(item.name) || typeof item.default_branch !== "string"
                || !item.default_branch || item.owner?.login?.toLowerCase() !== owner.toLowerCase()) {
                throw new Error("Métadonnées de dépôt invalides pour " + owner);
            }
            repositories.push({
                owner, name: item.name, branch: item.default_branch,
                fork: Boolean(item.fork), archived: Boolean(item.archived),
                language: item.language || null,
            });
        }
        if (items.length < 100) return repositories;
    }
    throw new Error("Limite de pagination atteinte pour " + owner);
}

try {
    const repositories = (await Promise.all(spaces.map(readSpace))).flat();
    repositories.sort((a, b) => a.owner.localeCompare(b.owner) || a.name.localeCompare(b.name));
    await writeFile(temporary, JSON.stringify(repositories, null, 2) + "\n", "utf8");
    await rename(temporary, destination);
    console.log("Catalogue public actualisé · " + repositories.length + " dépôts");
} catch (error) {
    await rm(temporary, { force: true });
    console.error("Catalogue inchangé · " + error.message);
    process.exitCode = 1;
}
