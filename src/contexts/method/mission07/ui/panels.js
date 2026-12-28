import { h, render, Fragment } from "vue";

export function createPanels() {
    const mounts = new Set();
    function show(target,node) {
        for(const view of mounts) {
            if(view===target || target.contains(view) || !view.isConnected) {
                render(null,view);
                mounts.delete(view);
            }
        }
        target.replaceChildren();
        render(node, target, target instanceof SVGElement ? "svg" : undefined);
        mounts.add(target);
    }
    function mountView(target,children) {
        show(target,h(Fragment,null,Array.isArray(children) ? children : [children]));
    }
    function dispose() {
        for(const view of mounts) render(null,view);
        mounts.clear();
    }
    function appendNote(target,source) {
        const slot = document.createElement("div");
        target.append(slot);
        mountView(slot,source);
    }
    return { mountView, show, appendNote, dispose };
}
