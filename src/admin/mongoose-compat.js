// Compatibility shim between Mongoose 9 and @adminjs/mongoose 4.1.0.
//
// @adminjs/mongoose 4.1.0 (the latest release) was written for Mongoose 8, and Mongoose 9 changed
// two things it relies on for every array field (images, phones, page sections, section items...):
//
// 1. `SchemaArray#caster` was removed and replaced by `embeddedSchemaType`.
//    Without it the whole dashboard fails with:
//      TypeError: Cannot destructure property 'instance' of 'this.mongoosePath.caster' as it is undefined
//
// 2. The element of an array of sub-documents now reports `instance === "DocumentArrayElement"`
//    (Mongoose 8 reported nothing). The adapter does not know that name, treats the array as a list of
//    plain strings, and the page sections editor shows one empty text box per section instead of the
//    section fields. Saving from that form can wipe the sections.
//
// The getter below restores the Mongoose 8 shape. It is only installed when Mongoose does not already
// provide `caster`, so it does nothing on Mongoose 8 and can be deleted once the adapter supports
// `embeddedSchemaType`.
import mongoose from "mongoose";

const ArraySchemaType = mongoose.Schema.Types.Array;

const toLegacyCaster = (embeddedSchemaType) => {
    if (!embeddedSchemaType) return embeddedSchemaType;
    // Sub-document arrays: hide `instance` so the adapter falls back to its "has a schema => Embedded" rule.
    if (embeddedSchemaType.schema && embeddedSchemaType.instance === "DocumentArrayElement") {
        return Object.create(embeddedSchemaType, { instance: { value: undefined } });
    }
    return embeddedSchemaType;
};

if (!("caster" in ArraySchemaType.prototype)) {
    Object.defineProperty(ArraySchemaType.prototype, "caster", {
        configurable: true,
        get() {
            return toLegacyCaster(this.embeddedSchemaType);
        },
    });
}
