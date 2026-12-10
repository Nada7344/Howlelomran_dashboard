import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

import { PROJECT_ROOT } from "../../../config/config.service.js";
import { ALLOWED_IMAGE_FORMATS } from "../../common/services/cloudinary.service.js";
import { PageTypeEnum, PublishStatusEnum, SectionButtonVariantEnum } from "../../common/enums/index.js";
import {
    MediaModel,
    PageModel,
    ProjectCategoryModel,
    ProjectModel,
    ServiceModel,
    SettingsModel,
} from "../models/index.js";
import { CURRENT_CONTENT } from "./current-content.data.js";
import { HOME_PAGE_CONTENT } from "./current-content.home.js";
import {
    EN_CATEGORIES, EN_HOME_SECTIONS, EN_IMAGE_ALTS, EN_PROJECTS, EN_SERVICES, EN_SETTINGS,
} from "./current-content.en.js";

// Seeds the dashboard with the text and images of the current static site.
//
// Safe to run more than once:
// - Existing records are never overwritten, so edits made in the dashboard are kept.
// - Each image is uploaded to Cloudinary once. Later runs reuse the Media record.
// - Settings fields are only filled when they are empty.
// - English fields are only filled when they are empty (see backfillEnglishContent).

const IMAGE_DIR = path.join(PROJECT_ROOT, "frontend", "assets", "images");
const PUBLIC_ID_PREFIX = "hawlomran";
const FORMAT_TO_MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

const createCounter = () => ({ created: 0, skipped: 0, uploaded: 0, reusedImages: 0 });

// Uploads a local file or a remote URL. If the image already exists on Cloudinary
// (for example, after a failed run), its metadata is read instead.
const uploadToCloudinary = async ({ source, publicId }) => {
    try {
        return await cloudinary.uploader.upload(source, {
            public_id: publicId,
            resource_type: "image",
            overwrite: false,
            allowed_formats: ALLOWED_IMAGE_FORMATS,
        });
    } catch (error) {
        if (!/already exists/i.test(error.message)) throw error;
        return cloudinary.api.resource(publicId, { resource_type: "image" });
    }
};

// Returns the Media record for an image, uploading it only when it does not exist yet.
const ensureMedia = async ({ publicId, source, alt, title, counter }) => {
    const existing = await MediaModel.findOne({ publicId }).exec();
    if (existing) {
        counter.reusedImages++;
        return existing;
    }

    const result = await uploadToCloudinary({ source, publicId });
    // Local files keep their name. Remote images (URLs) use the last part of the public id.
    const fileName = (source.startsWith("http") ? publicId.split("/").pop() : path.basename(source)).slice(0, 255);
    const media = new MediaModel({
        publicId: result.public_id,
        filename: fileName,
        originalFilename: fileName,
        mimeType: FORMAT_TO_MIME[result.format] || `image/${result.format}`,
        size: result.bytes || 0,
        alt: alt.slice(0, 200),
        title: title.slice(0, 150),
    });
    await media.save();
    counter.uploaded++;
    return media;
};

const localImage = (fileName) => path.join(IMAGE_DIR, fileName);
const publicIdFor = (...parts) => [PUBLIC_ID_PREFIX, ...parts].join("/");

// Sets only the settings fields that are empty in the database.
const fillEmptySettings = (settings, values) => {
    const filled = [];
    for (const [key, value] of Object.entries(values)) {
        if (!value) continue;
        const current = settings.get(key);
        const isEmpty = Array.isArray(current) ? current.length === 0 : !current;
        if (isEmpty) {
            settings.set(key, value);
            filled.push(key);
        }
    }
    return filled;
};

// Sets only the fields that are empty in the database. Returns how many were set.
const fillEmptyFields = (doc, values) => {
    let filled = 0;
    for (const [key, value] of Object.entries(values)) {
        if (!value) continue;
        if (!doc.get(key)) {
            doc.set(key, value);
            filled++;
        }
    }
    return filled;
};

