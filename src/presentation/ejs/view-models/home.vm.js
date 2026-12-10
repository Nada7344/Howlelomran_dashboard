import { SectionTypeEnum } from "../../../common/enums/index.js";
import { buildContact, withWhatsappMessage } from "../../../common/utils/contact.util.js";
import { toSeoView } from "../../../common/utils/seo.util.js";
import { serviceUrl } from "../../../common/utils/public-url.util.js";
import { KNOWN_SECTION_TYPES, byOrder, toSectionView } from "../../../common/views/section.view.js";
import { buildBannersBlock } from "../../../common/views/banner.view.js";
import { bilingual } from "../../../common/utils/bilingual.util.js";
import { IMAGE_WIDTHS, mediaAltBi, mediaUrl } from "../../../common/utils/media.util.js";

// Used when the dashboard has no services section, so the services grid still gets its header.
// It is placed after the "about" section.
const DEFAULT_SERVICES_SECTION = Object.freeze({
    type: SectionTypeEnum.Services,
    content: "خدماتنا",
    contentEn: "Our Services",
    title: "حلول *إنشائية* شاملة",
    titleEn: "Comprehensive *Construction* Solutions",
    body: "نقدم مجموعة متكاملة من خدمات المقاولات لتلبية احتياجات القطاع الخاص والحكومي بأعلى كفاءة.",
    bodyEn: "We provide a comprehensive range of contracting services to meet private and government sector needs with the highest efficiency.",
});

const DEFAULT_SERVICE_MESSAGE = "السلام عليكم، أود طلب سعر لمشروعي";

const toServiceView = (service, whatsapp) => {
    const media = (service.images || []).find((item) => item?.secureUrl);
    return {
        title: service.title,
        titleBi: bilingual(service.title, service.titleEn),
        url: serviceUrl(service.slug),
        description: service.description || "",
        descriptionBi: bilingual(service.description, service.descriptionEn),
        icon: service.icon || "fas fa-hard-hat",
        image: mediaUrl(media, IMAGE_WIDTHS.card),
        imageAltBi: mediaAltBi(media, bilingual(service.title, service.titleEn)),
        link: withWhatsappMessage(
            whatsapp,
            service.whatsappMessage || `${DEFAULT_SERVICE_MESSAGE} (خدمة ${service.title})`,
        ),
    };
};

// Builds the home page from already-loaded documents. It does not touch the database,
// so it can be tested with plain objects. Only published content should be passed in.
export const buildHomeView = ({ settings, page, banners = [], services = [] }) => {
    const contact = buildContact(settings);

    // No published home page means an empty body. Unpublishing the page is a deliberate choice in the dashboard.
    if (!page) return { contact, seo: toSeoView(null), blocks: [] };

    const blocks = [];

    const bannersBlock = buildBannersBlock(banners, "banners");
    if (bannersBlock) blocks.push(bannersBlock);

    const serviceViews = services.map((service) => toServiceView(service, contact.whatsapp));

    const allSections = page.sections || [];
    const hasServicesSection = allSections.some((section) => section.type === SectionTypeEnum.Services);

    const visibleSections = byOrder(allSections).filter(
        (section) => section.isVisible !== false && KNOWN_SECTION_TYPES.has(section.type),
    );

    for (const section of visibleSections) {
        if (section.type === SectionTypeEnum.Services) {
            if (serviceViews.length) blocks.push({ ...toSectionView(section), services: serviceViews });
            continue;
        }
        blocks.push(toSectionView(section));
    }

    // The dashboard has no services section yet (sections seeded before phase 3). Show the default header after "about".
    if (!hasServicesSection && serviceViews.length) {
        let anchor = blocks.findIndex((block) => block.type === SectionTypeEnum.About);
        if (anchor === -1) anchor = blocks.findIndex((block) => block.type === SectionTypeEnum.Hero);
        blocks.splice(anchor + 1, 0, { ...toSectionView(DEFAULT_SERVICES_SECTION), services: serviceViews });
    }

    return {
        seo: toSeoView(page.seo),
        blocks,
        contact,
    };
};

