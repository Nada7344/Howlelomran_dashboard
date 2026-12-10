import { BANNER_PLACEMENT_LABELS, PUBLISH_STATUS_LABELS, toAvailableValues } from "../../common/enums/index.js";
import { BannerModel } from "../../DB/index.js";
import { HIDDEN, EN_HINT } from "./helpers.js";
export const bannerResource = {
    resource: BannerModel,
    options: { navigation: { name: null, icon: "Layout" }, custom: { label: "البنرات" }, navigationOrder: 5,
        properties: { _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN },
            image: { label: "الصورة", position: 0 }, placement: { label: "مكان العرض", position: 1, availableValues: toAvailableValues(BANNER_PLACEMENT_LABELS) },
            title: { label: "العنوان", position: 2 }, subtitle: { label: "الوصف", position: 3 },
            titleEn: { label: "العنوان بالإنجليزي", position: 2.5, description: EN_HINT },
            subtitleEn: { label: "الوصف بالإنجليزي", position: 3.5, description: EN_HINT },
            link: { label: "الرابط", position: 4 }, status: { label: "حالة النشر", position: 5, availableValues: toAvailableValues(PUBLISH_STATUS_LABELS) },
            order: { label: "ترتيب العرض", position: 6 } },
    },
};