// Adds the English text to records that do not have it yet, including records created before the English fields existed.
// Text the dashboard already has (typed by hand or changed later) is never replaced.
const backfillEnglishContent = async (log) => {
    let total = 0;

    const settings = await SettingsModel.findOne({ key: "main" }).exec();
    if (settings) {
        const filled = fillEmptyFields(settings, EN_SETTINGS);
        if (filled) await settings.save();
        total += filled;
    }

    for (const [slug, name] of Object.entries(EN_CATEGORIES)) {
        const category = await ProjectCategoryModel.findOne({ slug }).exec();
        if (!category) continue;
        const filled = fillEmptyFields(category, { nameEn: name });
        if (filled) await category.save();
        total += filled;
    }

    for (const [slug, en] of Object.entries(EN_SERVICES)) {
        const service = await ServiceModel.findOne({ slug }).exec();
        if (!service) continue;
        const filled = fillEmptyFields(service, { titleEn: en.title, descriptionEn: en.description });
        if (filled) await service.save();
        total += filled;
    }

    for (const [slug, en] of Object.entries(EN_PROJECTS)) {
        const project = await ProjectModel.findOne({ slug }).exec();
        if (!project) continue;
        const filled = fillEmptyFields(project, { titleEn: en.title, descriptionEn: en.description, locationEn: en.location });
        if (filled) await project.save();
        total += filled;
    }

    // Alt text of the images: Media records first, then the image of each section on every page.
    for (const [ar, en] of Object.entries(EN_IMAGE_ALTS)) {
        const result = await MediaModel.updateMany(
            { alt: ar, altEn: { $in: ["", null] } },
            { $set: { altEn: en } },
        ).exec();
        total += result.modifiedCount ?? 0;
    }

    for (const page of await PageModel.find({ "sections.imageAlt": { $in: Object.keys(EN_IMAGE_ALTS) } }).exec()) {
        let filled = 0;
        for (const section of page.sections) {
            filled += fillEmptyFields(section, { imageAltEn: EN_IMAGE_ALTS[section.imageAlt] });
        }
        if (filled) await page.save();
        total += filled;
    }

    const page = await PageModel.findOne({ pageType: PageTypeEnum.Home }).exec();
    if (page) {
        let filled = 0;
        for (const section of page.sections) {
            const en = EN_HOME_SECTIONS[section.type];
            if (!en) continue;
            filled += fillEmptyFields(section, { titleEn: en.title, bodyEn: en.body, contentEn: en.content });
            (en.items || []).forEach((item, index) => {
                const target = section.items[index];
                if (target) filled += fillEmptyFields(target, { titleEn: item.title, bodyEn: item.body });
            });
            (en.buttons || []).forEach((label, index) => {
                const target = section.buttons[index];
                if (target) filled += fillEmptyFields(target, { labelEn: label });
            });
        }
        if (filled) await page.save();
        total += filled;
    }

    log(`الترجمة الإنجليزية: تمت تعبئة ${total} حقل فاضي`);
    return total;
};

const toItems = (items = []) => items.map((item, index) => ({ title: item.title, body: item.body || "", order: index }));
const toButtons = (buttons = []) => buttons.map((button, index) => ({
    label: button.label,
    url: button.url,
    variant: button.variant || SectionButtonVariantEnum.Primary,
    order: index,
}));

const seedSettings = async (counter, log) => {
    const settings = await SettingsModel.findOne({ key: "main" }).exec();
    const { companyName, phones, email, address, mapUrl, whatsapp } = CURRENT_CONTENT.settings;
    const filled = fillEmptySettings(settings, {
        companyName, phones, email, address, mapUrl, "socials.whatsapp": whatsapp,
    });
    if (filled.length) await settings.save();
    counter.created += filled.length ? 1 : 0;
    log(`الإعدادات: ${filled.length ? `تمت تعبئة ${filled.length} حقل` : "كل الحقول مملوءة بالفعل"}`);
};

const seedCategories = async (counter) => {
    const bySlug = new Map();
    for (const category of CURRENT_CONTENT.categories) {
        const existing = await ProjectCategoryModel.findOne({ slug: category.slug }).exec();
        if (existing) {
            counter.skipped++;
            bySlug.set(category.slug, existing);
            continue;
        }
        const created = await ProjectCategoryModel.create({ ...category, isActive: true });
        counter.created++;
        bySlug.set(category.slug, created);
    }
    return bySlug;
};

