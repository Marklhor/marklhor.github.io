export function createDocuments(session) {
    const $ = id => session.host.querySelector("#" + CSS.escape(id));

    function showDoc(i) {
        session.currentDoc = i;
        session.seen.add(i);
        session.displayDocument(i, session.seen.size)
    }

    function modal(content) {
        session.mountView($("content"), content);
        $("modal").showModal();
        $("modal").scrollTop = 0
    }

    function switchPane(docs) {
        $("work").classList.toggle("docs", docs);
        $("seeDocs").setAttribute("aria-current", docs);
        $("seePlay").setAttribute("aria-current", !docs);
    }

    function visit(docs) {
        switchPane(docs);
        const workspace = $("work");
        const controls = $("paneSwitch");
        if (!controls.offsetHeight) return workspace.scrollIntoView();

        // En remontant, le header réapparaît au-dessus des commandes.
        const distance = Math.round(workspace.getBoundingClientRect().top) - controls.offsetHeight;
        const headerHeight = parseFloat(getComputedStyle(controls).scrollMarginTop);
        window.scrollBy(0, distance < headerHeight ? distance - headerHeight : distance);
    }

    function dossier(i) {
        showDoc(i);
        visit(true)
    }
    return {
        $,
        showDoc,
        modal,
        switchPane,
        visit,
        dossier
    };
}
