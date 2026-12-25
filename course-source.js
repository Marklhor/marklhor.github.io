import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { contentSecurityPolicy } from "./security-policy.js";

const root = new URL("./vendor/phimotion-course/", import.meta.url);
// Recalculate this pin only after checking the release against an independent source.
export const courseManifestSha256 = "3dd87c9f321591924c3e813b01750e7dd8eeb65b06b59dc8d41bed0758a6e989";
const allowed = /^(LICENSE|benchmarks\/geometry\.js|(?:src|examples\/contact-charge)\/[\w-]+\.m?js)$/;
const digest = text => createHash("sha256").update(text).digest("hex");
const read = (root, file) => readFileSync(new URL(file, root), "utf8").replaceAll("\r\n", "\n");

function inventory(directory, prefix = "") {
    const files = [];
    for (const name of readdirSync(directory)) {
        const path = prefix + name;
        const encoded = encodeURIComponent(name);
        const url = new URL(encoded, directory);
        const stat = lstatSync(url);
        if (stat.isDirectory()) files.push(...inventory(new URL(encoded + "/", directory), path + "/"));
        else if (stat.isFile()) files.push(path);
        else throw Error("Invalid PhiMotion course entry: " + path);
    }
    return files;
}

export function verifyCourse(directory = root) {
    const manifest = read(directory, "manifest.json");
    if (digest(manifest) !== courseManifestSha256) throw Error("PhiMotion course manifest mismatch");
    const { sha256 } = JSON.parse(manifest);
    const expected = Object.keys(sha256);
    const actual = inventory(directory);
    if (actual.length !== expected.length + 1 || actual.some(file => file !== "manifest.json" && !Object.hasOwn(sha256, file)))
        throw Error("Unexpected or missing PhiMotion course file");
    const sources = new Map();
    for (const file of expected) {
        if (!allowed.test(file)) throw Error("Unexpected course file: " + file);
        const source = read(directory, file);
        if (digest(source) !== sha256[file]) throw Error("PhiMotion course source mismatch: " + file);
        sources.set(file, source);
    }
    return { manifest, sources };
}

// Publish the exact, verified MPL sources used by the site.
export function courseSource() {
    return {
        name: "pn-course-source",
        apply: "build",
        buildStart() { verifyCourse(); },
        generateBundle() {
            const { manifest, sources } = verifyCourse();
            const head = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}"><meta name="referrer" content="strict-origin-when-cross-origin">`;
            // Keep the previous public source URL useful without shipping a second engine.
            this.emitFile({
                type: "asset",
                fileName: "phimotion/index.html",
                source: head + '<meta http-equiv="refresh" content="0;url=course/"><title>PhiMotion</title><a href="course/">Sources de PhiMotion</a></html>',
            });
            const links = [];
            for (const [file, source] of sources) {
                links.push('<li><a href="' + file + '.txt">' + file + '</a></li>');
                this.emitFile({ type: "asset", fileName: "phimotion/course/" + file + ".txt", source });
            }
            this.emitFile({
                type: "asset",
                fileName: "phimotion/course/index.html",
                source: head + '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Sources de PhiMotion</title><h1>PhiMotion · MPL 2.0</h1><a href="manifest.json">Provenance et empreintes SHA-256</a><ul>' + links.join("") + '</ul></html>',
            });
            this.emitFile({ type: "asset", fileName: "phimotion/course/manifest.json", source: manifest });
        },
    };
}