const seedServices = async (counter) => {
    for (const service of CURRENT_CONTENT.services) {
        if (await ServiceModel.exists({ slug: service.slug })) {
            counter.skipped++;
            continue;
        }
        const media = await ensureMedia({
            publicId: publicIdFor("services", service.slug),
            source: localImage(service.imageFile),
            alt: service.imageAlt,
            title: service.title,
            counter,
        });
        await ServiceModel.create({
            slug: service.slug,
            title: service.title,
            description: service.description,
            icon: service.icon,
            whatsappMessage: service.whatsappMessage,
            images: [media._id],
            status: PublishStatusEnum.Published,
            order: service.order,
        });
        counter.created++;
    }
};

const seedProjects = async (counter, categoriesBySlug) => {
    for (const project of CURRENT_CONTENT.projects) {
        if (await ProjectModel.exists({ slug: project.slug })) {
            counter.skipped++;
            continue;
        }
        // A dead remote image (for example a removed Unsplash photo) must not stop the whole seed.
        // The project is created without an image, and one can be uploaded from the dashboard.
        let media = null;
        try {
            media = await ensureMedia({
                publicId: publicIdFor("projects", project.slug),
                source: project.imageUrl,
                alt: project.imageAlt,
                title: project.title,
                counter,
            });
        } catch (error) {
            console.warn(`تعذّر رفع صورة المشروع "${project.title}": ${error.message}`);
        }
        await ProjectModel.create({
            slug: project.slug,
            title: project.title,
            description: project.description,
            location: project.location,
            year: project.year,
            category: categoriesBySlug.get(project.categorySlug)?._id ?? null,
            images: media ? [media._id] : [],
            status: PublishStatusEnum.Published,
            order: project.order,
        });
        counter.created++;
    }
};

const seedHomePage = async (counter) => {
    if (await PageModel.exists({ pageType: PageTypeEnum.Home })) {
        counter.skipped++;
        return;
    }

    const sections = [];
    for (const [index, section] of HOME_PAGE_CONTENT.sections.entries()) {
        let image = null;
        if (section.imageFile) {
            const media = await ensureMedia({
                publicId: publicIdFor("home", section.type),
                source: localImage(section.imageFile),
                alt: section.imageAlt,
                title: section.title,
                counter,
            });
            image = media._id;
        }
        sections.push({
            type: section.type,
            content: section.content || "",
            title: section.title || "",
            body: section.body || "",
            image,
            imageAlt: section.imageAlt || "",
            items: toItems(section.items),
            buttons: toButtons(section.buttons),
            order: index + 1,
            isVisible: true,
        });
    }

    await PageModel.create({
        pageType: PageTypeEnum.Home,
        title: HOME_PAGE_CONTENT.title,
        sections,
        status: PublishStatusEnum.Published,
        order: 0,
    });
    counter.created++;
};

// Dry run: prints what the seed would do, without touching the database or Cloudinary.
const describePlan = (log) => {
    const { settings, categories, services, projects } = CURRENT_CONTENT;
    const imageCount = services.length + projects.length
        + HOME_PAGE_CONTENT.sections.filter((section) => section.imageFile).length;
    log(`الإعدادات: ${Object.keys(settings).length} حقل`);
    log(`التصنيفات: ${categories.length}`);
    log(`الخدمات: ${services.length}`);
    log(`المشاريع: ${projects.length}`);
    log(`الصفحة الرئيسية: ${HOME_PAGE_CONTENT.sections.length} أقسام`);
    log(`الصور التي ستُرفع (أو تُستخدم إن كانت موجودة): ${imageCount}`);
    log("الترجمة الإنجليزية: تُملأ الحقول الفاضية فقط");
};

export const seedCurrentContent = async ({ dryRun = false, log = console.log } = {}) => {
    if (dryRun) {
        describePlan(log);
        return { dryRun: true };
    }

    const counter = createCounter();

    await seedSettings(counter, log);
    const categoriesBySlug = await seedCategories(counter);
    await seedServices(counter);
    await seedProjects(counter, categoriesBySlug);
    await seedHomePage(counter);
    await backfillEnglishContent(log);

    log(`تم: ${counter.created} إنشاء، ${counter.skipped} موجود مسبقاً، ${counter.uploaded} صورة مرفوعة، ${counter.reusedImages} صورة مستخدمة من قبل`);
    return counter;
};