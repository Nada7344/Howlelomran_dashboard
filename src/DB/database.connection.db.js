import mongoose from "mongoose";
import { DB_URI } from "../../config/config.service.js";

export const connectDB = async () => {
    try {
        await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 10_000 });
        console.log("DB connected successfully 👌");
    } catch (error) {
        console.error("Failed to connect to database:", error.message);
        throw error;
    }
};

export const disconnectDB = () => mongoose.disconnect();
