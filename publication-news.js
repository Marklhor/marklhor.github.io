import { news } from "./src/core/domain/news.content.js";

export function newsPublication() {
    const version = Date.now();
    const source = JSON.stringify({
        version,
        app: news.app,
        items: news.items.map(({ id, type, title, revision }) => ({ id, type, title, revision })),
    });

    return {
        name: "pn-news-publication",
        config: () => ({ define: { __NEWS_VERSION__: version } }),
        configureServer(server) {
            server.middlewares.use("/version.json", (_request, response) => {
                response.setHeader("Content-Type", "application/json; charset=utf-8");
                response.end(source);
            });
        },
        generateBundle() {
            this.emitFile({ type: "asset", fileName: "version.json", source });
        },
    };
}
