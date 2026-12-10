import { PageTypeEnum } from "../common/enums/index.js";
import { findSitemapDocuments } from "../infrastructure/repositories/sitemap.repository.js";
import { pageUrl, projectUrl, serviceUrl } from "../common/utils/public-url.util.js";

// Published and not marked noindex. Only public detail pages are listed: the home page, custom pages,
// services, projects, and the works list (which is always public).
const newestDate = (items) => items.reduce((latest, item) => {
    if (!item.updatedAt) return latest;
    return !latest || item.updatedAt > latest ? item.updatedAt : latest;
}, null);

export const getSitemapEntries = async () => {
    const [pages, services, projects] = await findSitemapDocuments();

    return [
        ...pages.map((page) => ({
            path: page.pageType === PageTypeEnum.Home ? "/" : pageUrl(page.slug),
            updatedAt: page.updatedAt,
        })),
        { path: "/works", updatedAt: newestDate(projects) },
        ...services.map((service) => ({ path: serviceUrl(service.slug), updatedAt: service.updatedAt })),
        ...projects.map((project) => ({ path: projectUrl(project.slug), updatedAt: project.updatedAt })),
    ];
};
