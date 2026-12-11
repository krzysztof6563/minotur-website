import { indexByBase, toKey } from "./responsive";

const isDev = import.meta.env.DEV;

const rawSrcs = import.meta.glob("./galleries/**/*.webp", { eager: true, import: "default" });
const avifSrcsets = isDev
    ? {}
    : import.meta.glob("./galleries/**/*.webp", {
          eager: true,
          import: "default",
          query: { format: "avif", as: "srcset", w: "320;640" },
      });
const webpSrcsets = isDev
    ? {}
    : import.meta.glob("./galleries/**/*.webp", {
          eager: true,
          import: "default",
          query: { format: "webp", as: "srcset", w: "320;640" },
      });

const avifByBase = indexByBase(avifSrcsets);
const webpByBase = indexByBase(webpSrcsets);
const rawByBase = indexByBase(rawSrcs);

export const getGalleryResponsiveImage = (src) => {
    const key = toKey(src);

    return {
        avif: avifByBase[key],
        webp: webpByBase[key],
        src: rawByBase[key] || src,
    };
};
