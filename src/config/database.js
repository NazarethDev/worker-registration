import mongoose from "mongoose";
import { dbPath } from "./environmentVariablesProvider.js";

let cached = global.mongoose || { conn: null, promise: null };
global.mongoose = cached;

export const connectDB = async () => {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(dbPath, {
            bufferCommands: false
        });
    }

    try {
        cached.conn = await cached.promise;
        const { name, host } = cached.conn.connection;
        console.log(`Database successfully connected ✅ (db: "${name}")`);
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        console.log("Database connection error ❌", error.message);
        throw error;
    }
};