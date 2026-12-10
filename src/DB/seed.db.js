import { PageModel, SettingsModel } from "./models/index.js";

// The site has exactly one Settings document (key = "main").
// Create it on boot if it is missing, so the dashboard always has something to edit.
export const ensureSingletonSettings = async () => {
    await SettingsModel.updateOne(
        { key: "main" },
        { $setOnInsert: { key: "main" } },
        { upsert: true },
    ).exec();
};

// Pages saved before the "show in menu" option existed get the default (shown) once, on boot.
// Without this their dashboard checkbox would look unticked, and saving the page would hide it from the menu.
export const backfillShowInMenu = async () => {
    await PageModel.updateMany(
        { showInMenu: { $exists: false } },
        { $set: { showInMenu: true } },
    ).exec();
};
