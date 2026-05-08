const mongoose = require("mongoose");

const AlertSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            required: true,
        },
        type_alerte: {
            type: String, required: true
        },
        eleve_code: {
            type: String, required: true,
            default: "alerte générale"

        },
        title: { type: String, required: true },
        subject: { type: String, required: true },
        status: {
            type: String,
            default: 'urgent',

        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        collection: "alerts",
    }
);


// module.exports = mongoose.model("alerts", AlertSchema);
module.exports = AlertSchema;

