import { Router } from "express";
import { robotsTxtHandler } from "../seo/robots.route.js";
import { sitemapHandler } from "../seo/sitemap.route.js";

const router = Router();
router.get("/robots.txt", robotsTxtHandler);
router.get("/sitemap.xml", sitemapHandler);
export default router;
