import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue";

export function useAppInstall() {
    const invitation = shallowRef(null);
    const canInstall = computed(() => invitation.value !== null);

    function offer(event) {
        if (typeof event.prompt !== "function" || window.matchMedia?.("(display-mode: standalone)").matches) return;
        event.preventDefault();
        invitation.value = event;
    }

    function clear() {
        invitation.value = null;
    }

    function install() {
        const request = invitation.value;
        if (!request) return;
        // Le navigateur exige un geste utilisateur et une invitation neuve à chaque tentative.
        clear();
        return request.prompt();
    }

    onMounted(() => {
        window.addEventListener("beforeinstallprompt", offer);
        window.addEventListener("appinstalled", clear);
    });
    onBeforeUnmount(() => {
        window.removeEventListener("beforeinstallprompt", offer);
        window.removeEventListener("appinstalled", clear);
        clear();
    });
    return { canInstall, install };
}
