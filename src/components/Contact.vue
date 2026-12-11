<template>
    <section id="kontakt">
        <div class="container section-pad">
            <div class="grid-2x">
                <div class="contact-info">
                    <h2>Skontaktuj się z nami</h2>
                    <p>
                        Masz pytanie? Chcesz dołączyć do stowarzyszenia, zorganizować wydarzenie albo po prostu
                        porozmawiać?
                    </p>

                    <p>Najłatwiej złapać nas w jeden z poniższych sposobów:</p>

                    <ul>
                        <li>E-mail: <a href="mailto:kontakt@minotur.pl">kontakt@minotur.pl</a></li>
                        <li>Telefon: <a href="tel:+48455562834">+48 455 562 834</a></li>
                        <li>
                            Social media – napisz do nas na
                            <a
                                href="https://www.facebook.com/minotur.chojnice/"
                                target="_blank"
                                rel="noopener noreferrer"
                                >Facebooku</a
                            >
                            lub
                            <a
                                href="https://www.instagram.com/minotur.chojnice"
                                target="_blank"
                                rel="noopener noreferrer"
                                >Instagramie</a
                            >
                        </li>
                    </ul>

                    <p>Odpowiadamy najszybciej jak się da – chyba że akurat ktoś wpadł do galaretowatego sześcianu.</p>
                </div>
                <div>
                    <div class="card rounded">
                        <h3 class="card-title">Dane stowarzyszenia</h3>
                        <p>
                            <strong>Minotur - Chojnickie Stowarzyszenie Fantastyki i Popkultury</strong><br />
                            ul. Człuchowska 33/10<br />
                            89-600 Chojnice<br />
                        </p>
                        <p>
                            <strong>NIP</strong>: 5552147212<br />
                            <strong>REGON</strong>: 544193992<br />
                        </p>
                        <p>
                            <strong>Rachunek bankowy:</strong><br />
                            05 1020 1491 0000 4002 0137 0154
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup></script>

<style lang="scss" scoped>
.contact-info {
    max-width: 800px;
}

.card-title {
    margin-top: 0;
}

.grid-2x {
    @media screen and (min-width: 992px) {
        grid-template-columns: 2fr 1fr;
    }
}
</style>
