import { adminResource } from "./admin.resource.js";
import { bannerResource } from "./banner.resource.js";
import { mediaResource } from "./media.resource.js";
import { pageResource } from "./page.resource.js";
import { projectResource } from "./project.resource.js";
import { projectCategoryResource } from "./projectCategory.resource.js";
import { redirectResource } from "./redirect.resource.js";
import { serviceResource } from "./service.resource.js";
import { settingsResource } from "./settings.resource.js";

// Dashboard users (Admin) are listed here too, so the client can change passwords and add users without a terminal.
// Their password is hashed by admin.resource.js / admin-password.hook.js, never written from the form as it is.
// createdAt / updatedAt are filled by Mongoose: shown (with Arabic names) on the record page, never editable.
const READ_ONLY = { list: false, filter: false, show: true, edit: false };
const withTimestamps = (entry) => {
    const paths = entry.resource.schema.paths;
    const properties = { ...entry.options?.properties };
    if (paths.createdAt) properties.createdAt = { label: "تاريخ الإنشاء", isVisible: READ_ONLY };
    if (paths.updatedAt) properties.updatedAt = { label: "آخر تعديل", isVisible: READ_ONLY };
    return { ...entry, options: { ...entry.options, properties } };
};

export const adminResources = [
    mediaResource,
    pageResource,
    serviceResource,
    projectCategoryResource,
    projectResource,
    bannerResource,
    settingsResource,
    redirectResource,
    adminResource,
].map(withTimestamps);
