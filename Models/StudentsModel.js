const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            // required: true,
        },
        code: {
            type: String,
            unique: true,
            default: "",
        },
        firstName: {
            type: String,
            required: true,
        },
        lastName: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            default: "",
        },
        parent_id: {
            type: String,
            default: "",
        },
        parent_name: {
            type: String,
            default: "",
        },
        parent_last_name: {

            type: String,
            default: "",
        },
        profession: {
            type: String,
            default: "",
        },

        evaluation_id: {
            type: Number,
            default: 0,
        },
        age: {
            type: Number,
            required: true,
        },
        birth_date: {
            type: String,
            required: true,
        },
        niveau_scolaire: {
            type: String,
            default: "",
        },
        adresse: {
            type: String,
            default: "",
        },
        code_classe: {
            type: String,
            default: "",
        },
        code_schedule: {
            type: String,
            default: "",
        },
        user_name: {
            type: String,
            default: "",
            unique: true,
        },
        phoneNumber: {
            type: String,
            required: true,
        },
        user_image: {
            type: String,
            // required: true,
        },
        role: {
            type: String,
            default: "student",
        },
        status: {
            type: String,
            default: "Pending",
            // enum: ["Active", "Suspended", "Pending"],
        },
        email: {
            type: String,
            default: "",
        },
        //les champs en plus

        // cate_identite :{
        //   type_carte:{  type: String},
        //   numero :{  type: String},
        // } ,
        nationalite: { type: String },
        lieu_naissance: {
            type: String
        },
        type_tuteur: {
            type: String,
            enum: ["pere", "mere", "tuteur", "autre"]
        },
        parent_alt: {
            type_tuteur: {
                type: String,
                enum: ["pere", "mere", "tuteur", "autre"]
            },
            firstName: { type: String },
            lastName: { type: String },
            phoneNumber: { type: String },
            email: { type: String },
            profession: { type: String }
        },
        situation_parent: {
            type: String
        },

        cas_particulier: {
            apte_sport: { type: Boolean, default: true },
            titre: { type: String },
            description: { type: String }
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        collection: 'students'

    }
);

// module.exports = mongoose.model("students", StudentSchema);
module.exports = StudentSchema;