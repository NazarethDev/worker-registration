import { user } from "../model/userModel.js";

export async function findByEmail(email) {
    return await user.findOne({ email }).select('+password');
}

export async function createUser(data) {
    return await user.create(data);
}

export async function deleteUser(id) {
    return await user.deleteOne({ _id: id });
}

export async function findByIdWithPassword(id) {
    return await user.findById(id).select("+password");
}

export async function updatePassword(id, hashedPassword, { mustChangePassword = false } = {}) {
    return await user.findByIdAndUpdate(
        id,
        {
            $set: {
                password: hashedPassword,
                mustChangePassword
            }
        },
        { returnDocument: "after", runValidators: true }
    );
}

export async function setResetPasswordToken(id, tokenHash, expiresAt) {
    return await user.findByIdAndUpdate(
        id,
        {
            $set: {
                resetPasswordTokenHash: tokenHash,
                resetPasswordExpiresAt: expiresAt
            }
        },
        { returnDocument: "after" }
    );
}

export async function findByValidResetToken(tokenHash) {
    return await user.findOne({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: { $gt: new Date() }
    }).select("+password +resetPasswordTokenHash +resetPasswordExpiresAt");
}

export async function updatePasswordAndClearReset(id, hashedPassword, { mustChangePassword = false } = {}) {
    return await user.findByIdAndUpdate(
        id,
        {
            $set: {
                password: hashedPassword,
                mustChangePassword
            },
            $unset: {
                resetPasswordTokenHash: "",
                resetPasswordExpiresAt: ""
            }
        },
        { returnDocument: "after", runValidators: true }
    );
}