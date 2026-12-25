export function hasFooterDrawer(route) {
    return ["home", "parcours", "about", "github", "legal", "cv"].includes(route.name);
}
