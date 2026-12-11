<template>
    <FullCalendar :options="calendarOptions" />
</template>

<script setup>
import FullCalendar from "@fullcalendar/vue3";
import dayGridPlugin from "@fullcalendar/daygrid";
import plLocale from "@fullcalendar/core/locales/pl";
import { events } from "../helpers/events";

const calendarOptions = {
    plugins: [dayGridPlugin],
    initialView: "dayGridMonth",
    events: events.map((event) => ({
        title: event.name,
        date: event.date,
        url: `/wydarzenie/${event.slug}`,
    })),
    locale: plLocale,
};
</script>
