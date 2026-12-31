import mongoose from "mongoose";
import { USER_ROLES } from "../utils/rolesUtils.js"

const userSchema = new mongoose.Schema(
    {
        nome: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: USER_ROLES,
            default: "candidato",
            required: true
        },
        mustChangePassword: {
            type: Boolean,
            default: true
        },
        inviteExpiresAt: {
            type: Date
        },
        resetPasswordTokenHash: {
            type: String,
            select: false
        },
        resetPasswordExpiresAt: {
            type: Date,
            select: false
        }
    },
    { timestamps: true }
);

export const user = mongoose.model("user", userSchema);