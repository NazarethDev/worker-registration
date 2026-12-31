import mongoose from "mongoose";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(
    readFileSync(new URL("../../package.json", import.meta.url), "utf8")
);

const MONGO_STATE_MAP = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
};

export async function liveness(req, res) {
    return res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        environment: process.env.NODE_ENV || "development",
        version: pkg.version
    });
}

export async function readiness(req, res) {
    const mongoState = mongoose.connection.readyState;
    const mongoStatus = MONGO_STATE_MAP[mongoState] ?? "unknown";

    let dbPingMs = null;
    let dbHealthy = mongoState === 1;

    if (dbHealthy && mongoose.connection.db) {
        const start = performance.now();
        try {
            await mongoose.connection.db.admin().ping();
            dbPingMs = Number((performance.now() - start).toFixed(2));
        } catch {
            dbHealthy = false;
        }
    }

    const httpStatus = dbHealthy ? 200 : 503;

    return res.status(httpStatus).json({
        status: dbHealthy ? "ok" : "degraded",
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        environment: process.env.NODE_ENV || "development",
        version: pkg.version,
        checks: {
            mongodb: {
                status: mongoStatus,
                healthy: dbHealthy,
                pingMs: dbPingMs
            }
        }
    });
}