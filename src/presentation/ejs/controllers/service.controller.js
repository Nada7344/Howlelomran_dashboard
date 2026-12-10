import { BASE_URL } from "../../../../config/config.service.js";
import { buildContact } from "../../../common/utils/contact.util.js";
import { breadcrumbSchema, serviceSchema } from "../../../common/utils/structured-data.util.js";
import { renderPage } from "../render-page.js";
import { notFoundPageHandler } from "./not-found.controller.js";
import { BannerPlacementEnum } from "../../../common/enums/index.js";
import { buildBannersBlock } from "../../../common/views/banner.view.js";
import { getSiteSettings, getServiceData, getBannersFor } from "../../../application/services/public-pages.service.js";
import { buildServiceView } from "../view-models/service.vm.js";

export const servicePageHandler = async (req, res, next) => {
  try {
    const [settings, document, banners] = await Promise.all([
      getSiteSettings(), getServiceData(req.params.slug), getBannersFor(BannerPlacementEnum.Services),
    ]);
    const contact = buildContact(settings);
    if (!document) return notFoundPageHandler(req, res, next);
    const service = buildServiceView({ service: document, whatsapp: contact.whatsapp });
    return renderPage(res, next, "pages/service", {
      pageTitle: service.titleBi, seo: service.seo, fallbackDescription: service.descriptionBi[0] || { ar: "", en: "" },
      fallbackImage: service.gallery[0]?.url || "", contact, service, banners: buildBannersBlock(banners),
      structuredData: [serviceSchema({ baseUrl: BASE_URL, service }), breadcrumbSchema({ baseUrl: BASE_URL, trail: [{ name: "الرئيسية", path: "/" }, { name: service.title, path: service.url }] })],
    });
  } catch (error) { return next(error); }
};
