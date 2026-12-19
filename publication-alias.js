import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

// Serve the same application at an additional, stable Pages path.
export function publicationAlias() {
    return {
        name: "pn-publication-alias",
        apply: "build",
        writeBundle({ dir }) {
            if (!dir) throw new Error("Missing build output directory");
            const alias = resolve(dir, "patricknardi");
            mkdirSync(alias, { recursive: true });
            copyFileSync(resolve(dir, "index.html"), resolve(alias, "index.html"));
        },
    };
}
