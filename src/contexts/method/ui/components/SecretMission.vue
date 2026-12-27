<script setup>
import { useWorkshop } from "../workshop/session";
import { MissionDocuments } from "./MissionDocuments";
const session = useWorkshop();
</script>
<template>
    <section id="case9">
        <MissionDocuments :session="session" />
    </section>
</template>
