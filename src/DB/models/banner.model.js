import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { BannerPlacementEnum } from "../../common/enums/index.js";
import { PublishStatusEnum } from "../../common/enums/page.enum.js";
import { safeUrl } from "../schemas/index.js";
const bannerSchema = new mongoose.Schema({
    image: { type: mongoose.Schema.Types.ObjectId, ref: "Media", required: [true, "صورة البانر مطلوبة"] },
    title: { type: String, trim: true, maxlength: 150, default: "" },
    subtitle: { type: String, trim: true, maxlength: 300, default: "" },
    titleEn: { type: String, trim: true, maxlength: 150, default: "" },
    subtitleEn: { type: String, trim: true, maxlength: 300, default: "" },
    link: safeUrl({ maxlength: 500 }),
    placement: { type: String, enum: Object.values(BannerPlacementEnum), default: BannerPlacementEnum.Home },
    order: { type: Number, default: 0 },
    status: { type: String, enum: Object.values(PublishStatusEnum), default: PublishStatusEnum.Draft, index: true },
}, { collection: "Banner", timestamps: true, strict: true });
bannerSchema.index({ placement: 1, status: 1, order: 1 });
export const BannerModel = mongoose.models.Banner || mongoose.model("Banner", bannerSchema);
