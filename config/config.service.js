import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnvFile } from "dotenv";

// Project root is the folder that contains config/, src/ and frontend/.
const configDir = dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = resolve(configDir, "..");

// Set by the npm scripts (start:dev / start:prod). Production needs an explicit value,
// so a missing NODE_ENV fails loudly instead of quietly loading the development settings.
const ENV_FILES = {
    development: ".env.development",
    production: ".env.production",
};

export const NODE_ENV = process.env.NODE_ENV;
if (!Object.hasOwn(ENV_FILES, NODE_ENV)) {
    throw new Error(`NODE_ENV must be "development" or "production" (got: ${NODE_ENV ?? "unset"})`);
}
export const isProduction = NODE_ENV === "production";

// Values already set in the process (Hostinger panel) win over the file, because dotenv never overrides them.
// The file is optional: on Hostinger the variables are usually set in the panel instead.
loadEnvFile({ path: resolve(configDir, ENV_FILES[NODE_ENV]), quiet: true });

// ---- helpers -------------------------------------------------------------

const missing = [];

const requireEnv = (name, { minLength = 1 } = {}) => {
    const value = process.env[name]?.trim();
    if (!value || value.length < minLength) {
        missing.push(minLength > 1 ? `${name} (at least ${minLength} characters)` : name);
        return "";
    }
    return value;
};

const intEnv = (name, fallback, { min, max }) => {
    const raw = process.env[name];
    const value = raw === undefined || raw === "" ? fallback : Number(raw);
    if (!Number.isInteger(value) || value < min || value > max) {
        missing.push(`${name} (integer between ${min} and ${max})`);
        return fallback;
    }
    return value;
};

// ---- server ----------------------------------------------------------------

export const port = intEnv("PORT", 5000, { min: 1, max: 65535 });

// How many reverse proxies sit in front of the app. Hostinger uses one.
// If this is wrong, every visitor shares one IP for the login rate limit.
export const TRUST_PROXY_HOPS = intEnv("TRUST_PROXY_HOPS", 1, { min: 0, max: 5 });


export const APPLICATION_NAME = process.env.APPLICATION_NAME?.trim() || "hawlomran";
if (isProduction && !process.env.BASE_URL?.trim()) missing.push("BASE_URL");
export const BASE_URL = (process.env.BASE_URL?.trim() || "http://localhost:5000").replace(/\/+$/, "");

// ---- database --------------------------------------------------------------

export const DB_URI = requireEnv("DB_URI");

// ---- dashboard session and passwords ---------------------------------------

export const SESSION_SECRET = requireEnv("SESSION_SECRET", { minLength: 32 });
export const SESSION_TTL_HOURS = intEnv("SESSION_TTL_HOURS", 12, { min: 1, max: 168 });

// bcrypt cost factor. Must be a number: bcrypt treats a string as an already-generated salt.
export const BCRYPT_SALT_ROUNDS = intEnv("BCRYPT_SALT_ROUNDS", 12, { min: 10, max: 15 });

// ---- Cloudinary (image library) --------------------------------------------

export const CLOUD_NAME = requireEnv("CLOUD_NAME");
export const CLOUD_API_KEY = requireEnv("CLOUD_API_KEY");
export const CLOUD_API_SECRET = requireEnv("CLOUD_API_SECRET");

// ---- analytics (optional, injected into the public pages later) ------------

// Fail at startup if the required values are missing, with one message listing all of them.
if (missing.length) {
    throw new Error(`Missing or invalid environment variables for NODE_ENV=${NODE_ENV}:\n  - ${missing.join("\n  - ")}`);
}
