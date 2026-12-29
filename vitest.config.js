import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";
import { vueOptions } from "./vite.config.js";

export default defineConfig({
    plugins: [vue(vueOptions)],
    define: { __NEWS_VERSION__: 123456789 },
    test: {
        environment: "jsdom",
        globals: true,
        include: ["src/**/*.spec.js"],
        setupFiles: ["./vitest.setup.js"],
    },
});
