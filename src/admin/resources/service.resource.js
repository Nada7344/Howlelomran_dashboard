import { PUBLISH_STATUS_LABELS, toAvailableValues } from "../../common/enums/index.js";
import { ServiceModel } from "../../DB/index.js";
import { seoProperties, HIDDEN, EN_HINT } from "./helpers.js";
export const serviceResource = {
    resource: ServiceModel,
    options: { navigation: { name: null, icon: "Tool" }, custom: { label: "الخدمات" }, navigationOrder: 2,
        properties: {
            _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN },
            slug: { label: "الرابط المختصر", position: 1 }, title: { label: "اسم الخدمة", position: 2 },
            description: { label: "وصف الخدمة", type: "textarea", position: 3 },
            titleEn: { label: "اسم الخدمة بالإنجليزي", position: 2.5, description: EN_HINT },
            descriptionEn: { label: "وصف الخدمة بالإنجليزي", type: "textarea", position: 3.5, description: EN_HINT },
            icon: { label: "الأيقونة", position: 4 }, whatsappMessage: { label: "رسالة واتساب", position: 5 },
            images: { label: "الصور", description: "الصورة الأولى هي الأساسية، وتقدر تسحب الصور لتغيير ترتيبها", position: 6, isDraggable: true }, status: { label: "حالة النشر", position: 7, availableValues: toAvailableValues(PUBLISH_STATUS_LABELS) },
            order: { label: "ترتيب العرض", position: 8 }, ...seoProperties(900),
        },
    },
};
