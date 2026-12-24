import dotenv from "dotenv";

dotenv.config();

export const dbPath = process.env.MONGO_PATH;

export const appPort = process.env.APP_PORT || 3001;

export const secret = process.env.JWT_SECRET;

export const wsPort = process.env.WS_PORT;

export const tokenValidLimit = process.env.JWT_EXPIRES_IN;

export const openExchangeApiId = process.env.OPENEXCHANGEAPIID;

export const allowedCorOrigins = process.env.CORS_ORIGINS;

export const updateExchangeRateInMinuts = process.env.UPDATE_EXCHANGE_RATE_IN_MINUTS;