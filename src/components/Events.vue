<template>
    <section id="wydarzenia">
        <div class="container section-pad">
            <div class="events-header">
                <h2>Nadchodzące wydarzenia</h2>
                <RouterLink to="/wydarzenia/archiwum" class="archive-link">Zobacz archiwum wydarzeń →</RouterLink>
            </div>
            <div class="grid-2x">
                <div class="list" v-if="upcomingEvents.length > 0">
                    <div class="event" v-for="event in upcomingEvents" :key="event.name">
                        <RouterLink :to="`/wydarzenie/${event.slug}`">
                            <h3>{{ event.name }}</h3>
                        </RouterLink>
                        <EventTable :event="event" />
                        <EventChips :event="event" />
                    </div>
                </div>
                <div class="empty" v-else>
                    <h3>Brak aktualnie zaplanowanych wydarzeń</h3>
                </div>
                <div class="calendar">
                    <div ref="calendarAnchor" class="calendar-wrap">
                        <EventCalendar v-if="showCalendar" />
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from "vue";
import { upcomingEvents } from "../helpers/events";
import EventTable from "./EventTable.vue";
import EventChips from "./EventChips.vue";

const EventCalendar = defineAsyncComponent(() => import("./EventCalendar.vue"));

const calendarAnchor = ref(null);
const showCalendar = ref(false);
let calendarObserver;

onMounted(() => {
    if (!("IntersectionObserver" in window)) {
        showCalendar.value = true;
        return;
    }

    calendarObserver = new IntersectionObserver(
        (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                showCalendar.value = true;
                calendarObserver.disconnect();
            }
        },
        { rootMargin: "200px" },
    );

    if (calendarAnchor.value) {
        calendarObserver.observe(calendarAnchor.value);
    }
});

onBeforeUnmount(() => {
    calendarObserver?.disconnect();
});
</script>

<style lang="scss" scoped>
.grid-2x {
    @media screen and (min-width: 992px) {
        grid-template-columns: 2fr 4fr;
        gap: 4rem;
    }
}

.list h3,
.empty h3 {
    margin-top: 0;
}

.events-header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
}

.archive-link {
    margin-bottom: 2rem;
    font-weight: 500;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 1rem;

    h3 {
        font-size: 1.5em;
        margin-bottom: 0.75em;
    }
}

.event {
    background: #21232c;
    border: 1px solid var(--accent-lighter);
    border-radius: var(--border-radius);
    padding: 1rem;

    a {
        color: inherit;
        text-decoration: none;
    }
}

.calendar {
    position: relative;

    @media screen and (max-width: 576px) {
        display: none;
    }
}

.calendar-wrap {
    position: sticky;
    top: 2rem;
}
</style>
