const mongoose = require('mongoose');

const ModuleSchema = new mongoose.Schema({
  schoolId: {
    type: String,
    required: true
  },
  code_module: {
    type: Number
  },
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  teachers: {
    type: Array,
  },
  description: {
    type: String,
    trim: true
  },
  evaluation_phases: [{
    type: String,
    required: true,
    // enum: ["évaluation continue", "devoir", "devoir maison", "examen"]
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: "modules"
});

// module.exports = mongoose.model("modules", ModuleSchema);
module.exports = ModuleSchema;