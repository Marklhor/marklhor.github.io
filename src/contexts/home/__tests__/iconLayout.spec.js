import { describe, it, expect } from "vitest";
import { iconLayout } from "../domain/iconLayout";
import { techIcons } from "../domain/home.content";

describe("Responsive icon pool", () => {
  it("uses unique local SVGs", () => {
    expect(new Set(techIcons.map((icon) => icon.src)).size).toBe(
      techIcons.length,
    );
    for (const icon of techIcons)
      expect(icon.src).toMatch(/^\/assets\/img\/[\w-]+\.svg$/);
  });
  it("keeps 40 unique icons including 14 theme-specific variants", () => {
    expect(techIcons).toHaveLength(40);
    const themed = techIcons.filter((icon) => icon.lightSrc);
    expect(themed).toHaveLength(14);
    for (const { src, lightSrc } of themed)
      expect(lightSrc).toBe(src.replace(".svg", "-light.svg"));
    expect(iconLayout(1920, techIcons.length)).toEqual({ columns: 19, visible: 19 });
  });
  it("keeps a reserve and always uses one row", () => {
    for (let width = 240; width <= 2000; width += 7) {
      const { columns, visible } = iconLayout(width, techIcons.length);
      expect(visible).toBeLessThan(techIcons.length);
      expect(visible).toBe(columns);
      expect(width / columns).toBeGreaterThanOrEqual(42);
    }
  });
  it("packs more icons into the available width", () => {
    expect(iconLayout(335, 20)).toEqual({ columns: 7, visible: 7 });
    expect(iconLayout(625, 20)).toEqual({ columns: 14, visible: 14 });
    expect(iconLayout(1200, 20)).toEqual({ columns: 19, visible: 19 });
  });
});
