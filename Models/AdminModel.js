const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema(
    {

        schoolId: {
            type: String,
            required: true,
        },
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        password: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        phoneOne: {
            type: String,
            required: true,
        },
        poste: {
            type: String,
            required: true,
            enum: ["directeur", "aide administratif", "aide éducatif"],
        },
        role: {
            type: String,
            default: "admin",
            enum: ["super admin", "admin", "agent-admin", "prof", "parent", "élève"],
        },
        status: {
            type: String,
            default: "Actif",
            enum: ["Actif", "Suspended", "Pending"],
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        // permission: {
        //     type: Array,
        //     required: false,
        //     default: [
        //         {
        //             permission: "Accès total",
        //             status: true,

        //         }, {
        //             permission: "gestiondes comptes utilisateurs",
        //             status: true,

        //         },
        //         {
        //             permission: "répondres aux messages",
        //             status: true,

        //         },
        //     ]

        // }
    },
    { 
        timestamps: true,
        collection : "admins"

     }
);


// module.exports = mongoose.model("Admin", AdminSchema);

module.exports =  AdminSchema;

