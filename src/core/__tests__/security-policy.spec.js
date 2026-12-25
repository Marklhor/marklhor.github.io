import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { contentSecurityPolicy, productionSecurityPolicy, securityHeaders } from "../../../security-policy.js";

describe("politique de sécurité du site statique", () => {
    it("réserve la politique stricte au build et limite les scripts à la même origine", () => {
        const plugin = productionSecurityPolicy();
        expect(plugin.apply).toBe("build");
        const [meta] = plugin.transformIndexHtml.handler();
        expect(meta.attrs.content).toBe(contentSecurityPolicy);
        expect(contentSecurityPolicy).toContain("script-src 'self'");
        expect(contentSecurityPolicy).not.toContain("unsafe-eval");
        expect(contentSecurityPolicy).not.toContain("unsafe-inline");
        expect(contentSecurityPolicy).toContain("style-src 'self'");
        expect(contentSecurityPolicy).toContain("style-src-elem 'self'");
        expect(contentSecurityPolicy).toContain("object-src 'none'");
        expect(contentSecurityPolicy).not.toContain("frame-ancestors");
    });

    it("réserve la protection des cadres aux en-têtes HTTP", () => {
        expect(securityHeaders["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
        expect(securityHeaders["X-Content-Type-Options"]).toBe("nosniff");
        expect(securityHeaders["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    });

    it("applique un thème valide même si le stockage est indisponible", () => {
        const script = readFileSync(resolve(process.cwd(), "public/theme-init.js"), "utf8");
        const document = { documentElement: { dataset: {} } };
        runInNewContext(script, {
            document,
            localStorage: { getItem() { throw new Error("storage unavailable"); } },
        });
        expect(document.documentElement.dataset.theme).toBe("dark");
        runInNewContext(script, {
            document,
            localStorage: { getItem() { return "light"; } },
        });
        expect(document.documentElement.dataset.theme).toBe("light");
        runInNewContext(script, {
            document,
            localStorage: { getItem() { return "unexpected"; } },
        });
        expect(document.documentElement.dataset.theme).toBe("dark");
    });
});
