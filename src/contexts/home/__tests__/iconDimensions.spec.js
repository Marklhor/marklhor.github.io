import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { techIcons } from "../domain/home.content";

function dimensions(xml, path) {
  const root = new DOMParser().parseFromString(xml, "image/svg+xml").documentElement;
  expect(root.localName, path).toBe("svg");
  expect(root.namespaceURI, path).toBe("http://www.w3.org/2000/svg");

  // A viewBox alone can give Firefox a distorted Canvas texture.
  const [width, height] = ["width", "height"].map((name) => {
    const value = root.getAttribute(name)?.trim() ?? "";
    expect(value, path + " " + name).toMatch(/^(?:\d+(?:\.\d+)?|\.\d+)(?:px)?$/);
    const size = Number.parseFloat(value);
    expect(Number.isFinite(size) && size > 0, path + " " + name).toBe(true);
    return size;
  });
  const box = (root.getAttribute("viewBox") ?? "").trim().split(/\s*,\s*|\s+/).map(Number);
  expect(box, path).toHaveLength(4);
  expect(box.every(Number.isFinite), path).toBe(true);
  expect(box[2], path).toBeGreaterThan(0);
  expect(box[3], path).toBeGreaterThan(0);
  expect(width / height, path + " aspect ratio").toBeCloseTo(box[2] / box[3], 8);
  return { width, height, box };
}

function readIcon(path) {
  expect(path).toMatch(/^\/assets\/img\/[\w-]+\.svg$/);
  const xml = readFileSync("public" + path, "utf8");
  return dimensions(xml, path);
}

describe("PhiMotion SVG dimensions", () => {
  it.each(techIcons)("$src has stable geometry across themes", ({ src, lightSrc }) => {
    const original = readIcon(src);
    if (lightSrc) expect(readIcon(lightSrc), lightSrc).toEqual(original);
  });

  it.each([
    'viewBox="0 0 64 64"',
    'width="64" viewBox="0 0 64 64"',
    'width="100%" height="64" viewBox="0 0 64 64"',
    'width="0" height="64" viewBox="0 0 64 64"',
    'width="64" height="64" viewBox="0 0 128 64"',
    'width="64" height="64" viewBox="0 0 0 0"',
    'width="64" height="64" viewBox="0 0 NaN 64"',
  ])("rejects invalid sizing %s", (attrs) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" ' + attrs + '/>';
    expect(() => dimensions(svg, "fixture.svg")).toThrow();
  });
});
