<template>
    <div class="hero">
        <Picture
            src="/assets/images/hero-stowarzyszenie-minotur.webp"
            alt="Stowarzyszenie Minotur"
            class="w-100"
            sizes="100vw"
            loading="eager"
            fetchpriority="high"
        />
        <div class="overlay">
            <div class="bottom-wrap">
                <div class="hero-text">
                    <h1>
                        Minotur <br />
                        <span class="hero-subtitle">Chojnickie Stowarzyszenie Fantastyki i Popkultury</span>
                    </h1>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import Picture from "./utilities/Picture.vue";
</script>

<style lang="scss">
.hero {
    position: relative;

    img {
        width: 100%;
        height: auto;
        aspect-ratio: 2 / 3;
        object-fit: cover;
        object-position: bottom;

        @media screen and (min-width: 768px) {
            aspect-ratio: 5 / 4.5;
        }

        @media screen and (min-width: 1200px) {
            aspect-ratio: 16 / 8;
        }
    }

    .overlay {
        background: linear-gradient(to bottom, rgb(0 0 0 / 0), rgb(0 0 0 / 0.3) 30%, rgb(0 0 0 / 1));
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;

        .bottom-wrap {
            position: absolute;
            bottom: 2rem;
            left: 1rem;
            width: 80%;
            line-height: 1.2;

            @media screen and (min-width: 992px) {
                bottom: 7rem;
                left: 5rem;
            }

            h1::first-line {
                font-size: 1.75em;
            }
        }
    }

    .hero-text {
        h1 {
            color: white;
        }

        .hero-subtitle {
            text-transform: lowercase;
            font-size: 0.8em;
        }
    }
}
</style>
