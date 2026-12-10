import { Router } from "express";
import { homePageHandler } from "../presentation/ejs/controllers/home.controller.js";
import { worksPageHandler, projectPageHandler } from "../presentation/ejs/controllers/works.controller.js";
import { servicePageHandler } from "../presentation/ejs/controllers/service.controller.js";
import { customPageHandler } from "../presentation/ejs/controllers/page.controller.js";

const router = Router();
router.get("/", homePageHandler);
router.get("/works", worksPageHandler);
router.get("/works/:slug", projectPageHandler);
router.get("/services/:slug", servicePageHandler);
router.get("/p/:slug", customPageHandler);
export default router;
