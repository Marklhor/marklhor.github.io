/* Géométrie du tracé serpentin. Les points sont ordonnés du haut vers le bas. */
export function markerCenterOutsideCard(left, width, diameter, gap, isLeft) {
    return isLeft ? left - gap - diameter / 2 : left + width + gap + diameter / 2;
}

/* Centre de la première ligne du titre, sans inclure sa date ou son sous-titre. */
export function firstLineCenter(top, height, lineHeight) {
    const firstLineHeight = Number.isFinite(lineHeight) && lineHeight > 0
        ? Math.min(height, lineHeight)
        : height;
    return top + firstLineHeight / 2;
}

export function buildFlowGeometry(points, tail = 120) {
    if (!points.length) return { path: "", samples: [], length: 0 };

    // Une même courbure géométrique de part et d’autre de chaque virage.
    // La longueur des poignées varie avec la racine du déplacement horizontal.
    const targetScale = Math.sqrt(2 * 80 / 3);
    const scales = points.map((point, index) => {
        let scale = targetScale;
        for (const neighbor of [points[index - 1], points[index + 1]]) {
            if (!neighbor) continue;
            const horizontal = Math.sqrt(Math.abs(neighbor.x - point.x));
            const vertical = Math.abs(neighbor.y - point.y);
            // Limite les poignées pour conserver une progression verticale monotone.
            if (horizontal > 0) scale = Math.min(scale, 0.8 * vertical / horizontal);
        }
        return scale;
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    let length = 0;
    let previous = points[0];
    const samples = [{ y: previous.y, length }];

    const addSample = (x, y) => {
        length += Math.hypot(x - previous.x, y - previous.y);
        samples.push({ y, length });
        previous = { x, y };
    };

    const lineTo = (point) => {
        if (point.y <= previous.y) return;
        path += ` L ${point.x} ${point.y}`;
        addSample(point.x, point.y);
    };

    for (let i = 1; i < points.length; i++) {
        const end = points[i];
        const start = previous;
        const horizontal = Math.sqrt(Math.abs(end.x - start.x));
        const fallbackHandle = (end.y - start.y) / 3;
        const control1Y = start.y + (horizontal ? scales[i - 1] * horizontal : fallbackHandle);
        const control2Y = end.y - (horizontal ? scales[i] * horizontal : fallbackHandle);
        path += ` C ${start.x} ${control1Y}, ${end.x} ${control2Y}, ${end.x} ${end.y}`;

        // Échantillonne chaque Bézier en JavaScript. Les appels répétés à
        // getPointAtLength sur un long SVG peuvent bloquer le thread principal.
        const subdivisions = 48;
        for (let step = 1; step <= subdivisions; step++) {
            const t = step / subdivisions;
            const u = 1 - t;
            const a = u * u * u;
            const b = 3 * u * u * t;
            const c = 3 * u * t * t;
            const d = t * t * t;
            addSample(a * start.x + b * start.x + c * end.x + d * end.x,
                a * start.y + b * control1Y + c * control2Y + d * end.y);
        }
    }

    const last = points[points.length - 1];
    lineTo({ x: last.x, y: last.y + Math.max(0, tail) });
    return { path, samples, length };
}

/* Interpolation de la longueur d'arc à une hauteur donnée. */
export function arcLengthAtY(samples, y) {
    if (!samples.length || y <= samples[0].y) return 0;
    const last = samples[samples.length - 1];
    if (y >= last.y) return last.length;
    let low = 0;
    let high = samples.length - 1;
    while (low + 1 < high) {
        const middle = (low + high) >> 1;
        if (samples[middle].y <= y) low = middle;
        else high = middle;
    }
    const a = samples[low];
    const b = samples[high];
    const t = (y - a.y) / Math.max(1e-6, b.y - a.y);
    return a.length + t * (b.length - a.length);
}
