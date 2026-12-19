import { site } from "./site.content.js";

/** A fragment route changes the tab title. Crawlers receive the shared document. */
export function pageMetadata(pageTitle) {
    return {
        title: pageTitle ? `${pageTitle} · ${site.title}` : site.title,
        shareTitle: pageTitle || site.title,
        description: site.description,
        address: site.url,
    };
}

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = text => text.replace(/[&<>"]/g, c => entities[c]);

export function metadataTags({ title, shareTitle, description, address }) {
    const meta = (attr, key, value) => `<meta ${attr}="${key}" content="${escape(value)}">`;
    const og = (key, value) => meta("property", "og:" + key, value);
    return [
        `<title>${escape(title)}</title>`,
        meta("name", "description", description),
        `<link rel="canonical" href="${escape(address)}">`,
        og("type", "website"),
        og("locale", "fr_FR"),
        og("site_name", site.title),
        og("title", shareTitle),
        og("description", description),
        og("url", address),
        og("image", new URL("partage.png", site.url).href),
        og("image:width", "1200"),
        og("image:height", "630"),
        og("image:alt", site.title),
        meta("name", "twitter:card", "summary_large_image"),
    ].join("\n    ");
}
