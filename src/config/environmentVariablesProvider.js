import dotenv from "dotenv";

dotenv.config();

export const CORS_ORIGINS = process.env.CORS_ORIGINS;

export const dbPath = process.env.MONGO_PATH;

export const appPort = process.env.APP_PORT || 3001;

export const secret = process.env.JWT_SECRET;

export const tokenValidLimit = process.env.JWT_EXPIRES_IN;

export const allowedCorOrigins = process.env.CORS_ORIGINS;

export const GDRIVE_CLIENT_ID = process.env.GDRIVE_CLIENT_ID;

export const GDRIVE_CLIENT_SECRET = process.env.GDRIVE_CLIENT_SECRET;

export const GDRIVE_REFRESH_TOKEN = process.env.GDRIVE_REFRESH_TOKEN;

export const GDRIVE_ROOT_FOLDER_ID = process.env.GDRIVE_ROOT_FOLDER_ID;

export const MAIL_HOST = process.env.MAIL_HOST;

export const MAIL_PORT = process.env.MAIL_PORT;

export const MAIL_SECURE = process.env.MAIL_SECURE;

export const MAIL_USER = process.env.MAIL_USER;

export const MAIL_PASS = process.env.MAIL_PASS;

export const MAIL_FROM = process.env.MAIL_FROM;

export const FRONTEND_URL = process.env.FRONTEND_URL;