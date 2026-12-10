// Service detail: builds the view object from one already-loaded, published service.
import { DEFAULT_QUOTE_MESSAGE, withWhatsappMessage } from "../../../common/utils/contact.util.js";
import { toGallery } from "../../../common/utils/media.util.js";
import { splitParagraphs } from "../../../common/utils/text.util.js";
import { bilingual, bilingualParagraphs } from "../../../common/utils/bilingual.util.js";
import { toSeoView } from "../../../common/utils/seo.util.js";

import { serviceUrl } from "../../../common/utils/public-url.util.js";
export { serviceUrl };

export const buildServiceView = ({ service, whatsapp = "" }) => ({
    title: service.title || "",
    titleBi: bilingual(service.title, service.titleEn),
    url: serviceUrl(service.slug),
    icon: service.icon || "fas fa-hard-hat",
    description: splitParagraphs(service.description),
    descriptionBi: bilingualParagraphs(service.description, service.descriptionEn),
    gallery: toGallery(service.images, bilingual(service.title, service.titleEn)),
    quoteLink: withWhatsappMessage(
        whatsapp,
        service.whatsappMessage || `${DEFAULT_QUOTE_MESSAGE} (خدمة ${service.title})`,
    ),
    seo: toSeoView(service.seo),
});
