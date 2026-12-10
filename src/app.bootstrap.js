import path from "node:path";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { PROJECT_ROOT, TRUST_PROXY_HOPS, isProduction } from "../config/config.service.js";
import { connectDB, ensureSingletonSettings, backfillShowInMenu } from "./DB/index.js";
import { setupAdmin } from "./admin/admin.setup.js";
import { globalErrorHandler, redirectMiddleware } from "./middleware/index.js";
import { menuPagesMiddleware } from "./middleware/menu.middleware.js";
import { NotFoundException } from "./common/utils/index.js";
import publicRoutes from "./routes/public.routes.js";
import seoRoutes from "./routes/seo.routes.js";
import { notFoundPageHandler } from "./presentation/ejs/controllers/not-found.controller.js";

export const bootstrap = async () => {
    await connectDB();
    await ensureSingletonSettings();
    await backfillShowInMenu();

    const app = express();
    app.set("view engine", "ejs");
    app.set("views", path.join(PROJECT_ROOT, "frontend", "views"));
    app.set("trust proxy", TRUST_PROXY_HOPS); // Hostinger sits behind a proxy, so req.ip and secure cookies need this

    app.use(
        helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    // AdminJS uses inline scripts and styles. Remove 'unsafe-inline' once they are gone.
                    // The public pages load Bootstrap and Font Awesome from cdn.jsdelivr.net and cdnjs.cloudflare.com,
                    // and Google Tag Manager / Analytics from googletagmanager.com and google-analytics.com.
                    scriptSrc: [
                        "'self'",
                        "'unsafe-inline'",
                        "https://cdn.jsdelivr.net",
                        "https://cdnjs.cloudflare.com",
                        "https://www.googletagmanager.com",
                    ],
                    styleSrc: [
                        "'self'",
                        "'unsafe-inline'",
                        "https://fonts.googleapis.com",
                        "https://cdn.jsdelivr.net",
                        "https://cdnjs.cloudflare.com",
                    ],
                    fontSrc: [
                        "'self'",
                        "data:",
                        "https://fonts.gstatic.com",
                        "https://cdnjs.cloudflare.com",
                    ],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: [
                        "'self'",
                        "https://www.google-analytics.com",
                        "https://region1.google-analytics.com",
                        "https://www.googletagmanager.com",
                        // Browser DevTools download the .map files of the Bootstrap CDN files; without this
                        // they show as blocked requests in the console (nothing visitors see).
                        "https://cdn.jsdelivr.net",
                    ],
                    // The contact section embeds a Google Maps iframe.
                    frameSrc: ["https://www.google.com", "https://www.googletagmanager.com"],
                    objectSrc: ["'none'"],
                    frameAncestors: ["'none'"],
                },
            },
        }),
    );

    app.get("/health", (req, res) => res.status(200).json({ status: "OK" }));

    app.use(
        rateLimit({
            windowMs: 60 * 1000,
            limit: 300,
            standardHeaders: "draft-8",
            legacyHeaders: false,
        }),
    );

    // Brute-force protection for the dashboard login. Only POST (the login attempt) is counted.
    // AdminJS answers a wrong password with HTTP 200 (it shows the form again), so counting
    // by status code would never catch failed attempts.
    app.use(
        "/admin/login",
        rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 10,
            skip: (req) => req.method !== "POST",
            standardHeaders: "draft-8",
            legacyHeaders: false,
            message: { status: "fail", message: "Too many login attempts, try again in 15 minutes" },
        }),
    );

    // The dashboard must be mounted BEFORE express.json(). AdminJS reads its own multipart body,
    // and a body parser that runs first breaks uploads.
    const { router: adminRouter } = setupAdmin();
    app.use("/admin", adminRouter);

    app.use(express.json({ limit: "20kb" }));

    app.use(
        express.static(path.join(PROJECT_ROOT, "frontend", "assets"), {
            maxAge: isProduction ? "7d" : 0,
        }),
    );

    // These fixed SEO endpoints retain their original precedence over redirect rules.
    app.use(seoRoutes);

    // After static files and fixed SEO endpoints, so real files/endpoints win over redirects.
    app.use(redirectMiddleware);

    // Custom pages listed in the top navigation. Runs before the routes and the 404 handler, so both get the menu.
    app.use(menuPagesMiddleware);

    app.use(publicRoutes);

    app.use((req, res, next) => {
        if (req.accepts("html")) return notFoundPageHandler(req, res, next);
        next(new NotFoundException(`can't find ${req.method} ${req.originalUrl}`));
    });
 
    app.use(globalErrorHandler);

    return app;
};