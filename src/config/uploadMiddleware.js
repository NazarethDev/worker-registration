import multer from "multer"

const ALLOWED_MIMES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
]);

export const uploadSingleDoc = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    fileFilter(_req, file, cb) {
        if (!ALLOWED_MIMES.has(file.mimetype)) {
            return cb(new Error("Formato de arquivo não permitido (use JPG, PNG, WEBP ou PDF)"));
        }
        cb(null, true);
    }
}).single("file");