// @vitest-environment node
import { existsSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vitest";
import { verifyCourse } from "../course-source.js";

test("the active PhiMotion release includes the pinned engine and contact sources", () => {
    const { manifest, sources } = verifyCourse();
    const release = JSON.parse(manifest);
    expect(release.version).toBe("0.1.0-rc.1+git.2e2f083");
    expect(release.commit).toBe("2e2f083fdbfb0023b9432922129d843889c8b72a");
    expect(sources.size).toBe(32);
    expect(sources.has("src/surfaces.js")).toBe(true);
    expect(sources.has("src/performance.js")).toBe(true);
    expect(sources.has("examples/contact-charge/contact-response.js")).toBe(true);
    expect(sources.has("src/texture.js")).toBe(true);
});

test("the portfolio ships one PhiMotion source and the selected impact profile", async () => {
    const { createSceneOptions, presets } = await import("../vendor/phimotion-course/examples/contact-charge/settings.js");
    const profile = JSON.parse(readFileSync(new URL("./contexts/about/domain/PhiMotion-impacts.json", import.meta.url)));
    expect(createSceneOptions(profile)).toEqual(profile);
    expect(profile).toEqual(presets[0]);
    expect(profile.speedPercent).toBe(56);
    expect(existsSync(new URL("../vendor/phimotion/", import.meta.url))).toBe(false);
});

test.each(["LICENSE", "src/surfaces.js", "src/render.js", "manifest.json", "src/unexpected.js"])(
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
