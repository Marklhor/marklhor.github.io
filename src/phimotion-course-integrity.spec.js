// @vitest-environment node
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vitest";
import { verifyCourse } from "../course-source.js";

test("the active PhiMotion release includes the pinned engine and contact sources", () => {
    const { manifest, sources } = verifyCourse();
    const release = JSON.parse(manifest);
    expect(release.version).toBe("0.1.0-rc.1");
    expect(release.tag).toBe("v0.1.0-rc.1");
    expect(release.commit).toBe("a731a59d94fe24aff232b419281f2ec9673efce9");
    expect(sources.size).toBe(29);
    expect(sources.has("examples/contact-charge/contact-response.js")).toBe(true);
    expect(sources.has("src/texture.js")).toBe(true);
});

test("the archived PhiMotion distribution matches the active sources", () => {
    const release = new URL("../docs/vendor-releases/phimotion/0.1.0-rc.1/", import.meta.url);
    const hash = data => createHash("sha256").update(data).digest("hex");
    const read = suffix => readFileSync(new URL("PhiMotion-0.1.0-rc.1" + suffix, release));
    expect(hash(read("-projet-complet.zip"))).toBe("a1ebef86380a217fcc6c613e20f631eeb2a87a9ff9bce32b257472f7598ed57a");
    expect(hash(read("-manifest.json"))).toBe("c099715e78a95da5a982593bb687684f8cd143e3429eae984a840995b14cfc8d");
    expect(hash(read("-SHA256.txt"))).toBe("95cb4e781d4bf7a3b46d27f57830d12f450c3b9148cd8b833cfaf22c955703fa");
    const archive = JSON.parse(read("-manifest.json"));
    const active = JSON.parse(verifyCourse().manifest);
    expect(archive.commit).toBe(active.commit);
    for (const [file, digest] of Object.entries(active.sha256)) expect(archive.sha256[file]).toBe(digest);
    for (const line of read("-SHA256.txt").toString().trim().split(/\r?\n/)) {
        const [expected, name] = line.split("  ");
        const prefix = "PhiMotion-0.1.0-rc.1";
        expect(name.startsWith(prefix)).toBe(true);
        const suffix = name.slice(prefix.length);
        expect([".tgz", ".zip", "-projet-complet.zip", "-manifest.json"]).toContain(suffix);
        expect(hash(read(suffix))).toBe(expected);
    }
});

test.each(["src/render.js", "manifest.json", "src/unexpected.js"])(
    "rejects a changed or unexpected active release file %s", file => {
        const folder = mkdtempSync(join(tmpdir(), "pn-course-integrity-"));
        try {
            cpSync(new URL("../vendor/phimotion-course/", import.meta.url), folder, { recursive: true });
            writeFileSync(join(folder, file), "changed");
            expect(() => verifyCourse(pathToFileURL(folder + sep))).toThrow(/PhiMotion course/);
        } finally {
            rmSync(folder, { recursive: true, force: true });
        }
    },
);
