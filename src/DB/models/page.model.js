import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import {
    CUSTOM_PAGE_SECTION_TYPES, PageTypeEnum, PublishStatusEnum, unsupportedSectionsMessage, SectionButtonVariantEnum, SectionTypeEnum,
} from "../../common/enums/index.js";
import { fillUniqueSlug, seoDefinition, slugDefinition, safeUrl } from "../schemas/index.js";

const sectionItemSchema = new mongoose.Schema({
    icon: { type: String, trim: true, maxlength: 80, default: "", match: [/^[a-zA-Z0-9 -]*$/, "صيغة الأيقونة غير صحيحة"] },
    title: { type: String, trim: true, maxlength: 120, default: "" },
    body: { type: String, trim: true, maxlength: 500, default: "" },
    titleEn: { type: String, trim: true, maxlength: 120, default: "" },
    bodyEn: { type: String, trim: true, maxlength: 500, default: "" },
    order: { type: Number, default: 0 },
}, { _id: true });

const sectionButtonSchema = new mongoose.Schema({
    label: { type: String, trim: true, maxlength: 80, required: true },
    labelEn: { type: String, trim: true, maxlength: 80, default: "" },
    url: safeUrl({ maxlength: 500 }),
    variant: { type: String, enum: Object.values(SectionButtonVariantEnum), default: SectionButtonVariantEnum.Primary },
    order: { type: Number, default: 0 },
}, { _id: true });

const sectionSchema = new mongoose.Schema({
    type: { type: String, enum: Object.values(SectionTypeEnum), required: true },
    // Keep the existing section property names, but store each as one Arabic string.
    title: { type: String, trim: true, maxlength: 200, default: "" },
    body: { type: String, trim: true, maxlength: 5000, default: "" },
    content: { type: String, trim: true, maxlength: 20000, default: "" },
    // English versions of the text above. Empty means the Arabic text is shown.
    titleEn: { type: String, trim: true, maxlength: 200, default: "" },
    bodyEn: { type: String, trim: true, maxlength: 5000, default: "" },
    contentEn: { type: String, trim: true, maxlength: 20000, default: "" },
    image: { type: mongoose.Schema.Types.ObjectId, ref: "Media", default: null },
    imageAlt: { type: String, trim: true, maxlength: 200, default: "" },
    imageAltEn: { type: String, trim: true, maxlength: 200, default: "" },
    items: { type: [sectionItemSchema], default: [] },
    buttons: { type: [sectionButtonSchema], default: [] },
    ctaText: { type: String, trim: true, maxlength: 100, default: "" },
    ctaUrl: safeUrl({ maxlength: 500 }),
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
}, { _id: true });

const pageSchema = new mongoose.Schema({
    slug: slugDefinition(),
    pageType: { type: String, enum: Object.values(PageTypeEnum), default: PageTypeEnum.Custom },
    title: { type: String, trim: true, maxlength: 150, required: true },
    titleEn: { type: String, trim: true, maxlength: 150, default: "" },
    sections: { type: [sectionSchema], default: [] },
    seo: seoDefinition(),
    status: { type: String, enum: Object.values(PublishStatusEnum), default: PublishStatusEnum.Draft, index: true },
    order: { type: Number, default: 0 },
    // Custom pages only: adds the page to the top navigation (ordered by `order`).
    showInMenu: { type: Boolean, default: true },
}, { collection: "Page", timestamps: true, strict: true });

pageSchema.index({ pageType: 1 }, { unique: true, partialFilterExpression: { pageType: PageTypeEnum.Home } });
pageSchema.index({ status: 1, order: 1 });

// The public page /p/:slug only draws some section types (the hero and the services grid belong to the home page).
// A section of another type would be saved and then silently never appear, so it is rejected here.
export const findUnsupportedSectionTypes = (pageType, sections = []) => {
    if (pageType === PageTypeEnum.Home) return [];
    const unsupported = sections.map((section) => section?.type).filter((type) => type && !CUSTOM_PAGE_SECTION_TYPES.includes(type));
    return [...new Set(unsupported)];
};

pageSchema.pre("validate", async function () {
    if (this.pageType === PageTypeEnum.Home) this.slug = "home";
    else await fillUniqueSlug(this, this.title);

    const unsupported = findUnsupportedSectionTypes(this.pageType, this.sections);
    if (unsupported.length) {
        this.invalidate("sections", unsupportedSectionsMessage(unsupported));
    }
});
export const PageModel = mongoose.models.Page || mongoose.model("Page", pageSchema);
