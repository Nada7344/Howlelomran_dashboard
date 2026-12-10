import { BASE_URL } from "../../../../config/config.service.js";
import { buildContact } from "../../../common/utils/contact.util.js";
import { breadcrumbSchema, projectSchema } from "../../../common/utils/structured-data.util.js";
import { renderPage } from "../render-page.js";
import { notFoundPageHandler } from "./not-found.controller.js";
import { BannerPlacementEnum } from "../../../common/enums/index.js";
import { buildBannersBlock } from "../../../common/views/banner.view.js";
import { getSiteSettings, getWorksData, getProjectData, getBannersFor } from "../../../application/services/public-pages.service.js";
import { buildWorksView, buildProjectView } from "../view-models/works.vm.js";
import { bilingual } from "../../../common/utils/bilingual.util.js";

const HOME_CRUMB = { name: "الرئيسية", path: "/" };
const WORKS_CRUMB = { name: "الأعمال", path: "/works" };

export const worksPageHandler = async (req, res, next) => {
  try {
    const categorySlug = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const [settings, data, banners] = await Promise.all([getSiteSettings(), getWorksData(), getBannersFor(BannerPlacementEnum.Works)]);
    const contact = buildContact(settings);
    const works = buildWorksView({ ...data, categorySlug });
    return renderPage(res, next, "pages/works", {
      // Titles and descriptions as on the original site ("معرض أعمال" / "Portfolio").
      pageTitle: bilingual("معرض أعمال", "Portfolio"),
      fallbackDescription: bilingual(
        "مشروعات حول العمران للمقاولات العامة، من الأساسات حتى التشطيب.",
        "A curated tour of our most prominent completed projects. From solid concrete foundations to precise architectural finishes, every image tells a story of quality and commitment.",
      ),
      activeNav: "works", contact, works, banners: buildBannersBlock(banners),
      structuredData: [breadcrumbSchema({ baseUrl: BASE_URL, trail: [HOME_CRUMB, WORKS_CRUMB] })],
    });
  } catch (error) { return next(error); }
};

export const projectPageHandler = async (req, res, next) => {
  try {
    const [settings, document] = await Promise.all([getSiteSettings(), getProjectData(req.params.slug)]);
    const contact = buildContact(settings);
    if (!document) return notFoundPageHandler(req, res, next);
    const project = buildProjectView({ project: document, whatsapp: contact.whatsapp });
    return renderPage(res, next, "pages/project", {
      pageTitle: project.titleBi, seo: project.seo, fallbackDescription: project.descriptionBi[0] || { ar: "", en: "" },
      fallbackImage: project.gallery[0]?.url || "", activeNav: "works", contact, project,
      structuredData: [projectSchema({ baseUrl: BASE_URL, project }), breadcrumbSchema({ baseUrl: BASE_URL, trail: [HOME_CRUMB, WORKS_CRUMB, { name: project.title, path: project.url }] })],
    });
  } catch (error) { return next(error); }
};
