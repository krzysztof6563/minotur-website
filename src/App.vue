<script setup>
import { onMounted, onUnmounted } from "vue";
import { useHead } from "@unhead/vue";
import Footer from "./components/global/Footer.vue";
import Header from "./components/global/Header.vue";
import { ORGANIZATION_NAME, SITE_NAME, SITE_URL } from "./site.js";

const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: ORGANIZATION_NAME,
    alternateName: "Minotur",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    sameAs: ["https://www.facebook.com/minotur.chojnice", "https://www.instagram.com/minotur.chojnice"],
};

const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Minotur",
    alternateName: SITE_NAME,
    url: SITE_URL,
};

const konamiCode = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
];

let keyBuffer = [];

function handleKeydown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    keyBuffer.push(key);
    keyBuffer = keyBuffer.slice(-konamiCode.length);

    if (keyBuffer.join("|") === konamiCode.join("|")) {
        document.documentElement.classList.toggle("invert-mode");
        keyBuffer = [];
    }
}

useHead({
    htmlAttrs: {
        lang: "pl",
    },
    script: [
        {
            key: "organization-jsonld",
            type: "application/ld+json",
            textContent: JSON.stringify(organizationJsonLd),
        },
        {
            key: "website-jsonld",
            type: "application/ld+json",
            textContent: JSON.stringify(websiteJsonLd),
        },
    ],
});

onMounted(() => {
    window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
    <a class="skip-link" href="#main-content">Przejdź do treści</a>
    <Header />
    <main id="main-content" tabindex="-1">
        <RouterView />
    </main>
    <Footer />
</template>
