const mongoose = require("mongoose");

const PermissionModel = new mongoose.Schema(
    {
        user_name: String,
        permission: {
            type: String,

        },
        status: {
            type: Boolean,
        },
        role: {
            type: String,
            default: "admin",
            enum: ["super admin", "admin", "agent-admin", "teacher", "parent", "élève", "student"],
        }

    },
    {
        timestamps: true,
        collection: 'permissions'
    }
);

module.exports = PermissionModel;

