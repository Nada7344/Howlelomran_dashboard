import path from "node:path";
import { fileURLToPath } from "node:url";
import { ComponentLoader } from "adminjs";

const componentsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "components");

// Shared by AdminJS and the upload feature. Components are bundled from this loader when the dashboard starts.
export const componentLoader = new ComponentLoader();

// Custom pieces of the page editor (SEO preview, character counters, sharing image picker).
export const Components = {
    SeoSection: componentLoader.add("SeoSection", path.join(componentsDir, "seo-section.jsx")),
    SeoTextField: componentLoader.add("SeoTextField", path.join(componentsDir, "seo-text-field.jsx")),
    OgImagePicker: componentLoader.add("OgImagePicker", path.join(componentsDir, "og-image-picker.jsx")),
};
