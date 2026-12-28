// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { normalize, dirname, join } from "node:path/posix";
import { parse, babelParse } from "vue/compiler-sfc";

const files = readdirSync("src", { recursive: true })
    .map((name) => "src/" + name.replaceAll("\\", "/"))
    .filter((file) => /\.(js|vue)$/.test(file) && !file.includes("__tests__") && !file.endsWith(".spec.js"));
const source = (file) => readFileSync(file, "utf8");
describe("Contrats de modules", () => {
    it("garde les phrases des ateliers et du carnet dans le domaine", () => {
        const issues = [];
        for (const file of files.filter((path) =>
            /^src\/contexts\/method\/(ui|application|adapters)\/.*\.js$/.test(path),
        )) {
            const { tokens } = babelParse(source(file), { sourceType: "module", tokens: true });
            for (const { type, value, loc } of tokens) {
                if (!["string", "template"].includes(type.label)) continue;
                // Les noms de champs PDF comme /Marked true appartiennent au format.
                const text = value.replace(/\/[A-Za-z]+\s+(true|false)\b/g, "");
                if (/[À-ÖØ-öø-ÿ]|\b[A-Z][a-z]+ [a-z]{3,}|\/(Title|Author|Contents) \([A-Za-z]/.test(text))
                    issues.push([file, loc.start.line, value.slice(0, 40)]);
            }
        }
        expect(issues).toEqual([]);
    });
    it("respecte les API publiques et garde le domaine indépendant de Vue", () => {
        const issues = [];
        for (const file of files) {
            const owner = file.split("/")[2];
            for (const [, name] of source(file).matchAll(
                /(?:\bfrom\s+|\bimport\s*\(?\s*)["']([^"']+)["']/g,
            )) {
                const target = name.startsWith(".") ? normalize(join(dirname(file), name)) : name;
                const provider = target.split("/")[2];
                if (
                    file.includes("/domain/") &&
                    (/^(vue|vue-router)$/.test(name) ||
                        target.includes("/ui/") ||
                        target.includes("/adapters/"))
                )
                    issues.push([file, target]);
                if (file.startsWith("src/core/") && target.startsWith("src/contexts/"))
                    issues.push([file, target]);
                if (
                    file.startsWith("src/contexts/") &&
                    target.startsWith("src/contexts/") &&
                    owner !== provider
                )
                    issues.push([file, target]);
                if (!file.startsWith("src/core/") && /^src\/core\/(ui|domain)\/(?!index\.js$)/.test(target))
                    issues.push([file, target]);
                if (file.startsWith("src/app/") && /^src\/contexts\/[^/]+\/(?!index\.js$)/.test(target))
                    issues.push([file, target]);
            }
        }
        expect(issues).toEqual([]);
    });
    it("référence les huit routes publiques dans le contrôle du premier écran", () => {
        const paths = files
            .filter((f) => /^src\/contexts\/[^/]+\/index\.js$/.test(f))
            .flatMap((f) =>
                Array.from(source(f).matchAll(/path:\s*["']\/([^"']*)["']/g), (match) => match[1]),
            );
        expect(paths).toHaveLength(8);
        const script = source("check-first-screen.mjs");
        for (const route of paths) expect(script).toContain(JSON.stringify(route));
    });
    it("place les libellés de Ma méthode dans le domaine", () => {
        const literals = [];
        function walk(node) {
            if (node.type === 2 && /[a-zÀ-ÿ]{3}/i.test(node.content))
                literals.push(node.content.slice(0, 40));
            for (const p of node.props || [])
                if (["title", "placeholder", "aria-label"].includes(p.name) && p.value?.content)
                    literals.push(p.value.content);
            for (const child of node.children || []) walk(child);
        }
        for (const file of files.filter((f) => f.startsWith("src/contexts/method/") && f.endsWith(".vue"))) {
            const component = parse(source(file)).descriptor;
            if (component.template) walk(component.template.ast);
        }
        expect(literals).toEqual([]);
    });
});
