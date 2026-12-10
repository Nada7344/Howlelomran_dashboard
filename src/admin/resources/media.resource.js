import uploadFeature from "@adminjs/upload";
import { flat } from "adminjs";
import { MediaModel } from "../../DB/index.js";
import { APPLICATION_NAME } from "../../../config/config.service.js";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES, cloudinaryProvider } from "../../common/services/index.js";
import { componentLoader } from "../admin.components.js";
import { findMediaUsage, mediaInUseMessage } from "../media-usage.js";
import { HIDDEN, EN_HINT } from "./helpers.js";

const requireAltText = async (request) => {
    const payload = request.payload ?? {};
    const alt = String(payload.alt ?? flat.get(payload, "alt") ?? "").trim();
    if (!alt) throw new Error("النص البديل للصورة مطلوب");
    return request;
};

const syncUploadedMetadata = async (response, request, context) => {
    const id = response.record?.id || context.record?.id?.();
    if (!id) return response;
    const media = await MediaModel.findById(id).exec();
    if (!media?.publicId) return response;
    media.secureUrl = cloudinaryProvider.path(media.publicId);
    if (!media.originalFilename && media.filename) media.originalFilename = media.filename;
    if (!media.uploadedAt) media.uploadedAt = new Date();
    await media.save();
    return response;
};

// Blocks deleting an image that is still picked somewhere or used as a sharing image (see media-usage.js).
const ensureNotInUse = async (request) => {
    const id = request.params?.recordId;
    if (!id) return request;
    const usage = await findMediaUsage(id);
    if (usage.length) throw new Error(mediaInUseMessage(usage));
    return request;
};

export const mediaResource = {
    resource: MediaModel,
    options: {
        navigation: { name: null, icon: "Image" }, custom: { label: "مكتبة الصور" }, navigationOrder: 0,
        titleProperty: "filename",
        properties: {
            _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN },
            publicId: { label: "معرّف Cloudinary", isVisible: { list: false, show: true, edit: false, filter: false } },
            secureUrl: { label: "رابط الصورة", isVisible: { list: false, show: true, edit: false, filter: false } },
            mimeType: { label: "نوع الملف", isVisible: { list: false, show: true, edit: false, filter: false } },
            size: { label: "حجم الملف", isVisible: { list: false, show: true, edit: false, filter: false } },
            filename: { label: "اسم الملف", position: 1, isVisible: { list: true, show: true, edit: false, filter: false } },
            originalFilename: { label: "اسم الملف الأصلي", position: 2, isVisible: { list: false, show: true, edit: false, filter: false } },
            alt: { label: "النص البديل للصورة", position: 3 },
            altEn: { label: "النص البديل بالإنجليزي", position: 3.5, description: EN_HINT },
            title: { label: "عنوان الصورة", position: 4 },
            description: { label: "وصف الصورة", type: "textarea", position: 5 },
            keywords: { label: "كلمات مفتاحية للصورة", position: 6 },
            caption: { label: "تعليق الصورة", position: 7 },
            uploadedAt: { label: "تاريخ الرفع", isVisible: { list: false, show: true, edit: false, filter: false } },
        },
        actions: {
            new: { before: requireAltText, after: syncUploadedMetadata },
            edit: { before: requireAltText, after: syncUploadedMetadata },
            delete: { before: ensureNotInUse },
            bulkDelete: { isAccessible: false },
        },
    },
    features: [uploadFeature({
        componentLoader, provider: cloudinaryProvider,
        properties: { key: "publicId", file: "file", filePath: "filePath", filename: "filename", mimeType: "mimeType", size: "size" },
        uploadPath: (record) => `${APPLICATION_NAME}/media/${record.id()}-${Date.now()}`,
        validation: { mimeTypes: [...ALLOWED_IMAGE_MIME_TYPES], maxSize: MAX_IMAGE_BYTES },
    })],
};
