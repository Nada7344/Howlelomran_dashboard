// Creates the dashboard user, or resets the password of an existing one.
//
//   ADMIN_USERNAME=hawlomran ADMIN_PASSWORD='a-strong-password' npm run admin:create
//
// Run it once locally (against the same DB_URI) or from the Hostinger terminal.

import "../config/config.service.js";
import { connectDB, disconnectDB, AdminModel } from "../src/DB/index.js";
import { generateHash } from "../src/common/utils/index.js";

const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";

if (!username || username.length < 3) {
    console.error("ADMIN_USERNAME is required (at least 3 characters)");
    process.exit(1);
}

if (password.length < 10) {
    console.error("ADMIN_PASSWORD is required (at least 10 characters)");
    process.exit(1);
}

await connectDB();

const passwordHash = await generateHash(password);

await AdminModel.updateOne(
    { username },
    { $set: { passwordHash, isActive: true }, $setOnInsert: { username, name: username } },
    { upsert: true },
);

console.log(`Admin "${username}" is ready. Password saved (hashed).`);

await disconnectDB();
