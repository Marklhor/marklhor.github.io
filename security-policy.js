/* Politique commune au build statique et aux en-têtes de prévisualisation. */
export const contentSecurityPolicy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-elem 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
].join("; ");

export const securityHeaders = {
    "Content-Security-Policy": contentSecurityPolicy + "; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

// Le serveur de développement conserve les scripts nécessaires au rechargement à chaud.
export function productionSecurityPolicy() {
    return {
        name: "production-security-policy",
        apply: "build",
        transformIndexHtml: {
            order: "post",
            handler() {
                return [{
                    tag: "meta",
                    attrs: { "http-equiv": "Content-Security-Policy", content: contentSecurityPolicy },
                    injectTo: "head-prepend",
                }];
            },
        },
    };
}
