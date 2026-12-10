// Works page and project detail: builds the view objects from already-loaded, published documents.
// Nothing here touches the database, so it can be tested with plain objects.
import { withWhatsappMessage } from "../../../common/utils/contact.util.js";
import { toGallery } from "../../../common/utils/media.util.js";
import { splitParagraphs } from "../../../common/utils/text.util.js";
import { bilingual, bilingualParagraphs } from "../../../common/utils/bilingual.util.js";
import { toSeoView } from "../../../common/utils/seo.util.js";

import { projectUrl, categoryUrl } from "../../../common/utils/public-url.util.js";
export { projectUrl, categoryUrl };

const toCategoryFilter = (category) => ({
    name: category.name || "",
    nameBi: bilingual(category.name, category.nameEn),
    slug: category.slug,
    url: categoryUrl(category.slug),
});

const toCard = (project) => ({
    title: project.title || "",
    titleBi: bilingual(project.title, project.titleEn),
    url: projectUrl(project.slug),
    location: project.location || "",
    locationBi: bilingual(project.location, project.locationEn),
    year: project.year || "",
    categorySlug: project.category?.slug || "",
    categoryName: project.category?.name || "",
    categoryBi: bilingual(project.category?.name, project.category?.nameEn),
    cover: toGallery(project.images, bilingual(project.title, project.titleEn))[0] || null,
});

// categories: active ones, already in display order. projects: published ones, already in display order.
// categorySlug (from the query string) narrows the grid. An unknown slug shows every project.
export const buildWorksView = ({ categories = [], projects = [], categorySlug = "" }) => {
    const selected = categories.find((category) => category.slug === categorySlug) || null;
    const cards = projects
        .map(toCard)
        .filter((card) => !selected || card.categorySlug === selected.slug);

    return {
        categories: categories.map(toCategoryFilter),
        selectedSlug: selected ? selected.slug : "",
        projects: cards,
        isEmpty: cards.length === 0,
    };
};

export const buildProjectView = ({ project, whatsapp = "" }) => ({
    title: project.title || "",
    titleBi: bilingual(project.title, project.titleEn),
    url: projectUrl(project.slug),
    description: splitParagraphs(project.description),
    descriptionBi: bilingualParagraphs(project.description, project.descriptionEn),
    location: project.location || "",
    locationBi: bilingual(project.location, project.locationEn),
    year: project.year || "",
    categoryName: project.category?.name || "",
    categoryBi: bilingual(project.category?.name, project.category?.nameEn),
    gallery: toGallery(project.images, bilingual(project.title, project.titleEn)),
    quoteLink: withWhatsappMessage(whatsapp, `السلام عليكم، أود الاستفسار عن مشروع: ${project.title}`),
    seo: toSeoView(project.seo),
});
