<script setup>
import { mm } from "../domain/domain";
import { page } from "../domain/page.content";
defineProps({ rows: {type:Array, required:true}, paired:Boolean });
</script>
<template>
    <table>
        <thead><tr><th v-for="label in paired?page.pairs:page.values" :key="label" scope="col">{{ label }}</th></tr></thead>
        <tbody>
            <tr v-for="row in rows" :key="row.id ?? row.raw">
                <template v-if="paired">
                    <td>{{ mm(row.raw) }}</td><td>{{ mm(row.instrument) }}</td><td>{{ mm(row.imported) }}</td>
                </template>
                <template v-else>
                    <td>{{ row.id }}</td><td>{{ mm(row.raw) }}</td><td>{{ mm(row.file) }}</td>
                </template>
            </tr>
        </tbody>
    </table>
</template>