// Custom page (/p/:slug): builds the view from one already-loaded, published page.
// Nothing here touches the database, so it can be tested with plain objects.
import { byOrder, toSectionView } from "../../../common/views/section.view.js";
import { toSeoView } from "../../../common/utils/seo.util.js";
import { bilingual } from "../../../common/utils/bilingual.util.js";

import { CUSTOM_PAGE_SECTION_TYPES as CUSTOM_PAGE_SECTION_TYPE_LIST } from "../../../common/enums/index.js";

// Sections a custom page can show. The hero and the services grid are part of the home page layout,
// so they are not used on custom pages.
export const CUSTOM_PAGE_SECTION_TYPES = new Set(CUSTOM_PAGE_SECTION_TYPE_LIST);

import { pageUrl } from "../../../common/utils/public-url.util.js";
export { pageUrl };

export const buildCustomPageView = (page) => ({
    title: page.title || "",
    titleBi: bilingual(page.title, page.titleEn),
    url: pageUrl(page.slug),
    blocks: byOrder(page.sections || [])
        .filter((section) => section.isVisible !== false && CUSTOM_PAGE_SECTION_TYPES.has(section.type))
        .map(toSectionView),
    seo: toSeoView(page.seo),
});
