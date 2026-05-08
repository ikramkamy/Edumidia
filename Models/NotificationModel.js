const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {


    code_classe: {
      type: String,
      required: true,
    },
    schoolId: {
      type: String,
      required: true,
    },
    ID: {
      type: String,
      enum: ["N001", "N002", "N003", "N004", "N005", "N006", "N007", "N008", "N009", "N010", "N011"],
    },

    event: {
      type: String,
      required: true,
    },
    // trigger: {
    //    type: String,
    //   required: true,
    // },
    recipient: {
      type: String,
      // enum: ["teacher", "admin", "student", "parent",], 
    },
    content: {
      type: Object,
      required: true,
},
    // details: {
    //   type: Number,
    //   required: true,

    // },
    // canal: {
    //   type: String,
    //   required: true,
    // },
    // observation: {
    //   type: String,   
    // },
  },
  {
    timestamps: true,
    collection : "notifications", 
  }
);

// module.exports = mongoose.model("notifications", NotificationSchema);
module.exports = NotificationSchema;