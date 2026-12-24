export function hasFooterDrawer(route) {
    return ["home", "parcours", "about", "github", "legal"].includes(route.name);
}
