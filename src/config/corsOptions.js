import cors from "cors";
import { CORS_ORIGINS } from "./enviromentVariablesProvider.js";

const CORS_ORIGINS = CORS_ORIGINS?.split(",") || [];

export const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        if (CORS_ORIGINS.includes(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Accept",
        "Origin"
    ]
};