import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { fillUniqueSlug, slugDefinition } from "../schemas/index.js";
const projectCategorySchema = new mongoose.Schema({
    name: { type: String, trim: true, maxlength: 100, required: true },
    nameEn: { type: String, trim: true, maxlength: 100, default: "" },
    slug: slugDefinition(),
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { collection: "ProjectCategory", timestamps: true, strict: true });
projectCategorySchema.pre("validate", async function () { await fillUniqueSlug(this, this.name); });
export const ProjectCategoryModel = mongoose.models.ProjectCategory || mongoose.model("ProjectCategory", projectCategorySchema);
