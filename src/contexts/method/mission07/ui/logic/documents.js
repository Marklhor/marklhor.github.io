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
        $("work").scrollIntoView()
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
