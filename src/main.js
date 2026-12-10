import { port } from "../config/config.service.js";
import { bootstrap } from "./app.bootstrap.js";
import { disconnectDB } from "./DB/index.js";

const start = async () => {
    const app = await bootstrap();

    const server = app.listen(port, () => console.log(`Server listening on port ${port} ✌️`));

    // Hostinger sends SIGTERM when it restarts or stops the process. Close connections cleanly.
    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down`);

        server.close(async () => {
            await disconnectDB();
            process.exit(0);
        });

        setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
};

start().catch((error) => {
    console.error("Failed to start the server:", error);
    process.exit(1);
});
