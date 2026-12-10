import { AdminModel } from "../DB/index.js";
import { compareHash, generateHash } from "../common/utils/index.js";

// Used when the username does not exist, so the response time does not reveal which usernames exist.
const DUMMY_HASH = await generateHash("dummy-password-for-timing");

// AdminJS calls this with the value typed in its login form.
// The form field is labelled "Username" (see the locale in admin.setup.js).
export const authenticate = async (username, password) => {
    if (typeof username !== "string" || typeof password !== "string") {
        return null;
    }

    const admin = await AdminModel.findOne({
        username: username.trim().toLowerCase(),
        isActive: true,
    })
        .select("+passwordHash")
        .lean()
        .exec();

    const isValid = await compareHash(password, admin?.passwordHash || DUMMY_HASH);

    if (!admin || !isValid) {
        return null;
    }

    await AdminModel.updateOne({ _id: admin._id }, { $set: { lastLoginAt: new Date() } }).exec();

    return {
        id: String(admin._id),
        email: admin.username,
        title: admin.name || admin.username,
    };
};
