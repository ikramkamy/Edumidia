const mongoose = require("mongoose");

const LogsSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      // required: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,

    },
    Date: {
      type: Date,
      default: Date.now,
      required: true,
    },
    Epic: {
      type: String,
      required: true,
      trim: true,
      enum: ["login", "logout", "create", "update", "delete","echec"],
    },

    role: {
      type: String,
      required: true,
      trim: true,
      enum: ["super admin", "admin", "teacher", "parent", "student"],
    },
    Status: {
      type: Number,
      required: true,
      enum: [0, 1],
    },
    ip_address: {
      type: String,
      required: true,
      trim: true,
    },
    appareil: {
      type: String,
      required: true,
    },
    wilaya: {
      type: String,
      required: true,
    },
    token: {
      type: String,
      default: "non disponible",
      trim: true,
    },
  },
  {
    timestamps: false,
    collection: "Logs",
  }
);

// module.exports = mongoose.model("Logs", LogsSchema);
module.exports = LogsSchema;