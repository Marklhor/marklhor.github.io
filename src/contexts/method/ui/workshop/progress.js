import { ref, watch } from "vue";
import { storageKey, encodeProgress, decodeProgress } from "../../adapters/progress";
import { storageCopy } from "../../domain/workshop.content";

export function useProgress(session, modes) {
    const { files9, state } = session;
    const remember = ref(false),
        notice = ref(""),
        recovery = ref("");

    function restore() {
        try {
            const raw = localStorage.getItem(storageKey);
            if (!raw) return;
            const restored = decodeProgress(raw, session);
            modes.splice(0, modes.length, ...restored.sessions);
            files9.splice(0, files9.length, ...restored.files);
            state.challengeMode = restored.challengeMode;
            state.index = restored.index;
            if (restored.recovered) recovery.value = storageCopy.partial;
            else {
                remember.value = true;
                notice.value = storageCopy.active;
            }
        } catch {
            recovery.value = storageCopy.failed;
        }
    }
    function save(raw) {
        try {
            localStorage.setItem(storageKey, raw);
            notice.value = storageCopy.active;
        } catch {
            remember.value = false;
            notice.value = storageCopy.unavailable;
        }
    }
    function setRemember(active) {
        if (active && recovery.value && !confirm(storageCopy.replace)) return;
        remember.value = active;
        if (active) {
            recovery.value = "";
            return;
        }
        try {
            localStorage.removeItem(storageKey);
            notice.value = storageCopy.disabled;
        } catch {
            notice.value = storageCopy.cannotDelete;
        }
    }
    function clearProgress() {
        if (!confirm(storageCopy.clear)) return;
        try {
            localStorage.removeItem(storageKey);
        } catch {
            notice.value = storageCopy.unavailable;
            return;
        }
        session.restart();
    }
    restore();
    watch(
        () => (remember.value ? encodeProgress(session, modes) : null),
        (raw) => {
            if (raw) save(raw);
        },
    );
    return { remember, notice, recovery, setRemember, clearProgress };
}
