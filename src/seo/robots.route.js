import { BASE_URL } from "../../config/config.service.js";
export const robotsTxtHandler = (req, res) => {
    res.type("text/plain").send(["User-agent: *", "Disallow: /admin", `Sitemap: ${new URL("/sitemap.xml", BASE_URL).toString()}`, ""].join("\n"));
};