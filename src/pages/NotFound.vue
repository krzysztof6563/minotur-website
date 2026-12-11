<template>
    <section class="not-found">
        <div class="container">
            <h1>404</h1>
            <p>Nie znaleziono strony.</p>
            <RouterLink to="/">Wróć na stronę główną</RouterLink>
        </div>
    </section>
</template>

<script setup>
import { usePageSeo } from "@/composables/usePageSeo";

usePageSeo({
    title: "404 - Nie znaleziono strony | Minotur",
    description: "Strona, której szukasz, nie istnieje lub została przeniesiona.",
    robots: "noindex, nofollow",
    canonical: false,
});
</script>

<style lang="scss" scoped>
.container {
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    padding-block: 4rem;
    text-align: center;
}
</style>
