// Arabic names for the enum values, shown in the dashboard (select lists and record views)
// and in validation messages. Keep the labels free of punctuation: AdminJS runs them through
// lodash startCase when it shows a saved value, and that removes characters such as "/" and "-".
import { BannerPlacementEnum } from "./banner.enum.js";
import { CUSTOM_PAGE_SECTION_TYPES, PageTypeEnum, PublishStatusEnum, SectionButtonVariantEnum, SectionTypeEnum } from "./page.enum.js";
import { RedirectStatusEnum } from "./redirect.enum.js";

export const PUBLISH_STATUS_LABELS = Object.freeze({
    [PublishStatusEnum.Draft]: "مسودة",
    [PublishStatusEnum.Published]: "منشور",
    [PublishStatusEnum.Unpublished]: "غير منشور",
});

export const PAGE_TYPE_LABELS = Object.freeze({
    [PageTypeEnum.Home]: "الصفحة الرئيسية",
    [PageTypeEnum.Custom]: "صفحة مخصصة",
});

export const SECTION_TYPE_LABELS = Object.freeze({
    [SectionTypeEnum.Hero]: "واجهة الصفحة الرئيسية",
    [SectionTypeEnum.About]: "من نحن",
    [SectionTypeEnum.Services]: "الخدمات",
    [SectionTypeEnum.Why]: "لماذا نحن",
    [SectionTypeEnum.Article]: "مقال",
    [SectionTypeEnum.Contact]: "تواصل معنا",
    [SectionTypeEnum.Custom]: "قسم مخصص",
});

export const BUTTON_VARIANT_LABELS = Object.freeze({
    [SectionButtonVariantEnum.Primary]: "أساسي",
    [SectionButtonVariantEnum.Secondary]: "ثانوي",
    [SectionButtonVariantEnum.Whatsapp]: "واتساب",
    [SectionButtonVariantEnum.Call]: "اتصال",
});

export const BANNER_PLACEMENT_LABELS = Object.freeze({
    [BannerPlacementEnum.Home]: "الصفحة الرئيسية",
    [BannerPlacementEnum.Works]: "صفحة الأعمال",
    [BannerPlacementEnum.Services]: "صفحات الخدمات",
    [BannerPlacementEnum.Custom]: "الصفحات المخصصة",
});

export const REDIRECT_STATUS_LABELS = Object.freeze({
    [RedirectStatusEnum.Permanent]: "دائم 301",
    [RedirectStatusEnum.Temporary]: "مؤقت 302",
});

// { draft: "مسودة", ... } -> [{ value: "draft", label: "مسودة" }, ...] for the AdminJS `availableValues` option.
export const toAvailableValues = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

// Shown when a custom page has a section type it cannot display (model validation and the dashboard form).
export const unsupportedSectionsMessage = (unsupportedTypes) => {
    const names = unsupportedTypes.map((type) => SECTION_TYPE_LABELS[type] || type).join("، ");
    const allowed = CUSTOM_PAGE_SECTION_TYPES.map((type) => SECTION_TYPE_LABELS[type]).join("، ");
    return `الصفحات المخصصة لا تعرض الأقسام التالية: ${names}. الأقسام المسموحة: ${allowed}`;
};
