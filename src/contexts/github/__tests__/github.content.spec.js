import { describe, expect, it } from "vitest";
import {
    catalogue, filterRepositories, githubAccounts, githubDomains, makeRepository, repositories,
} from "../domain/github.content.js";
import { routes } from "../index.js";
import { isHiddenRepository } from "../domain/repositoryVisibility.js";

describe("catalogue public GitHub", () => {
    it("écarte Makivia même lors d’une nouvelle synchronisation", () => {
        for (const { id } of githubAccounts) {
            expect(isHiddenRepository(id, "MaKiViA")).toBe(true);
            expect(isHiddenRepository(id, "Cours")).toBe(false);
        }
        expect(catalogue.some(repo => /makivia/i.test(repo.id))).toBe(false);
    });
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
        expect(repositories.some(repo => repo.id === "Marklhor/PhiMotion")).toBe(false);
        const motion = filterRepositories(catalogue, { domain: "animation", account: "Marklhor", search: "PHIMOTION" });
        expect(motion.map((repo) => repo.id)).toEqual(["Marklhor/PhiMotion"]);
        expect(filterRepositories(repositories, { domain: "pedagogie", search: "pédagogie" }).length).toBeGreaterThan(0);
        expect(filterRepositories(repositories, { search: "un-depot-inexistant-zzzz" })).toEqual([]);
    });

    it("exclut le rapport de stage et fournit les archives de la bonne branche", () => {
        expect(repositories.some(repo => /rapportstage2024/i.test(repo.name))).toBe(false);
        const example = makeRepository({ owner: "Marklhor", name: "nouveau", branch: "release/1", fork: false, archived: false });
        expect(example.domain).toBe("autres");
        expect(example.zipUrl).toBe("https://github.com/Marklhor/nouveau/archive/refs/heads/release/1.zip");
    });

    it("ouvre un dépôt sélectionné même s’il s’agit d’un fork", () => {
        const fork = repositories.find((repo) => repo.fork);
        expect(filterRepositories(repositories, { project: fork.id })).toEqual([fork]);
    });
});
