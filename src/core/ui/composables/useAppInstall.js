import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue";

export function useAppInstall() {
    const invitation = shallowRef(null);
    const standalone = window.matchMedia?.("(display-mode: standalone)");
    const installed = shallowRef(Boolean(standalone?.matches || navigator.standalone));
    const canInstall = computed(() => invitation.value !== null);

    function offer(event) {
        if (installed.value || typeof event.prompt !== "function") return;
        event.preventDefault();
        invitation.value = event;
    }

    function markInstalled() {
        installed.value = true;
        invitation.value = null;
    }

    async function install() {
        const request = invitation.value;
        if (!request) return;
        // Le navigateur exige un geste utilisateur et une invitation neuve à chaque tentative.
        invitation.value = null;
        await request.prompt();
    }

    onMounted(() => {
        window.addEventListener("beforeinstallprompt", offer);
        window.addEventListener("appinstalled", markInstalled);
    });
    onBeforeUnmount(() => {
        window.removeEventListener("beforeinstallprompt", offer);
        window.removeEventListener("appinstalled", markInstalled);
        invitation.value = null;
    });
    return { installed, canInstall, install };
}
