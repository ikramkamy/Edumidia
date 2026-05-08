const mongoose = require("mongoose");

const ParentSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            // required: true,
        },
        is_tutor: { type: Boolean},
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        user_name: {
            type: String,
            unique: true,
        },
        type_parent: {
            type: String,
        },
        password: { type: String },
        email: { type: String, required: true, unique: true },
        enfants_ids: { type: Array, required: true },
        enfants: { type: Array, },
        adress: { type: String, required: true },
        profession: { type: String },
        phoneNumber: {

            type: String,
            required: false,
            unique: true,
        },
        role: {
            type: String,
            default: "parent",
        },
        status: {
            type: String,
            default: "Actif",
            // enum: ["Actif", "Suspended", "Pending"],
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        collection: 'parents'
    }
);


module.exports = ParentSchema;

