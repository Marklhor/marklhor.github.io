/* Applique le thème avant le rendu, avec un repli si le stockage est indisponible. */
(function () {
    var theme = "dark";
    try {
        theme = localStorage.getItem("theme") ||
            (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    } catch (error) {
        // Le thème sombre reste disponible si les préférences sont inaccessibles.
    }
    var light = theme === "light";
    document.documentElement.dataset.theme = light ? "light" : "dark";
    var color = document.querySelector?.('meta[name="theme-color"]');
    if (color) color.content = light ? "#faf6ec" : "#14161a";
})();