const mongoose = require('mongoose');

const CahierTextSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
    },
    class_id: {
      type: String,
      required: true,
    },
    code_module: {
      type: Number,
    },
    sujet: {
      type: Object,
      required: true,
    },
    prof: {
      type: Object,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    seance: [
      {
        type: Object,
        required: true,
      },
    ],
  },
  {
    timestamps: true, 
    collection :"CahierText",
  }
);

// module.exports = mongoose.model("CahierText", CahierTextSchema);
module.exports =  CahierTextSchema;
