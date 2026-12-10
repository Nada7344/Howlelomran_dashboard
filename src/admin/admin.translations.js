// Arabic texts of the dashboard: buttons, messages, the login page and the resource names in the sidebar.
// The names of the fields are not here: see property-labels.js (AdminJS cannot translate nested fields).

const generalTranslations = {
    actions: {
        new: "إضافة", edit: "تعديل", show: "عرض", delete: "حذف", bulkDelete: "حذف المحدد",
        list: "عرض الكل", search: "بحث", filter: "تصفية",
    },
    buttons: {
        save: "حفظ", addNewItem: "إضافة عنصر", filter: "تصفية", applyChanges: "تطبيق", resetFilter: "إعادة ضبط",
        confirm: "تأكيد", cancel: "إلغاء", logout: "تسجيل الخروج", login: "تسجيل الدخول",
        seeTheDocumentation: "التوثيق", createFirstRecord: "إضافة أول عنصر",
        filterActive: "تصفية ({{count}})", 
        confirmRemovalMany: "تأكيد حذف {{count}} عنصر", confirmRemovalMany_plural: "تأكيد حذف {{count}} عناصر",
        contactUs: "تواصل معنا",
    },
    labels: {
        loginWelcome: "لوحة تحكم حول العمران", email: "اسم المستخدم", password: "كلمة المرور",
        navigation: "القائمة", filters: "التصفية", dashboard: "الرئيسية", selectedRecords: "المحدد ({{selected}})",
        pages: "الصفحات", adminVersion: "الإصدار: {{version}}", appVersion: "التطبيق: {{version}}",
    },
    properties: { length: "الطول", from: "من", to: "إلى" },
    messages: {
        loginWelcome: "إدارة محتوى الموقع", loginButton: "تسجيل الدخول",
        successfullyCreated: "تمت الإضافة بنجاح",
        successfullyUpdated: "تم الحفظ بنجاح",
        successfullyDeleted: "تم الحذف بنجاح",
        thereWereValidationErrors: "في أخطاء في البيانات، راجع الحقول الملونة",
        forbiddenError: "مش مسموح لك بالعملية دي",
        anyForbiddenError: "مش مسموح لك بالعملية دي",
        confirmDelete: "متأكد إنك عايز تحذف العنصر ده؟",
        noRecordsInResource: "مفيش عناصر لسه",
        noRecords: "مفيش عناصر",
        errorFetchingRecords: "مقدرناش نحمّل العناصر",
        invalidCredentials: "اسم المستخدم أو كلمة المرور غلط",
        loginError: "اسم المستخدم أو كلمة المرور غلط",
        successfullyBulkDeleted: "تم حذف {{count}} عنصر", successfullyBulkDeleted_plural: "تم حذف {{count}} عناصر",
        bulkDeleteError: "حصل خطأ أثناء الحذف. راجع الـ console لمزيد من التفاصيل",
        errorFetchingRecord: "مقدرناش نحمّل العنصر",
        noRecordsSelected: "ما اخترتش أي عناصر",
        theseRecordsWillBeRemoved: "العنصر ده هيتحذف", theseRecordsWillBeRemoved_plural: "العناصر دي هتتحذف",
        pickSomeFirstToRemove: "اختار العناصر الأول عشان تحذفها",
        error404Resource: "القسم {{resourceId}} مش موجود",
        error404Action: "القسم {{resourceId}} مفيهوش العملية {{actionName}} أو مش مسموح لك بيها",
        error404Record: "القسم {{resourceId}} مفيهوش العنصر {{recordId}} أو مش مسموح لك بيه",
        seeConsoleForMore: "راجع الـ console لمزيد من التفاصيل...",
        pageNotFound_title: "الصفحة مش موجودة",
        pageNotFound_subtitle: "الصفحة <strong>\"{{pageName}}\"</strong> مش موجودة",
        keyPlaceholder: "المفتاح", valuePlaceholder: "القيمة",
        keyInUse: "المفاتيح لازم تكون مختلفة",
    },
    components: {
        DropZone: {
            placeholder: "اسحب الصورة هنا، أو اضغط للاختيار",
            acceptedSize: "أقصى حجم: {{maxSize}}",
            acceptedType: "الأنواع المسموحة: {{mimeTypes}}",
            unsupportedSize: "الملف {{fileName}} حجمه كبير",
            unsupportedType: "الملف {{fileName}} نوعه غير مسموح: {{fileType}}",
        },
        LanguageSelector: { availableLanguages: { ar: "العربية" } },
        Login: {
            welcomeHeader: "لوحة التحكم",
            welcomeMessage: "حول العمران - إدارة محتوى الموقع",
            properties: { email: "اسم المستخدم", password: "كلمة المرور" },
            loginButton: "تسجيل الدخول",
        },
    },
};

// A resource's id in AdminJS is its Mongoose model name (Page, Service, Project...).
// Resources sit directly in the sidebar (navigation.name is null, so there is no group with the same name above them).
// Their Arabic name is `options.custom.label` in each resource file.
export const buildResourceTranslations = (resources) =>
    Object.fromEntries(
        resources.map((entry) => {
            const id = entry.resource.modelName;
            return [id, { labels: { [id]: entry.options?.custom?.label ?? id } }];
        }),
    );

export const buildAdminTranslations = (resources) => ({
    ...generalTranslations,
    resources: buildResourceTranslations(resources),
});
