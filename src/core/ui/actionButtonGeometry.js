// The same contour is rotated for every direction of the shared button.
const center = 16;
const radius = 10;
const tip = 30;
const join = center + radius ** 2 / (tip - center);
const halfBase = Math.sqrt(radius ** 2 - (join - center) ** 2);
const top = center - halfBase;
const bottom = center + halfBase;
const angle = Math.atan2(halfBase, join - center);

const pointOnCircle = angle => [
    center + radius * Math.cos(angle),
    center + radius * Math.sin(angle),
];
const tangent = angle => [-radius * Math.sin(angle), radius * Math.cos(angle)];
const mixPoint = (from, to, amount) => from.map((value, index) => value + (to[index] - value) * amount);
const coordinates = point => point.map(value => Number(value.toFixed(6))).join(" ");

// Cubic segments give the resting circle and the extended tip the same
// command structure, so the browser can interpolate the entire outline.
function arcSegment(from, to) {
    const start = pointOnCircle(from);
    const end = pointOnCircle(to);
    const scale = 4 / 3 * Math.tan((to - from) / 4);
    return [
        start,
        start.map((value, index) => value + scale * tangent(from)[index]),
        end.map((value, index) => value - scale * tangent(to)[index]),
        end,
    ];
}

function lineSegment(start, end) {
    return [start, mixPoint(start, end, 1 / 3), mixPoint(start, end, 2 / 3), end];
}

const cubic = segment => `C ${segment.slice(1).map(coordinates).join(" ")}`;
const longArc = `M ${coordinates([join, top])} A ${radius} ${radius} 0 1 0 ${coordinates([join, bottom])}`;
const restContour = `${longArc} ${cubic(arcSegment(angle, 0))} ${cubic(arcSegment(0, -angle))} Z`;
const openContour = `${longArc} ${cubic(lineSegment([join, bottom], [tip, center]))} ${cubic(lineSegment([tip, center], [join, top]))} Z`;
const cssPath = path => `path("${path}")`;

const directionAngles = Object.freeze({ right: 0, down: 90, left: 180, up: -90 });

export function actionButtonDirectionAngle(direction) {
    return directionAngles[direction] ?? 0;
}

export function actionButtonRotationDelta(from, to) {
    const difference = actionButtonDirectionAngle(to) - actionButtonDirectionAngle(from);
    const shortest = ((difference + 180) % 360 + 360) % 360 - 180;
    return shortest === -180 && difference > 0 ? 180 : shortest;
}

export const actionButtonGeometry = Object.freeze({
    viewBox: "0 0 32 32",
    restContour,
    openContour,
    restContourCss: cssPath(restContour),
    openContourCss: cssPath(openContour),
    chevron: "M 12 12 L 20 16 L 12 20",
    chevronBeforeBar: "M 12 12 L 19 16 L 12 20",
    endBar: "M 22 12.5 V 19.5",
    pause: "M 13 12 V 20 M 19 12 V 20",
});
