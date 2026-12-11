<template>
    <header>
        <div class="container">
            <RouterLink class="logo" to="/">
                <img :src="logoURL" alt="Minotur - Chojnickie Stowarzyszenie Fantastyki i Popkultury" id="logo" />
            </RouterLink>

            <button
                ref="toggleButton"
                class="menu-toggle"
                :class="{ open: isMenuOpen }"
                type="button"
                :aria-expanded="isMenuOpen"
                aria-controls="mobile-menu"
                @click="toggleMenu"
            >
                <span class="sr-only">Otwórz menu</span>
                <span aria-hidden="true" class="menu-icon"></span>
            </button>

            <nav id="main-menu">
                <NavLinks />
            </nav>
        </div>

        <div class="menu-scrim" :class="{ open: isMenuOpen }" aria-hidden="true" @click="closeMenu"></div>

        <nav
            id="mobile-menu"
            ref="mobileMenu"
            class="mobile-menu"
            :class="{ open: isMenuOpen }"
            :inert="!isMenuOpen || undefined"
            :aria-hidden="isMenuOpen ? 'false' : 'true'"
            aria-label="Menu mobilne"
        >
            <button ref="closeButton" class="menu-close" type="button" @click="closeMenu">
                <span class="sr-only">Zamknij menu</span>
                <span aria-hidden="true" class="close-icon"></span>
            </button>
            <NavLinks :on-link-click="closeMenu" />
        </nav>
    </header>
</template>

<script setup>
import logoURL from "@/assets/logo.svg";
import { nextTick, onMounted, onUnmounted, ref } from "vue";
import NavLinks from "./NavLinks.vue";

const isMenuOpen = ref(false);
const toggleButton = ref(null);
const closeButton = ref(null);
const mobileMenu = ref(null);

const toggleMenu = async () => {
    if (isMenuOpen.value) {
        closeMenu();
        return;
    }

    isMenuOpen.value = true;
    await nextTick();
    closeButton.value?.focus();
};

const closeMenu = () => {
    if (!isMenuOpen.value) {
        return;
    }

    isMenuOpen.value = false;
    toggleButton.value?.focus();
};

const getFocusableElements = () =>
    Array.from(mobileMenu.value?.querySelectorAll("a[href], button:not([disabled])") ?? []).filter(
        (element) => element.getClientRects().length > 0,
    );

const handleKeydown = (event) => {
    if (event.key === "Escape") {
        closeMenu();
        return;
    }

    if (event.key !== "Tab" || !isMenuOpen.value) {
        return;
    }

    const focusable = getFocusableElements();

    if (!focusable.length) {
        return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (!mobileMenu.value.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
};

onMounted(() => {
    window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener("keydown", handleKeydown);
});
</script>

<style lang="scss">
header {
    padding-block: 0.5rem;
    background: hsl(231, 14%, 25%);
    color: white;
    position: relative;

    .container {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
}

.logo {
    display: flex;
    align-items: center;
    gap: 2rem;
    font-family: var(--headingFont);
    font-size: 1.2em;
    font-weight: 700;
    color: var(--accent);

    #logo {
        height: 6rem;
        width: auto;
    }
}

#main-menu {
    display: none;

    @media screen and (min-width: 768px) {
        display: block;
    }
    ul {
        display: flex;
        gap: 2rem;
        font-size: 1em;
        font-weight: 500;

        @media screen and (min-width: 1200px) {
            font-size: 1.2em;
        }
    }

    li {
        list-style-type: none;
    }

    a {
        color: var(--accent);
        text-decoration: none;

        &:hover {
            text-shadow: 2px 2px 2px rgb(128 128 128 / 0.75);
        }
    }
}

.menu-toggle {
    border: none;
    background: transparent;
    width: 3rem;
    height: 3rem;
    display: grid;
    place-items: center;
    color: var(--accent);

    @media screen and (min-width: 768px) {
        display: none;
    }
}

.menu-icon {
    width: 1.6rem;
    height: 2px;
    background: currentColor;
    position: relative;
    display: inline-block;
    transition: transform 0.2s ease;

    &::before,
    &::after {
        content: "";
        position: absolute;
        left: 0;
        width: 100%;
        height: 2px;
        background: currentColor;
        transition:
            transform 0.2s ease,
            top 0.2s ease;
    }

    &::before {
        top: -0.45rem;
    }

    &::after {
        top: 0.45rem;
    }
}

.menu-toggle.open {
    .menu-icon {
        background: transparent;
    }

    .menu-icon::before {
        top: 0;
        transform: rotate(45deg);
    }

    .menu-icon::after {
        top: 0;
        transform: rotate(-45deg);
    }
}

.menu-close {
    position: absolute;
    top: 1.25rem;
    right: 1.25rem;
    width: 3rem;
    height: 3rem;
    border: none;
    background: transparent;
    display: grid;
    place-items: center;
    color: var(--accent);
}

.close-icon {
    width: 1.6rem;
    height: 2px;
    background: transparent;
    position: relative;
    display: inline-block;
}

.close-icon::before,
.close-icon::after {
    content: "";
    position: absolute;
    left: 0;
    width: 100%;
    height: 2px;
    background: currentColor;
}

.close-icon::before {
    transform: rotate(45deg);
}

.close-icon::after {
    transform: rotate(-45deg);
}

.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

.menu-scrim {
    position: fixed;
    inset: 0;
    background: rgb(0 0 0 / 0.5);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease;
    z-index: 10;

    &.open {
        opacity: 1;
        pointer-events: auto;
    }
}

.mobile-menu {
    position: fixed;
    top: 0;
    right: 0;
    width: min(78vw, 20rem);
    height: 100vh;
    padding: 6rem 2rem 2rem;
    background: hsl(231, 14%, 18%);
    transform: translateX(100%);
    visibility: hidden;
    transition:
        transform 0.3s ease,
        visibility 0.3s ease;
    z-index: 20;

    &.open {
        transform: translateX(0);
        visibility: visible;
    }

    ul {
        list-style: none;
        display: grid;
        gap: 1.5rem;
        font-size: 1.3em;
        font-weight: 600;
    }

    a {
        color: var(--accent);
        text-decoration: none;
    }

    @media screen and (min-width: 768px) {
        display: none;
    }
}
</style>
