export const CANDIDATE_UPDATABLE_FIELDS = [
    "nomeSocial",
    "dataNascimento",
    "cpf",
    "telefone",
    "endereco",
    "sexo",
    "identidadeGenero",
    "tipoIdentidade",
    "numeroIdentidade",
    "carteiraMotorista",
    "carteiraTrabalho",
    "certidaoNascimento",
    "certidaoCasamento",
    "reservista",
    "numeroPIS"
];

export const RH_UPDATABLE_FIELDS = [
    ...CANDIDATE_UPDATABLE_FIELDS,
    "nomeCompleto",
    "status",
    "guiaExameEmitida"
];

const DIGIT_ONLY_FIELDS = new Set([
    "cpf",
    "numeroIdentidade",
    "carteiraMotorista",
    "carteiraTrabalho",
    "certidaoNascimento",
    "certidaoCasamento",
    "reservista",
    "numeroPIS"
]);

export function sanitizeEmployeeUpdate(payload = {}, allowedFields) {
    const update = {};

    for (const field of allowedFields) {
        if (!Object.prototype.hasOwnProperty.call(payload, field)) continue;

        let value = payload[field];
        if (value === undefined) continue;

        if (typeof value === "string") {
            value = value.trim();
            if (DIGIT_ONLY_FIELDS.has(field)) {
                value = value.replace(/\D/g, "");
            }
            if (value === "") {
                value = null;
            }
        }

        update[field] = value;
    }

    return update;
}