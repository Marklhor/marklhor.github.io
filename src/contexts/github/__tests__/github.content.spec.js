import { describe, expect, it } from "vitest";
import {
    filterRepositories, githubAccounts, githubDomains, makeRepository, repositories,
} from "../domain/github.content.js";
import { routes } from "../index.js";

describe("catalogue public GitHub", () => {
    it("déclare sa route et les espaces et domaines des dépôts", () => {
        expect(routes[0]).toMatchObject({ path: "/github", name: "github" });
        expect(typeof routes[0].component).toBe("function");
        expect(new Set(repositories.map((repo) => repo.id)).size).toBe(repositories.length);
        for (const repo of repositories) {
            expect(githubAccounts.some((account) => account.id === repo.owner)).toBe(true);
            expect(githubDomains.some((domain) => domain.id === repo.domain)).toBe(true);
            expect(repo.url).toMatch(/^https:\/\/github\.com\//);
            expect(repo.zipUrl).toContain("/archive/refs/heads/");
        }
    });

    it("filtre ensemble domaine, propriétaire, recherche accentuée et forks", () => {
        const all = filterRepositories(repositories, { includeForks: true });
        const initial = filterRepositories(repositories);
        expect(all.length).toBeGreaterThan(initial.length);
        expect(initial.every((repo) => !repo.fork)).toBe(true);
        const motion = filterRepositories(repositories, { domain: "animation", account: "Marklhor", search: "PHIMOTION" });
        expect(motion.map((repo) => repo.id)).toEqual(["Marklhor/PhiMotion"]);
        expect(filterRepositories(repositories, { domain: "pedagogie", search: "pédagogie" }).length).toBeGreaterThan(0);
        expect(filterRepositories(repositories, { search: "un-depot-inexistant-zzzz" })).toEqual([]);
    });

    it("fournit les archives de la bonne branche et les rapports associés uniquement", () => {
        const report = repositories.find((repo) => repo.id === "patrickNardiDev/RapportStage2024_Ntico_ClientVueJS_ServeurJavaSpringBoot");
        expect(report.reportUrl).toMatch(/\/raw\/refs\/heads\/main\/.+\.pdf$/);
        expect(repositories.find((repo) => repo.id === "Marklhor/PhiMotion").reportUrl).toBeNull();
        const example = makeRepository({ owner: "Marklhor", name: "nouveau", branch: "release/1", fork: false, archived: false });
        expect(example.domain).toBe("autres");
        expect(example.zipUrl).toBe("https://github.com/Marklhor/nouveau/archive/refs/heads/release/1.zip");
    });

    it("ouvre un dépôt sélectionné même s’il s’agit d’un fork", () => {
        const fork = repositories.find((repo) => repo.fork);
        expect(filterRepositories(repositories, { project: fork.id })).toEqual([fork]);
    });
});
