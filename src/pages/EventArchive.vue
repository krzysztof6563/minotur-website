<template>
    <section class="container section-pad start">
        <div class="archive-header">
            <h1>Archiwum wydarzeń</h1>
            <p>
                Wszystkie wydarzenia Minotura, które już się odbyły - sesje RPG, turnieje i spotkania społeczności w
                Chojnicach.
            </p>
        </div>

        <div v-if="archiveItems.length" class="archive-grid">
            <article v-for="item in archiveItems" :key="item.event.slug" class="archive-card">
                <RouterLink :to="`/wydarzenie/${item.event.slug}`" class="archive-title">
                    <h2>{{ item.event.name }}</h2>
                </RouterLink>
                <EventTable :event="item.event" />
                <EventChips :event="item.event" />
                <RouterLink
                    v-if="item.gallery?.images?.length"
                    :to="`/galeria/${item.gallery.slug}`"
                    class="archive-gallery-link"
                >
                    Zobacz galerię ({{ item.gallery.images.length }})
                </RouterLink>
            </article>
        </div>
        <p v-else>Brak zakończonych wydarzeń.</p>

        <RouterLink to="/#wydarzenia" class="btn btn-primary archive-back">Nadchodzące wydarzenia</RouterLink>
    </section>
</template>

<script setup>
import EventChips from "@/components/EventChips.vue";
import EventTable from "@/components/EventTable.vue";
import { usePageSeo } from "@/composables/usePageSeo";
import { pastEvents } from "@/helpers/events";
import { getGalleriesForEvent } from "@/helpers/galleries";

const archiveItems = pastEvents.map((event) => ({
    event,
    gallery: getGalleriesForEvent(event.slug)[0] ?? null,
}));

usePageSeo({
    title: "Archiwum wydarzeń - Minotur",
    description:
        "Archiwum wydarzeń Minotura w Chojnicach - sesje RPG, turnieje gier i spotkania, które już się odbyły.",
    path: "/wydarzenia/archiwum",
});
</script>

<style lang="scss" scoped>
.archive-header {
    margin-bottom: 3rem;

    p {
        max-width: 700px;
    }
}

.archive-grid {
    display: grid;
    gap: 1.5rem;
    grid-template-columns: 1fr;

    @media screen and (min-width: 992px) {
        grid-template-columns: 1fr 1fr;
    }
}

.archive-card {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1.5rem;
    background: #21232c;
    border: 1px solid var(--accent-lighter);
    border-radius: var(--border-radius);
}

.archive-title {
    color: inherit;
    text-decoration: none;

    h2 {
        margin: 0;
        font-size: 1.5rem;
    }

    &:hover h2 {
        text-decoration: underline;
    }
}

.archive-gallery-link {
    margin-top: auto;
    padding-top: 0.5rem;
}

.archive-back {
    margin-top: 3rem;
    width: fit-content;
}
</style>
