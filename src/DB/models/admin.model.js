import mongoose from "mongoose";
import "../schemas/validation-messages.js";

const adminSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            minlength: 3,
            maxlength: 50,
        },
        passwordHash: { type: String, required: true, select: false },
        name: { type: String, trim: true, maxlength: 100, default: "" },
        isActive: { type: Boolean, default: true },
        lastLoginAt: { type: Date },
    },
    { collection: "Admin", timestamps: true, strict: true },
);

export const AdminModel = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
