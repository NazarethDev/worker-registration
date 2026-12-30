import mongoose from "mongoose";

const docEntry = {
    uploaded: { type: Boolean, default: false },
    url: { type: String, default: null },
    fileId: { type: String, default: null }
};

const documentSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "employee",
            required: true,
            unique: true,
            index: true
        },
        identificacaoFrente: docEntry,
        identificacaoVerso: docEntry,
        comprovanteResidencia: docEntry,
        carteiraTrabalho: docEntry,
        certidao: docEntry,
        reservista: docEntry,
        comprovanteEscolaridade: docEntry,
        ASO: docEntry,
        foto: docEntry
    },
    { timestamps: true }
);

export const docs = mongoose.model("document", documentSchema);