// Saving a dashboard user (AdminJS "new" and "edit" actions).
//
// The password is never taken from the form as it is: it is hashed here and written as `passwordHash`.
// The rules:
//   - a new user needs a password (at least ADMIN_PASSWORD_MIN_LENGTH characters)
//   - an empty password on edit means "keep the current one"
//   - a user who changes their OWN password must type the current password first
//   - a user cannot switch off their own account while logged in (the dashboard would lock them out)
import { ValidationError } from "adminjs";
import { AdminModel } from "../../DB/index.js";
import { compareHash, generateHash } from "../../common/utils/index.js";

export const ADMIN_PASSWORD_MIN_LENGTH = 10;

const PASSWORD_TOO_SHORT = `كلمة المرور لازم تكون ${ADMIN_PASSWORD_MIN_LENGTH} حروف على الأقل`;
const FORM_ERROR = "في أخطاء في البيانات، راجع الحقول الملونة";

const fail = (field, message) => {
    throw new ValidationError({ [field]: { message } }, { message: FORM_ERROR });
};

const isSaving = (request) => request.method?.toLowerCase() === "post";
const isFalse = (value) => value === false || value === "false";

export const handleAdminUser = async (request, context) => {
    if (!isSaving(request)) return request;

    const payload = { ...(request.payload ?? {}) };
    const newPassword = typeof payload.password === "string" ? payload.password : "";
    const currentPassword = typeof payload.currentPassword === "string" ? payload.currentPassword : "";

    // Form-only fields are removed, and the hash is only ever written from the new password below.
    delete payload.password;
    delete payload.currentPassword;
    delete payload.passwordHash;

    if (typeof payload.username === "string") {
        payload.username = payload.username.trim().toLowerCase();
    }

    const recordId = request.params?.recordId ? String(request.params.recordId) : "";
    const isNew = !recordId;
    const isSelf = !isNew && recordId === String(context.currentAdmin?.id ?? "");

    if (isNew && payload.username) {
        const taken = await AdminModel.exists({ username: payload.username });
        if (taken) fail("username", "اسم المستخدم ده موجود قبل كده");
    }

    if (isNew && !newPassword) fail("password", "اكتب كلمة المرور للمستخدم الجديد");

    if (isSelf && isFalse(payload.isActive)) {
        fail("isActive", "ما تقدرش توقف حسابك وانت داخل عليه");
    }

    if (newPassword) {
        if (newPassword.length < ADMIN_PASSWORD_MIN_LENGTH) fail("password", PASSWORD_TOO_SHORT);

        if (isSelf) {
            const stored = await AdminModel.findById(recordId).select("+passwordHash").lean().exec();
            const matches = stored && (await compareHash(currentPassword, stored.passwordHash));
            if (!matches) fail("currentPassword", "كلمة المرور الحالية غلط");
        }

        payload.passwordHash = await generateHash(newPassword);
    }

    request.payload = payload;
    return request;
};
