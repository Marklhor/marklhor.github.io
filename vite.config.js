import { courseSource } from "./course-source.js";
import { motionSource } from './motion-source.js';
import { publicationAlias } from "./publication-alias.js";
import { productionSecurityPolicy, securityHeaders } from "./security-policy.js";
import { defineConfig } from "vite";
import { metadataTags, pageMetadata } from "./src/core/domain/pageMetadata.js";
import vue from "@vitejs/plugin-vue";

function staticMetadata() {
    return {
        name: "pn-static-metadata",
        transformIndexHtml: {
            order: "pre",
            handler(html) {
                const marker = "<!-- pn:metadata -->";
                if (!html.includes(marker)) throw new Error("Missing PN metadata marker");
                return html.replace(marker, () => metadataTags(pageMetadata()));
            },
        },
    };
}

export default defineConfig({
    plugins: [vue(), staticMetadata(), motionSource(), courseSource(), productionSecurityPolicy(), publicationAlias()],
    preview: { headers: securityHeaders },
    server: {
        port: 5173,
        host: "127.0.0.1",
    },
});
