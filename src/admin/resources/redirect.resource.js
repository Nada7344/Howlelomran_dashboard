import { REDIRECT_STATUS_LABELS, toAvailableValues } from "../../common/enums/index.js";
import { RedirectModel } from "../../DB/index.js";

// Redirects are part of SEO (old links keep their ranking after a page moves).
export const redirectResource = {
    resource: RedirectModel,
    options: {
        navigation: { name: null, icon: "Link" }, custom: { label: "SEO والتحويلات" },
        navigationOrder: 7,
        properties: {
            from: { label: "من الرابط القديم", description: "مثال: /ar/old-page", position: 1 },
            to: { label: "إلى الرابط الجديد", description: "مسار داخل الموقع مثل /works أو رابط كامل https://", position: 2 },
            statusCode: { label: "نوع التحويل", position: 3, availableValues: toAvailableValues(REDIRECT_STATUS_LABELS) },
            isActive: { label: "مفعّل", position: 4 },
            note: { label: "ملاحظة", position: 5 },
        },
    },
};
