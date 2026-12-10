import { ProjectCategoryModel } from "../../DB/index.js";
import { HIDDEN, EN_HINT } from "./helpers.js";
export const projectCategoryResource = {
    resource: ProjectCategoryModel,
    options: { navigation: { name: null, icon: "Folder" }, custom: { label: "تصنيفات المشروعات" }, navigationOrder: 3,
        properties: { _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN },
            name: { label: "اسم التصنيف", position: 1 }, nameEn: { label: "اسم التصنيف بالإنجليزي", position: 1.5, description: EN_HINT }, slug: { label: "الرابط المختصر", position: 2 },
            isActive: { label: "مفعّل", position: 3 }, order: { label: "ترتيب العرض", position: 4 } },
    },
};
