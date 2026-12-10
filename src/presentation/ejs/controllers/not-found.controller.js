import { buildContact } from "../../../common/utils/contact.util.js";
import { getSiteSettings } from "../../../application/services/public-pages.service.js";
import { renderPage } from "../render-page.js";
import { bilingual } from "../../../common/utils/bilingual.util.js";

export const notFoundPageHandler = async (req, res, next) => {
  let contact;
  try {
    contact = buildContact(await getSiteSettings());
  } catch (error) {
    console.error("Contact settings could not be loaded for the 404 page:", error.message);
    contact = buildContact(null);
  }
  return renderPage(res, next, "pages/not-found", {
    pageTitle: bilingual("الصفحة غير موجودة", "Page Not Found"), noindex: true, canonical: false, contact,
  }, 404);
};
