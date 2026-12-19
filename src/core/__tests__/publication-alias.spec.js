import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { publicationAlias } from "../../../publication-alias.js";

let output;
afterEach(() => {
    if (output) rmSync(output, { recursive: true, force: true });
    output = undefined;
});

describe("adresse supplémentaire de publication", () => {
    it("conserve la page racine et copie son HTML sous patricknardi", () => {
        output = mkdtempSync(join(tmpdir(), "pn-alias-"));
        const html = '<!doctype html><script type="module" src="/assets/site.js"></script>';
        writeFileSync(join(output, "index.html"), html);
        publicationAlias().writeBundle({ dir: output });
        expect(readFileSync(join(output, "index.html"), "utf8")).toBe(html);
        expect(readFileSync(join(output, "patricknardi", "index.html"), "utf8")).toBe(html);
    });
});
