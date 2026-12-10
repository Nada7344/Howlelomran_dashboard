import { BASE_URL } from "../../../../config/config.service.js";
import { buildContact } from "../../../common/utils/contact.util.js";
import { breadcrumbSchema } from "../../../common/utils/structured-data.util.js";
import { renderPage } from "../render-page.js";
import { notFoundPageHandler } from "./not-found.controller.js";
import { BannerPlacementEnum } from "../../../common/enums/index.js";
import { buildBannersBlock } from "../../../common/views/banner.view.js";
import { getSiteSettings, getCustomPageData, getBannersFor } from "../../../application/services/public-pages.service.js";
import { buildCustomPageView } from "../view-models/page.vm.js";
import { bilingual } from "../../../common/utils/bilingual.util.js";

export const customPageHandler = async (req, res, next) => {
  try {
    const [settings, document, banners] = await Promise.all([
      getSiteSettings(), getCustomPageData(req.params.slug), getBannersFor(BannerPlacementEnum.Custom),
    ]);
    const contact = buildContact(settings);
    if (!document) return notFoundPageHandler(req, res, next);
    const page = buildCustomPageView(document);
    const firstParagraph = page.blocks.flatMap((block) => block.paragraphs || [])[0] || bilingual("", "");
    return renderPage(res, next, "pages/page", {
      pageTitle: page.titleBi, seo: page.seo, fallbackDescription: firstParagraph, contact, page,
      activeNav: `page:${document.slug}`, banners: buildBannersBlock(banners),
      structuredData: [breadcrumbSchema({ baseUrl: BASE_URL, trail: [{ name: "الرئيسية", path: "/" }, { name: page.title, path: page.url }] })],
    });
  } catch (error) { return next(error); }
};
