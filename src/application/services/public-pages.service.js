import {
  findHomeDocuments, findSiteSettings, findPublishedCustomPage, findPublishedService, findWorksDocuments,
  findPublishedProject, findPublishedBanners, findMenuPages,
} from "../../infrastructure/repositories/public-content.repository.js";

export const getHomePageData = async () => {
  const [settings, page, banners, services] = await findHomeDocuments();
  return { settings, page, banners, services };
};
export const getSiteSettings = () => findSiteSettings();
export const getCustomPageData = (slug) => findPublishedCustomPage(slug);
export const getServiceData = (slug) => findPublishedService(slug);
export const getWorksData = async () => {
  const [categories, projects] = await findWorksDocuments();
  return { categories, projects };
};
export const getProjectData = (slug) => findPublishedProject(slug);
export const getBannersFor = (placement) => findPublishedBanners(placement);
export const getMenuPages = () => findMenuPages();
