import { describe, expect, it } from "vitest";
import { arcLengthAtY, buildFlowGeometry, firstLineCenter, markerCenterOutsideCard } from "../ui/composables/flowGeometry";

describe("géométrie du parcours serpentin", () => {
    it("sépare le bord du repère de la carte des deux côtés", () => {
        expect(markerCenterOutsideCard(100, 400, 24, 16, true)).toBe(72);
        expect(markerCenterOutsideCard(100, 400, 24, 16, false)).toBe(528);
    });
    it("centre le repère sur la première ligne, en excluant la date", () => {
        expect(firstLineCenter(100, 84, 36)).toBe(118);
        expect(firstLineCenter(100, 20, 36)).toBe(110);
        expect(firstLineCenter(100, 20, NaN)).toBe(110);
    });
    it("gère un parcours vide et prolonge le dernier repère", () => {
        expect(buildFlowGeometry([])).toEqual({ path: "", samples: [], length: 0 });
        const flow = buildFlowGeometry([{ x: 10, y: 20 }]);
        expect(flow.path).toBe("M 10 20 L 10 140");
        expect(flow.length).toBe(120);
        expect(arcLengthAtY(flow.samples, 80)).toBe(60);
    });

    it("conserve une progression continue et symétrique sur une courbe", () => {
        const flow = buildFlowGeometry([{ x: 0, y: 0 }, { x: 800, y: 400 }]);
        expect(flow.path).toMatch(/^M 0 0 C /);
        expect(flow.path).toMatch(/800 400 L 800 520$/);
        expect(arcLengthAtY(flow.samples, -1)).toBe(0);
        expect(arcLengthAtY(flow.samples, 200)).toBeCloseTo((flow.length - 120) / 2, 5);
        expect(arcLengthAtY(flow.samples, 999)).toBe(flow.length);
        for (let i = 1; i < flow.samples.length; i++) {
            expect(flow.samples[i].y).toBeGreaterThan(flow.samples[i - 1].y);
            expect(flow.samples[i].length).toBeGreaterThan(flow.samples[i - 1].length);
        }
    });

    it("raccorde les courbes de Bézier aux repères sans segment anguleux", () => {
        const points = [{ x: 0, y: 0 }, { x: 800, y: 260 }, { x: 20, y: 690 }, { x: 740, y: 960 }];
        const flow = buildFlowGeometry(points);
        const segments = [...flow.path.matchAll(/C\s+([^CL]+)/g)].map(match =>
            match[1].trim().split(/[\s,]+/).map(Number));
        expect(segments).toHaveLength(points.length - 1);
        expect(flow.path.match(/ L /g)).toHaveLength(1);
        const curvature = (start, controls, atEnd) => {
            const [x1, y1, x2, y2, x3, y3] = controls;
            const vx = atEnd ? 3 * (x3 - x2) : 3 * (x1 - start.x);
            const vy = atEnd ? 3 * (y3 - y2) : 3 * (y1 - start.y);
            const ax = atEnd ? 6 * (x3 - 2 * x2 + x1) : 6 * (x2 - 2 * x1 + start.x);
            const ay = atEnd ? 6 * (y3 - 2 * y2 + y1) : 6 * (y2 - 2 * y1 + start.y);
            return (vx * ay - vy * ax) / Math.hypot(vx, vy) ** 3;
        };
        for (let i = 1; i < points.length - 1; i++) {
            const incoming = segments[i - 1];
            const outgoing = segments[i];
            expect(incoming[2]).toBe(points[i].x);
            expect(outgoing[0]).toBe(points[i].x);
            const incomingCurvature = curvature(points[i - 1], incoming, true);
            const outgoingCurvature = curvature(points[i], outgoing, false);
            expect(Math.abs(incomingCurvature)).toBeGreaterThan(0);
            expect(outgoingCurvature).toBeCloseTo(incomingCurvature, 8);
        }
        for (const y of [260, 690]) {
            const sample = flow.samples.find(point => point.y === y);
            expect(sample).toBeDefined();
            expect(arcLengthAtY(flow.samples, y)).toBeCloseTo(sample.length, 8);
        }
        expect(arcLengthAtY(flow.samples, 960)).toBeCloseTo(flow.length - 120, 8);
        for (let i = 1; i < flow.samples.length; i++) {
            expect(flow.samples[i].y).toBeGreaterThan(flow.samples[i - 1].y);
        }
    });
});
