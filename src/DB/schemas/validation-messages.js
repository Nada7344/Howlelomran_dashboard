// Arabic validation messages. The dashboard is Arabic-only and shows these texts under the field,
// so they do not repeat the field name (the field is already highlighted).
// Mongoose reads these when a schema is defined, so every model file imports this module first.
import mongoose from "mongoose";

const { messages } = mongoose.Error;

messages.general.default = "القيمة المدخلة غير صحيحة";
messages.general.required = "هذا الحقل مطلوب";
messages.general.allowNull = "هذا الحقل لا يقبل قيمة فارغة";
messages.Number.min = "القيمة أقل من الحد الأدنى المسموح ({MIN})";
messages.Number.max = "القيمة أكبر من الحد الأقصى المسموح ({MAX})";
messages.Number.enum = "القيمة المختارة غير مسموحة";
messages.Date.min = "التاريخ أقدم من الحد المسموح";
messages.Date.max = "التاريخ أحدث من الحد المسموح";
messages.String.enum = "القيمة المختارة غير مسموحة";
messages.String.match = "الصيغة المدخلة غير صحيحة";
messages.String.minlength = "النص أقصر من الحد الأدنى ({MINLENGTH} حرف)";
messages.String.maxlength = "النص أطول من الحد المسموح ({MAXLENGTH} حرف)";
