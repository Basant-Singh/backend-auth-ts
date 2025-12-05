import mongoose from "mongoose";
import { MONGO_URI } from "../constants/env.js";

export const connectDB = async () => {
    try {
        const connection = await mongoose.connect(MONGO_URI);
        console.log("Connected to DB", connection.connection.host);

    } catch (error) {
        console.log("Error while connecting to DB", error);
        process.exit(1);
    }
}