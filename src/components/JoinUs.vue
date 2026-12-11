<template>
    <section id="członkostwo">
        <div class="container section-pad">
            <h2>Dołącz do nas!</h2>
            <div class="grid-2x">
                <div class="left">
                    <Picture
                        src="/assets/images/dolacz-do-nas.webp"
                        alt="Dołącz do Minotura"
                        class="w-100 rounded"
                        sizes="(min-width: 992px) 50vw, 100vw"
                    />
                </div>

                <div class="right">
                    <p>
                        <span class="lead">Chcesz dołączyć do Minotura?</span><br /><br />
                        Jeśli fantastyka, gry, popkultura i wspólne organizowanie wydarzeń jest Ci bliskie, zapraszamy
                        do naszego stowarzyszenia.
                    </p>

                    <p>Dołączenie jest proste:</p>
                    <ol>
                        <li>Zapoznaj się z regulaminem stowarzyszenia.</li>
                        <li>Pobierz i wypełnij deklarację członkowską.</li>
                        <li>Uzupełnij wymaganą klauzule RODO.</li>
                        <li>
                            Wyślij komplet dokumentów na adres:
                            <a href="mailto:kontakt@minotur.pl">kontakt@minotur.pl</a>
                        </li>
                    </ol>

                    <p>Po otrzymaniu dokumentów odezwiemy się do Ciebie z informacją o dalszych etapach.</p>

                    <p class="downloads-label">Pobierz dokumenty:</p>
                    <div class="buttons">
                        <a class="btn btn-primary" :href="statueLink" target="_blank" rel="noopener noreferrer"
                            >regulamin stowarzyszenia</a
                        >
                        <a class="btn btn-primary" :href="declarationLink">deklaracja członkowska</a>
                        <a class="btn btn-primary" :href="rodoLink" target="_blank" rel="noopener noreferrer"
                            >klauzula RODO</a
                        >
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import Picture from "./utilities/Picture.vue";
import statueLink from "@/assets/files/01_Regulamin_Stowarzyszenia.pdf";
import declarationLink from "@/assets/files/02_Deklaracja_członkowska.pdf";
import rodoLink from "@/assets/files/02_Klauzula_RODO.pdf";
</script>

<style lang="scss" scoped>
.right {
    display: flex;
    flex-direction: column;
    justify-content: center;

    ol {
        margin-top: 0;
    }
}

.lead {
    font-weight: bold;
    font-size: 1.5em;
}

.downloads-label {
    color: white;
}

.buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}
</style>
