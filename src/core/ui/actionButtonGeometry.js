// One drawing is rotated for every direction of the shared button.
const center = 16;
const radius = 10;
// The arms meet the circle at their tangent points.
const tip = 30;
const restOpticalOffset = 0.5;
const join = Number((center + radius ** 2 / (tip - center)).toFixed(6));
const halfBase = Math.sqrt(radius ** 2 - (join - center) ** 2);
const top = center - halfBase;
const bottom = center + halfBase;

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
    outline: `M ${join} ${top} A ${radius} ${radius} 0 1 0 ${join} ${bottom}`,
    bridge: `M ${join} ${bottom} A ${radius} ${radius} 0 0 0 ${join} ${top}`,
    chevron: `M ${join} ${top} L ${tip} ${center} L ${join} ${bottom}`,
    pause: "M 13 12 V 20 M 19 12 V 20",
    // Move the resting chevron slightly toward its tip for optical centering.
    restShift: `${center - (join + tip) / 2 + restOpticalOffset}px`,
});
