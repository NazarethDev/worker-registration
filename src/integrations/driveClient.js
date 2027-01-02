import { drive as createDriveClient } from "@googleapis/drive";
import { OAuth2Client } from "google-auth-library";
import { Readable } from "node:stream";
import { GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET, GDRIVE_REFRESH_TOKEN, GDRIVE_ROOT_FOLDER_ID } from "../config/environmentVariablesProvider.js"

const auth = new OAuth2Client(GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET);
auth.setCredentials({ refresh_token: GDRIVE_REFRESH_TOKEN });

const drive = createDriveClient({ version: "v3", auth });
const ROOT_FOLDER_ID = GDRIVE_ROOT_FOLDER_ID;

const folderLocks = new Map();

function sanitizeName(name) {
    return name.replace(/[\\/:*?"<>|]/g, "_").replace(/'/g, "\\'").trim();
}

export async function getOrCreateEmployeeFolder(employeeName) {
    const safeName = sanitizeName(employeeName);

    if (folderLocks.has(safeName)) {
        return folderLocks.get(safeName);
    }

    const promise = (async () => {
        const query = [
            `name='${safeName}'`,
            `'${ROOT_FOLDER_ID}' in parents`,
            "mimeType='application/vnd.google-apps.folder'",
            "trashed=false"
        ].join(" and ");

        const { data } = await drive.files.list({
            q: query,
            fields: "files(id)",
            spaces: "drive"
        });

        if (data.files?.[0]?.id) {
            return data.files[0].id;
        }

        const created = await drive.files.create({
            requestBody: {
                name: safeName,
                mimeType: "application/vnd.google-apps.folder",
                parents: [ROOT_FOLDER_ID]
            },
            fields: "id"
        });

        return created.data.id;
    })();

    folderLocks.set(safeName, promise);

    try {
        return await promise;
    } finally {
        folderLocks.delete(safeName);
    }
}

export async function upsertDriveFile({ folderId, fileName, mimeType, buffer, existingFileId }) {
    const media = {
        mimeType,
        body: Readable.from(buffer)
    };
    const fields = "id, webViewLink";

    if (existingFileId) {
        const { data } = await drive.files.update({
            fileId: existingFileId,
            requestBody: { name: fileName },
            media,
            fields
        });
        return { fileId: data.id, url: data.webViewLink ?? null };
    }

    const { data } = await drive.files.create({
        requestBody: { name: fileName, parents: [folderId] },
        media,
        fields
    });
    return { fileId: data.id, url: data.webViewLink ?? null };
}

export async function deleteDriveFile(fileId) {
    if (!fileId) return;
    await drive.files.delete({ fileId });
}

export async function getDriveFileStream(fileId) {
    const meta = await drive.files.get({
        fileId,
        fields: "name, mimeType"
    });
    const stream = await drive.files.get(
        { fileId, alt: "media" },
        { responseType: "stream" }
    );
    return {
        name: meta.data.name,
        mimeType: meta.data.mimeType,
        stream: stream.data
    };
}

export async function deleteDriveFileSafe(fileId) {
    if (!fileId) return { fileId, deleted: false, reason: "missing_id" };

    try {
        await drive.files.delete({ fileId });
        return { fileId, deleted: true };
    } catch (err) {
        if (err?.code === 404 || err?.status === 404) {
            return { fileId, deleted: false, reason: "not_found" };
        }
        throw err;
    }
}

export async function findEmployeeFolderId(employeeName) {
    const safeName = sanitizeName(employeeName);
    const query = [
        `name='${safeName}'`,
        `'${ROOT_FOLDER_ID}' in parents`,
        "mimeType='application/vnd.google-apps.folder'",
        "trashed=false"
    ].join(" and ");

    const { data } = await drive.files.list({
        q: query,
        fields: "files(id)",
        spaces: "drive"
    });

    return data.files?.[0]?.id ?? null;
}