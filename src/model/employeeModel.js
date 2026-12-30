import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            unique: true,
            sparse: true,
            index: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        },
        nomeCompleto: {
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
        telefone: {
            type: String,
            lowercase: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["convidado", "em_andamento", "em_analise", "concluido"],
            default: "convidado",
            index: true
        },
        nomeSocial: {
            type: String,
            trim: true
        },
        dataNascimento: {
            type: Date
        },
        cpf: {
            type: String,
            trim: true
        },
        endereco: {
            type: String,
            trim: true
        },
        sexo: {
            type: String,
            enum: ["m", "f"]
        },
        identidadeGenero: {
            type: String,
            enum: [
                "mulher cisgênero",
                "homem cisgênero",
                "mulher transgênero",
                "homem transgênero",
                "pessoa não binária",
                "outro"
            ],
            select: false
        },
        tipoIdentidade: {
            type: String,
            enum: ["RG", "CNI", "RNM", "passaporte brasileiro"]
        },
        numeroIdentidade: {
            type: String,
            trim: true
        },
        carteiraMotorista: {
            type: String,
            trim: true
        },
        carteiraTrabalho: {
            type: String,
            trim: true
        },
        certidaoNascimento: {
            type: String,
            trim: true
        },
        certidaoCasamento: {
            type: String,
            trim: true
        },
        reservista: {
            type: String,
            trim: true
        },
        numeroPIS: {
            type: String,
            trim: true
        },
        guiaExameEmitida: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

employeeSchema.virtual("documents", {
    ref: "document",
    localField: "_id",
    foreignField: "employee",
    justOne: true
});

employeeSchema.set("toJSON", { virtuals: true });
employeeSchema.set("toObject", { virtuals: true });

export const employee = mongoose.model("employee", employeeSchema);