import AdminJS from "adminjs";
import AdminJSExpress from "@adminjs/express";
import * as AdminJSMongoose from "@adminjs/mongoose";
import mongoose from "mongoose";
import MongoStore from "connect-mongo";

import "./mongoose-compat.js"; // must load before AdminJS reads the Mongoose schemas
import "./property-labels.js"; // Arabic field labels (AdminJS ignores the `label` option without it)

import { CLOUD_NAME, SESSION_SECRET, SESSION_TTL_HOURS, isProduction } from "../../config/config.service.js";
import { authenticate } from "./admin.auth.js";
import { componentLoader } from "./admin.components.js";
import { adminResources } from "./resources/index.js";
import { buildAdminTranslations } from "./admin.translations.js";

AdminJS.registerAdapter({
    Database: AdminJSMongoose.Database,
    Resource: AdminJSMongoose.Resource,
});

// The AdminJS instance without a router, so the dashboard options can be built (and tested) without a database.
export const createAdmin = () =>
    new AdminJS({
        rootPath: "/admin",
        // No `databases` option here. It would add every Mongoose model automatically,
        // including Admin (password hashes). Resources are listed explicitly instead.
        resources: adminResources,
        componentLoader,
        // Read by the sharing image picker (window.AdminJS.env). The cloud name is public: it is in every image link.
        env: { CLOUDINARY_CLOUD_NAME: CLOUD_NAME },
        branding: {
            companyName: "حول العمران",
            withMadeWithLove: false,
        },
        locale: {
            language: "ar",
            availableLanguages: ["ar"],
            translations: { ar: buildAdminTranslations(adminResources) },
        },
    });

// Creates the dashboard and returns the router to mount on the app.
// Call this after the database connection is open, because the sessions are stored in MongoDB.
export const setupAdmin = () => {
    const admin = createAdmin();

    const ttlSeconds = SESSION_TTL_HOURS * 60 * 60;

    const sessionStore = MongoStore.create({
        client: mongoose.connection.getClient(),
        collectionName: "adminSessions",
        ttl: ttlSeconds,
    });

    const router = AdminJSExpress.buildAuthenticatedRouter(
        admin,
        {
            authenticate,
            cookieName: "hawlomran_admin",
            cookiePassword: SESSION_SECRET,
        },
        null,
        {
            store: sessionStore,
            resave: false,
            saveUninitialized: false,
            cookie: {
                httpOnly: true,
                sameSite: "lax",
                secure: isProduction,
                maxAge: ttlSeconds * 1000,
            },
        },
    );

    return { admin, router };
};
