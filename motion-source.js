import { createHash } from "node:crypto";
import { deepStrictEqual } from "node:assert";
import { readFileSync, readdirSync, lstatSync } from "node:fs";

const vendor = new URL("./vendor/phimotion/", import.meta.url);
const files = ["LICENSE", "src/index.js", "src/domain.js", "src/cloud.js", "src/render.js"];

// Compare against the independently pinned release before bundling and exporting.
export function verifyMotion(root = vendor) {
  function read(name) {
    const url = new URL(name, root);
    if (!lstatSync(url).isFile()) throw new Error("Invalid PhiMotion file: " + name);
    return readFileSync(url);
  }
  const src = new URL("src/", root);
  if (!lstatSync(src).isDirectory()) throw new Error("Invalid PhiMotion src");
  deepStrictEqual(
    readdirSync(src).sort(),
    files.slice(1).map((file) => file.slice(4)).sort(),
    "Unexpected or missing PhiMotion source",
  );
  const metadata = JSON.parse(read("metadata.json"));
  const reference = JSON.parse(read("integrity.json"));
  const sources = new Map();
  const sha256 = {};
  for (const file of files) {
    const source = read(file);
    sha256[file] = createHash("sha256").update(source).digest("hex");
    if (sha256[file] !== reference.sha256?.[file])
      throw new Error("PhiMotion integrity mismatch: " + file);
    sources.set(file, source);
  }
  deepStrictEqual({ ...metadata, sha256 }, reference, "PhiMotion release mismatch");
  return { metadata, sha256, sources };
}

// Ship the exact covered source with the compiled site.
export function motionSource() {
  return {
    name: "phimotion-source",
    apply: "build",
    buildStart() {
      verifyMotion();
    },
    generateBundle() {
      const { metadata, sha256, sources } = verifyMotion();
      for (const [file, source] of sources) {
        this.emitFile({
          type: "asset",
          fileName: "phimotion/" + file + ".txt",
          source,
        });
      }
      this.emitFile({
        type: "asset",
        fileName: "phimotion/manifest.json",
        source: JSON.stringify({ ...metadata, sha256 }, null, 2),
      });
      this.emitFile({
        type: "asset",
        fileName: "phimotion/index.html",
        source:
          '<!doctype html><meta charset="utf-8"><title>PhiMotion · MPL 2.0</title><h1>PhiMotion · MPL 2.0</h1><a href="LICENSE.txt">Licence</a> · <a href="src/index.js.txt">Controller</a> · <a href="src/domain.js.txt">Domain</a> · <a href="src/render.js.txt">Renderer</a> · <a href="src/cloud.js.txt">Cloud</a> · <a href="manifest.json">SHA-256</a>',
      });
    },
  };
}
