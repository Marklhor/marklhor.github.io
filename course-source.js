import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const root = new URL("./vendor/phimotion-course/", import.meta.url);
const read = file => readFileSync(new URL(file, root), "utf8").replaceAll("\r\n","\n");

// Bundle the matching MPL sources with the site, for the Home, Sommaire, Fibonacci, course and footer.
export function courseSource() {
    return {
        name: "pn-course-source",
        apply: "build",
        generateBundle() {
            const manifest = read("manifest.json");
            const { sha256 } = JSON.parse(manifest);
            const links = [];
            for (const [file, hash] of Object.entries(sha256)) {
                if (!/^(LICENSE|(?:src|examples\/contact-charge)\/[\w-]+\.m?js)$/.test(file))
                    throw Error("Unexpected course file");
                links.push('<li><a href="' + file + '.txt">' + file + '</a></li>');
                const source = read(file);
                if (createHash("sha256").update(source).digest("hex") !== hash)
                    throw Error("Course source mismatch: " + file);
                this.emitFile({ type: "asset", fileName: "phimotion/course/" + file + ".txt", source });
            }
            this.emitFile({
                type: "asset",
                fileName: "phimotion/course/index.html",
                source: '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sources de PhiMotion</title><h1>PhiMotion · MPL 2.0</h1><a href="manifest.json">Provenance et empreintes SHA-256</a><ul>' + links.join("") + '</ul></html>',
            });
            this.emitFile({ type: "asset", fileName: "phimotion/course/manifest.json", source: manifest });
        },
    };
}
