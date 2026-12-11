<template>
    <section class="container section-pad start">
        <div style="margin-bottom: 4rem">
            <h1>{{ gallery?.title }}</h1>
            <p v-if="gallery?.description" v-html="gallery.description" style="max-width: unset"></p>
            <RouterLink v-if="event" :to="`/wydarzenie/${event.slug}`" class="event-link">
                Zobacz wydarzenie: {{ event.name }}
            </RouterLink>
        </div>

        <div v-if="gallery?.images?.length" class="gallery-grid">
            <button
                v-for="(image, index) in gallery.images"
                :key="image"
                type="button"
                class="gallery-item"
                @click="openLightbox(index)"
            >
                <Picture
                    :src="image"
                    :alt="`Minotur Chojnice - ${gallery.title} - zdjęcie ${index + 1}`"
                    :resolver="getGalleryResponsiveImage"
                    class="gallery-image w-100 gallery-img rounded"
                    sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, 100vw"
                />
            </button>
        </div>
        <p v-else>Brak zdjęć w tej galerii.</p>

        <VueEasyLightbox
            :visible="lightboxVisible"
            :imgs="lightboxImages"
            :index="lightboxIndex"
            @hide="lightboxVisible = false"
        >
            <template #toolbar></template>
        </VueEasyLightbox>
    </section>
</template>

<script setup>
import { computed, ref } from "vue";
import galleries from "@/data/galleries.json";
import Picture from "@/components/utilities/Picture.vue";
import { getGalleryResponsiveImage } from "@/assets/images/responsiveGallery";
import { usePageSeo } from "@/composables/usePageSeo";
import { events } from "@/helpers/events";
import VueEasyLightbox from "vue-easy-lightbox";

const props = defineProps({
    slug: { type: String, required: true },
});

const gallery = computed(() => galleries.find((item) => item.slug === props.slug));
const event = computed(() => {
    const eventSlug = gallery.value?.eventSlug;
    return eventSlug ? events.find((item) => item.slug === eventSlug) : null;
});
const lightboxVisible = ref(false);
const lightboxIndex = ref(0);
const lightboxImages = computed(() => (gallery.value?.images ?? []).map((src) => getGalleryResponsiveImage(src).src));

usePageSeo({
    title: () => (gallery.value ? `${gallery.value.title} - Galerie Minotura` : "Galeria - Minotur"),
    description: () =>
        gallery.value?.description ??
        "Galeria zdjęć z wydarzenia organizowanego przez stowarzyszenie Minotur w Chojnicach.",
    path: () => `/galeria/${props.slug}`,
});

const openLightbox = (index) => {
    lightboxIndex.value = index;
    lightboxVisible.value = true;
};
</script>

<style lang="scss" scoped>
.gallery-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 2rem;
    margin-bottom: 2rem;
}

.event-link {
    display: inline-block;
    margin-top: 0.5rem;
}

.gallery-grid {
    display: grid;
    gap: 1.5rem;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.gallery-item {
    border: none;
    padding: 0;
    background: transparent;
    cursor: pointer;
}

.gallery-image {
    width: 100%;
    height: auto;
    border-radius: 0.75rem;
}
</style>
