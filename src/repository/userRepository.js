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