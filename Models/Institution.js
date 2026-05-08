const mongoose = require("mongoose");

const IntitutionSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            // required: true,
        },

        name: {
            type: String,
            required: true
        },
        code: {
            type: String,
            required: true
        },
        localisation: {
            type: String,
            // required: true,
        },
        wilaya: {
            type: String,
            // required: true,
        },
        dayra: {
            type: String,
            // required: true,
        },
        commune: {
            type: String,
            // required: true,
        },
        type: {
            type: String,
        },
        short_name: {
            type: String,

        },
        adresse: {
            type: String,

        },
        phone: {
            type: String,

        },
        email: {
            type: String,

        },
        web_site: {
            type: String,

        },
        logo: {
            type: String,

        },
        colors: {
            type: Array,

        },
    },
    {
        timestamps: true,
        collection: "institutions",
    }
);


//module.exports = mongoose.model("institutions", IntitutionSchema);
module.exports = IntitutionSchema;

