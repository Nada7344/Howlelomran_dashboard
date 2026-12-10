import { PUBLISH_STATUS_LABELS, toAvailableValues } from "../../common/enums/index.js";
import { ProjectModel } from "../../DB/index.js";
import { seoProperties, HIDDEN, EN_HINT } from "./helpers.js";
export const projectResource = {
    resource: ProjectModel,
    options: { navigation: { name: null, icon: "Briefcase" }, custom: { label: "المشروعات" }, navigationOrder: 4,
        properties: {
            _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN },
            slug: { label: "الرابط المختصر", position: 1 }, title: { label: "اسم المشروع", position: 2 },
            description: { label: "وصف المشروع", type: "textarea", position: 3 },
            titleEn: { label: "اسم المشروع بالإنجليزي", position: 2.5, description: EN_HINT },
            descriptionEn: { label: "وصف المشروع بالإنجليزي", type: "textarea", position: 3.5, description: EN_HINT },
            locationEn: { label: "الموقع بالإنجليزي", position: 4.5, description: EN_HINT },
            location: { label: "الموقع", position: 4 }, year: { label: "السنة", position: 5 },
            category: { label: "التصنيف", position: 6 }, images: { label: "الصور", description: "الصورة الأولى هي الغلاف، وتقدر تسحب الصور لتغيير ترتيبها", position: 7, isDraggable: true },
            status: { label: "حالة النشر", position: 8, availableValues: toAvailableValues(PUBLISH_STATUS_LABELS) }, order: { label: "ترتيب العرض", position: 9 },
            ...seoProperties(900),
        },
    },
};
