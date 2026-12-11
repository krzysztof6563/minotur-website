<template>
    <div class="container">
        <h1>{{ event.name }}</h1>

        <div class="event-grid">
            <div>
                <EventTable :event="event" />
                <EventChips :event="event" />
                <div v-if="linkedGalleries.length" class="event-galleries">
                    <RouterLink
                        v-for="gallery in linkedGalleries"
                        :key="gallery.slug"
                        :to="`/galeria/${gallery.slug}`"
                        class="event-gallery-link"
                    >
                        Zobacz galerię: {{ gallery.title }}
                    </RouterLink>
                </div>
            </div>
            <div v-html="event.description"></div>
        </div>

        <p v-if="eventIsPast" class="event-archive-note">
            To wydarzenie już się odbyło.
            <RouterLink to="/wydarzenia/archiwum">Zobacz archiwum wydarzeń</RouterLink>.
        </p>
    </div>
</template>

<script setup>
import { useHead } from "@unhead/vue";
import { getGalleryResponsiveImage } from "@/assets/images/responsiveGallery";
import { seoDefaults, usePageSeo } from "@/composables/usePageSeo";
import { stripHtml } from "@/helpers/text.js";
import EventTable from "../components/EventTable.vue";
import EventChips from "../components/EventChips.vue";
import { events, isEventPast, parseEventDate } from "../helpers/events";
import { getGalleriesForEvent } from "../helpers/galleries";

const props = defineProps({
    slug: String,
});

const event = events.find((el) => el.slug === props.slug);
const eventUrl = `${seoDefaults.siteUrl}/wydarzenie/${props.slug}`;
const fallbackDescription = "Szczegóły wydarzenia organizowanego przez stowarzyszenie Minotur w Chojnicach.";
const linkedGalleries = event ? getGalleriesForEvent(event.slug) : [];
const coverSrc = linkedGalleries[0]?.images?.[0];
const coverImageUrl = new URL(
    coverSrc ? getGalleryResponsiveImage(coverSrc).src : seoDefaults.defaultImage,
    seoDefaults.siteUrl,
).toString();
const eventIsPast = event ? isEventPast(event) : false;
const eventJsonLd = event
    ? {
          "@context": "https://schema.org",
          "@type": "Event",
          name: event.name,
          startDate: parseEventDate(event.date).toISOString(),
          ...(event.endDate ? { endDate: parseEventDate(event.endDate).toISOString() } : {}),
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          eventStatus: "https://schema.org/EventScheduled",
          description: stripHtml(event.description),
          image: coverImageUrl,
          url: eventUrl,
          location: {
              "@type": "Place",
              name: event.location,
              address: event.address,
          },
          organizer: {
              "@type": "Organization",
              name: seoDefaults.siteName,
              url: seoDefaults.siteUrl,
          },
          ...(event.eventLink ? { sameAs: event.eventLink } : {}),
      }
    : null;

usePageSeo({
    title: event ? `${event.name} - Wydarzenia Minotura` : "Wydarzenie - Minotur",
    description: event?.description ?? fallbackDescription,
    path: `/wydarzenie/${props.slug}`,
    type: "article",
    image: coverImageUrl,
    robots: eventIsPast ? "noindex, follow" : undefined,
});

if (eventJsonLd) {
    useHead({
        script: [
            {
                type: "application/ld+json",
                key: "event-jsonld",
                textContent: JSON.stringify(eventJsonLd),
            },
        ],
    });
}
</script>

<style lang="scss" scoped>
.event-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2rem;

    @media screen and (min-width: 576px) {
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
    }

    @media screen and (min-width: 768px) {
        grid-template-columns: 1fr 2fr;
        gap: 6rem;
    }
}

.container {
    padding-block: 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2rem;
}

.event-galleries {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
    margin-top: 1rem;
}

.event-archive-note {
    margin: 0;
}
</style>
