import { PageModel } from "../../DB/index.js";
import { PAGE_TYPE_LABELS, PUBLISH_STATUS_LABELS, SECTION_TYPE_LABELS, BUTTON_VARIANT_LABELS, toAvailableValues } from "../../common/enums/index.js";
import { assignSectionOrder } from "../hooks/section-order.hook.js";
import { validateSectionTypes } from "../hooks/section-validation.hook.js";
import { seoProperties, HIDDEN, EN_HINT } from "./helpers.js";

// Sections, their items and buttons are sorted by their `order` number (the hook gives new rows the next number),
// so dragging rows around is turned off: it would change the form order but not the order on the site.
const sectionProperties = {
    sections: { label: "أقسام الصفحة", position: 20, isDraggable: false },
    "sections._id": { label: "المعرّف", isVisible: HIDDEN },
    "sections.type": { label: "نوع القسم", availableValues: toAvailableValues(SECTION_TYPE_LABELS) },
    "sections.title": { label: "عنوان القسم", description: "لتلوين كلمة في العنوان اكتبها بين نجمتين، مثال: نبني *المستقبل*" },
    "sections.body": { label: "النص", type: "textarea", props: { rows: 6 } },
    "sections.content": { label: "محتوى إضافي", type: "textarea", props: { rows: 8 } },
    "sections.titleEn": { label: "عنوان القسم بالإنجليزي", description: EN_HINT },
    "sections.bodyEn": { label: "النص بالإنجليزي", type: "textarea", props: { rows: 6 }, description: EN_HINT },
    "sections.contentEn": { label: "محتوى إضافي بالإنجليزي", type: "textarea", props: { rows: 4 }, description: EN_HINT },
    "sections.image": { label: "الصورة" },
    "sections.imageAlt": { label: "النص البديل للصورة" },
    "sections.imageAltEn": { label: "النص البديل للصورة بالإنجليزي", description: EN_HINT },
    "sections.order": { label: "ترتيب القسم" },
    "sections.isVisible": { label: "ظاهر في الصفحة" },
    // Replaced by the section buttons; the public pages do not read them.
    "sections.ctaText": { label: "نص الزر القديم", isVisible: HIDDEN },
    "sections.ctaUrl": { label: "رابط الزر القديم", isVisible: HIDDEN },
    "sections.items": { label: "العناصر", isDraggable: false },
    "sections.items._id": { label: "المعرّف", isVisible: HIDDEN },
    "sections.items.icon": { label: "الأيقونة" },
    "sections.items.title": { label: "عنوان العنصر" },
    "sections.items.body": { label: "نص العنصر", type: "textarea", props: { rows: 3 } },
    "sections.items.titleEn": { label: "عنوان العنصر بالإنجليزي", description: EN_HINT },
    "sections.items.bodyEn": { label: "نص العنصر بالإنجليزي", type: "textarea", props: { rows: 3 }, description: EN_HINT },
    "sections.items.order": { label: "ترتيب العنصر" },
    "sections.buttons": { label: "الأزرار", isDraggable: false },
    "sections.buttons._id": { label: "المعرّف", isVisible: HIDDEN },
    "sections.buttons.label": { label: "نص الزر" },
    "sections.buttons.labelEn": { label: "نص الزر بالإنجليزي", description: EN_HINT },
    "sections.buttons.url": { label: "رابط الزر" },
    "sections.buttons.variant": { label: "شكل الزر", availableValues: toAvailableValues(BUTTON_VARIANT_LABELS) },
    "sections.buttons.order": { label: "ترتيب الزر" },
};

export const pageResource = {
    resource: PageModel,
    options: {
        navigation: { name: null, icon: "FileText" }, custom: { label: "الصفحات" }, navigationOrder: 1,
        properties: {
            _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN },
            slug: { label: "الرابط المختصر", position: 1 },
            pageType: { label: "نوع الصفحة", position: 2, availableValues: toAvailableValues(PAGE_TYPE_LABELS) },
            title: { label: "عنوان الصفحة", position: 3 },
            titleEn: { label: "عنوان الصفحة بالإنجليزي", position: 3.5, description: EN_HINT },
            status: { label: "حالة النشر", position: 4, availableValues: toAvailableValues(PUBLISH_STATUS_LABELS) },
            order: { label: "ترتيب العرض", position: 5 },
            showInMenu: { label: "تظهر في القائمة العلوية", position: 6, description: "للصفحات المخصصة فقط. الصفحة اللي متنشرة وعليها العلامة بتظهر في القائمة" },
            ...sectionProperties,
            ...seoProperties(900),
        },
        actions: {
            new: { before: [assignSectionOrder, validateSectionTypes] },
            edit: { before: [assignSectionOrder, validateSectionTypes] },
            delete: { isAccessible: ({ record }) => record?.get("pageType") !== "home" },
            bulkDelete: { isAccessible: false },
        },
    },
};
