// Only the scene knows how much space to reserve for the icons and the CTA.
function measure({ root, toggle, expanded }) {
    const stage = document.querySelector(".skills-stage");
    const icons = stage?.querySelector(".tech-icons");
    if (!stage || !icons) return;
    // Reserve the entire flight area declared by the scene before placing the drawer.
    const flight = parseFloat(getComputedStyle(icons).getPropertyValue("--pm-rise")) || 0;
    const stageBottom = stage.getBoundingClientRect().bottom + window.scrollY;
    const safeBottom = parseFloat(getComputedStyle(root).paddingBottom) || 0;
    const room = window.innerHeight - stageBottom - flight - toggle.getBoundingClientRect().height - safeBottom - 32;
    // Keep native scrolling available if enlarged text or a very short viewport
    // makes essential content taller than the screen.
    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const pitch = document.querySelector(".home__pitch");
    const action = document.querySelector(".home__cta");
    const article = document.querySelector(".home__article");
    const bottomInset = article ? parseFloat(getComputedStyle(article).paddingBottom) || 0 : 0;
    const actionLimit = window.innerHeight - bottomInset;
    const normalBottom = Math.max(...[pitch, action].filter(Boolean).map(
        (element) => element.getBoundingClientRect().bottom + window.scrollY,
    ));
    // On wide, low screens, keep the scene in place and use the space beneath it.
    const compactLayout = document.documentElement.clientWidth >= 1200 && window.innerHeight <= 700
        && normalBottom > actionLimit + 1 && stageBottom <= window.innerHeight - 4.25 * rootSize
        && (window.visualViewport?.scale ?? 1) <= 1.01;
    const content = [...document.querySelectorAll(compactLayout
        ? ".home__identity, .home__hero .skills-stage"
        : ".home__identity, .home__hero .skills-stage, .home__pitch, .home__cta .btn-more")];
    const compactPitch = document.querySelector(".home__pitch-text:not(.home__pitch-reserve)");
    const compactAction = document.querySelector(".home__cta .btn-more");
    const compactFits = !compactLayout || expanded || !compactPitch || !compactAction || (() => {
        const text = compactPitch.getBoundingClientRect();
        const button = compactAction.getBoundingClientRect();
        return text.top >= stageBottom && text.bottom <= window.innerHeight
            && button.top >= stageBottom && button.bottom <= window.innerHeight;
    })();
    const fitsViewport = (window.visualViewport?.scale ?? 1) <= 1.01 && compactFits && content.every((element) => {
        const bounds = element.getBoundingClientRect();
        const limit = element === compactAction ? actionLimit : window.innerHeight;
        return bounds.top + window.scrollY >= -1 && bounds.bottom + window.scrollY <= limit + 1;
    });
    let placeAtSide = false;
    if (compactAction) {
        const bounds = compactAction.getBoundingClientRect();
        const button = toggle.getBoundingClientRect();
        const left = (document.documentElement.clientWidth - button.width) / 2;
        // Le lien rejoint la rangée au bas du document, même si la page défile.
        placeAtSide = !compactLayout && document.documentElement.clientWidth < 900
            && bounds.left < left + button.width && bounds.right + 0.5 * rootSize > left;
    }
    return { availableHeight: Math.max(0, Math.floor(room)), compactLayout, fitsViewport, placeAtSide };
}

export const homeFooterLayout = {
    measure,
    observedElements: () => document.querySelectorAll(".home__article, .home__identity, .skills-stage, .home__pitch, .home__cta"),
};
