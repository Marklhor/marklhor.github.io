// @vitest-environment node
import { test, expect } from "vitest";
import { cpSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { verifyMotion } from "../motion-source.js";

test("the pinned release matches all covered files", () => {
  expect(verifyMotion().sources.size).toBe(5);
});

test.each(["src/render.js", "LICENSE", "src/extra.js", "metadata.json"])(
  "fail closed on changed %s",
  (file) => {
    const path = mkdtempSync(join(tmpdir(), "pn-phimotion-"));
    try {
      cpSync(new URL("../vendor/phimotion/", import.meta.url), path, { recursive: true });
      writeFileSync(join(path, file), "{}");
      expect(() => verifyMotion(pathToFileURL(path + sep))).toThrow(/PhiMotion/);
    } finally {
      rmSync(path, { recursive: true, force: true });
    }
  },
);
