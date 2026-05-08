const mongoose = require("mongoose");

const ActivitySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            required: true,
            trim: true,
            enum: ["super admin", "admin", "teacher", "parent", "student"],
        },
        ip_address: {
            type: String,
            required: true,
            trim: true,
        },
        details: {
            type: Object,
            required: true,
        },

    },
    {
        timestamps: true,
        collection: "activities",
    }
);


module.exports = ActivitySchema;