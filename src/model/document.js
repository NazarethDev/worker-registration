import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "employee",
            required: true,
            unique: true,
            index: true
        },
        identificacao: { type: Boolean, default: false },
        comprovanteResidencia: { type: Boolean, default: false },
        carteiraTrabalho: { type: Boolean, default: false },
        certidao: { type: Boolean, default: false },
        reservista: { type: Boolean, default: false },
        comprovanteEscolaridade: { type: Boolean, default: false },
        ASO: { type: Boolean, default: false },
        foto: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export const docs = mongoose.model("document", documentSchema);