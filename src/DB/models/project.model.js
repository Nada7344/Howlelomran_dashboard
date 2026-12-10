import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { PublishStatusEnum } from "../../common/enums/index.js";
import { fillUniqueSlug, seoDefinition, slugDefinition } from "../schemas/index.js";
const currentYear = new Date().getFullYear();
const projectSchema = new mongoose.Schema({
    slug: slugDefinition(),
    title: { type: String, trim: true, maxlength: 150, required: true },
    titleEn: { type: String, trim: true, maxlength: 150, default: "" },
    description: { type: String, trim: true, maxlength: 3000, default: "" },
    descriptionEn: { type: String, trim: true, maxlength: 3000, default: "" },
    location: { type: String, trim: true, maxlength: 150, default: "" },
    locationEn: { type: String, trim: true, maxlength: 150, default: "" },
    year: { type: Number, min: 1900, max: currentYear + 5, default: null },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "ProjectCategory", default: null },
    images: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Media" }], default: [] },
    seo: seoDefinition(),
    status: { type: String, enum: Object.values(PublishStatusEnum), default: PublishStatusEnum.Draft, index: true },
    order: { type: Number, default: 0 },
}, { collection: "Project", timestamps: true, strict: true });
projectSchema.index({ status: 1, order: 1 });
projectSchema.index({ category: 1 });
projectSchema.pre("validate", async function () { await fillUniqueSlug(this, this.title); });
export const ProjectModel = mongoose.models.Project || mongoose.model("Project", projectSchema);
