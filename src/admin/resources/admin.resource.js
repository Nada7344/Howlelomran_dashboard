import { AdminModel } from "../../DB/index.js";
import { ADMIN_PASSWORD_MIN_LENGTH, handleAdminUser } from "../hooks/admin-password.hook.js";
import { HIDDEN } from "./helpers.js";

// Dashboard users. Passwords are set here from the dashboard (no terminal needed).
// The hash is never shown or edited directly: the `password` field is hashed by admin-password.hook.js.
const FORM_ONLY = { list: false, filter: false, show: false, edit: true };

export const adminResource = {
    resource: AdminModel,
    options: {
        navigation: { name: null, icon: "Users" }, custom: { label: "المستخدمين" }, navigationOrder: 8,
        properties: {
            _id: { isVisible: HIDDEN }, __v: { isVisible: HIDDEN }, passwordHash: { isVisible: HIDDEN },
            username: { label: "اسم المستخدم", position: 1, description: "للدخول للوحة التحكم. حروف إنجليزية وأرقام، 3 حروف على الأقل" },
            name: { label: "الاسم", position: 2, description: "الاسم اللي هيظهر في اللوحة" },
            isActive: { label: "حساب نشط", position: 3, description: "لو الحساب مش نشط مش هيقدر يدخل اللوحة" },
            password: {
                label: "كلمة المرور", type: "password", position: 4, isVisible: FORM_ONLY,
                description: `${ADMIN_PASSWORD_MIN_LENGTH} حروف على الأقل. سيبها فاضية لو مش عايز تغيّرها`,
            },
            currentPassword: {
                label: "كلمة المرور الحالية", type: "password", position: 5, isVisible: FORM_ONLY,
                description: "مطلوبة بس لو بتغيّر كلمة المرور بتاعتك انت",
            },
            lastLoginAt: { label: "آخر دخول", position: 6, isVisible: { list: true, filter: false, show: true, edit: false } },
        },
        actions: {
            new: { before: [handleAdminUser] },
            edit: { before: [handleAdminUser] },
            // A user cannot delete the account they are logged in with.
            delete: { isAccessible: ({ record, currentAdmin }) => String(record?.id()) !== String(currentAdmin?.id) },
            bulkDelete: { isAccessible: false },
        },
    },
};
