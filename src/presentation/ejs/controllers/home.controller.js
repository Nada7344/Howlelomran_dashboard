import { BASE_URL } from "../../../../config/config.service.js";
import { organizationSchema } from "../../../common/utils/structured-data.util.js";
import { DEFAULT_SITE_TITLE, renderPage } from "../render-page.js";
import { getHomePageData } from "../../../application/services/public-pages.service.js";
import { buildHomeView } from "../view-models/home.vm.js";

export const homePageHandler = async (req, res, next) => {
  try {
    const data = await getHomePageData();
    const home = buildHomeView(data);
    return renderPage(res, next, "pages/home", {
      seo: home.seo, activeNav: "home", contact: home.contact, home,
      structuredData: [organizationSchema({
        baseUrl: BASE_URL, contact: home.contact,
        siteName: home.contact.site.name || DEFAULT_SITE_TITLE,
        socialLinks: home.contact.site.socialLinks,
      })],
    });
  } catch (error) { return next(error); }
};
