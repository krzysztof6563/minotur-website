import galleriesData from "../data/galleries.json" with { type: "json" };

export const getGalleriesForEvent = (eventSlug) => galleriesData.filter((gallery) => gallery.eventSlug === eventSlug);
