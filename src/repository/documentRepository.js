import { docs } from "../model/documentModel.js";

export const documentRepository = {
    findByEmployeeId(employeeId) {
        return docs.findOne({ employee: employeeId });
    },

    upsertDocEntry(employeeId, docType, entry) {
        return docs.findOneAndUpdate(
            { employee: employeeId },
            { $set: { [docType]: entry } },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
    },

    resetDocEntry(employeeId, docType) {
        return docs.findOneAndUpdate(
            { employee: employeeId },
            {
                $set: {
                    [docType]: { uploaded: false, url: null, fileId: null }
                }
            },
            { returnDocument: 'after' }
        );
    },
    
    deleteByEmployeeId(employeeId) {
        return docs.findOneAndDelete({ employee: employeeId });
    }
};