import { onBeforeUnmount, onMounted, ref } from "vue";

/* Media query réactive (pour décider du Teleport du menu, etc.). */
export function useMediaQuery(query) {
    const mq = window.matchMedia(query);
    const matches = ref(mq.matches);

    const handler = (event) => {
        matches.value = event.matches;
    };

    onMounted(() => mq.addEventListener("change", handler));
    onBeforeUnmount(() => mq.removeEventListener("change", handler));

    return matches;
}
