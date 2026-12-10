// Usage:
//   node scripts/seed-current-content.js --dry-run   (shows the plan, changes nothing)
//   node scripts/seed-current-content.js             (seeds the database and uploads images)

import { connectDB, disconnectDB, ensureSingletonSettings } from "../src/DB/index.js";
import { seedCurrentContent } from "../src/DB/seed/current-content.seed.js";

const dryRun = process.argv.includes("--dry-run");

const main = async () => {
    if (dryRun) {
        console.log("وضع المحاكاة (لن يتم تغيير أي شيء):");
        await seedCurrentContent({ dryRun: true });
        return;
    }

    await connectDB();
    try {
        await ensureSingletonSettings();
        await seedCurrentContent();
    } finally {
        await disconnectDB();
    }
};

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("فشل الزرع:", error);
        process.exit(1);
    });
