const isDev = import.meta.env.DEV;

const rawSrcs = import.meta.glob(["./**/*.webp", "!./galleries/**/*.webp"], { eager: true, import: "default" });
const avifSrcsets = isDev
    ? {}
    : import.meta.glob(["./**/*.webp", "!./galleries/**/*.webp"], {
          eager: true,
          import: "default",
          query: { format: "avif", as: "srcset", w: "300;640;960;1280;1600" },
      });
const webpSrcsets = isDev
    ? {}
    : import.meta.glob(["./**/*.webp", "!./galleries/**/*.webp"], {
          eager: true,
          import: "default",
          query: { format: "webp", as: "srcset", w: "300;640;960;1280;1600" },
      });
const fallbackSrcs = isDev
    ? {}
    : import.meta.glob(["./**/*.webp", "!./galleries/**/*.webp"], {
          eager: true,
          import: "default",
          query: { w: "1600" },
      });

const stripQuery = (key) => key.split("?")[0];

export const indexByBase = (modules) =>
    Object.fromEntries(Object.entries(modules).map(([key, value]) => [stripQuery(key), value]));

export const toKey = (src) => {
    const cleanSrc = src.split("?")[0];
    const assetsPrefix = "/assets/images/";
    const prefixIndex = cleanSrc.indexOf(assetsPrefix);
    if (prefixIndex !== -1) {
        const relativePath = cleanSrc.slice(prefixIndex + assetsPrefix.length);
        return `./${relativePath}`;
    }
    const filename = cleanSrc.split("/").pop();
    return `./${filename}`;
};

const avifByBase = indexByBase(avifSrcsets);
const webpByBase = indexByBase(webpSrcsets);
const fallbackByBase = indexByBase(fallbackSrcs);
const rawByBase = indexByBase(rawSrcs);

export const getResponsiveImage = (src) => {
    const key = toKey(src);

    return {
        avif: avifByBase[key],
        webp: webpByBase[key],
        src: fallbackByBase[key] || rawByBase[key] || src,
    };
};
