import { getMenuPages } from "../application/services/public-pages.service.js";
import { pageUrl } from "../common/utils/public-url.util.js";
import { bilingual } from "../common/utils/bilingual.util.js";

// Loads the custom pages that are switched on for the top navigation, for every public page.
// They go into res.locals, so the shared layout (navbar) can list them without each controller doing it.
// The query is small and indexed by status. It is not cached, so a page published in the dashboard shows up at once.
// If the database fails, the menu is left empty instead of breaking the page.
export const menuPagesMiddleware = async (req, res, next) => {
    try {
        const pages = await getMenuPages();
        res.locals.menuPages = pages.map((page) => ({
            titleBi: bilingual(page.title, page.titleEn),
            slug: page.slug,
            url: pageUrl(page.slug),
        }));
    } catch (error) {
        console.error("Menu pages could not be loaded:", error.message);
        res.locals.menuPages = [];
    }
    next();
};
