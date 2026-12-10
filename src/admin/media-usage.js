// Finds where an image from the library is still used, so the dashboard can refuse to delete it.
// Used in two ways: as a picked image (banner, project and service galleries, page sections) and
// as a sharing image (seo.ogImage on a record, or the site default in the settings).
// Sharing images are stored as a Cloudinary URL, not as a link to the library record,
// so they are found by looking for the image's public id inside the URL.
import { BannerModel, MediaModel, PageModel, ProjectModel, ServiceModel, SettingsModel } from "../DB/index.js";
import { publicIdUrlFilter } from "../common/utils/og-image.util.js";

const MAX_NAMES_PER_KIND = 3;

// Where the image is picked directly. `names` are the fields shown to the admin to recognise the record.
const PICKED_IN = [
    { kind: "بنر", model: BannerModel, filter: (id) => ({ image: id }), names: ["title"] },
    { kind: "مشروع", model: ProjectModel, filter: (id) => ({ images: id }), names: ["title"] },
    { kind: "خدمة", model: ServiceModel, filter: (id) => ({ images: id }), names: ["title"] },
    { kind: "صفحة", model: PageModel, filter: (id) => ({ "sections.image": id }), names: ["title"] },
];

// Where the image can be the sharing image (OG) of a record.
const SHARED_FROM = [
    { kind: "صفحة", model: PageModel, path: "seo.ogImage", names: ["title"] },
    { kind: "خدمة", model: ServiceModel, path: "seo.ogImage", names: ["title"] },
    { kind: "مشروع", model: ProjectModel, path: "seo.ogImage", names: ["title"] },
    { kind: "إعدادات الموقع", model: SettingsModel, path: "defaultSeo.ogImage", names: [] },
];

const describe = async ({ kind, model, names }, filter, usage) => {
    const rows = await model.find(filter).select(names.join(" ")).limit(MAX_NAMES_PER_KIND).lean().exec();
    if (!rows.length) return null;
    const titles = rows.map((row) => names.map((name) => row[name]).find(Boolean)).filter(Boolean);
    return { kind, usage, titles };
};

// Returns what still uses the image: [{ kind, usage: "picked" | "shared", titles }]. Empty means it can be deleted.
export const findMediaUsage = async (mediaId) => {
    if (!mediaId) return [];
    const media = await MediaModel.findById(mediaId).select("publicId").lean().exec();

    const found = await Promise.all([
        ...PICKED_IN.map((place) => describe(place, place.filter(mediaId), "picked")),
        ...(media?.publicId
            ? SHARED_FROM.map((place) => describe(place, { [place.path]: publicIdUrlFilter(media.publicId) }, "shared"))
            : []),
    ]);
    return found.filter(Boolean);
};

// "مستخدمة في: مشروع (فيلا الياسمين) • صورة مشاركة لصفحة (من نحن)"
export const describeMediaUsage = (usage) =>
    usage
        .map(({ kind, usage: how, titles }) => {
            const label = how === "shared" ? `صورة مشاركة (${kind})` : kind;
            return titles.length ? `${label}: ${titles.join("، ")}` : label;
        })
        .join(" • ");

export const MEDIA_IN_USE_MESSAGE = "لا يمكن حذف الصورة لأنها مستخدمة";

export const mediaInUseMessage = (usage) => `${MEDIA_IN_USE_MESSAGE} (${describeMediaUsage(usage)}). غيّرها أو شيلها من هناك الأول.`;
