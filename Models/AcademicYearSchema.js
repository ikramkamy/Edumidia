const mongoose = require('mongoose');

const periodSchema = new mongoose.Schema({
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
   name: { type: String, trim: true }, 
}, 
{ _id: false });

const academicYearSchema = new mongoose.Schema({
  schoolYear: {
    type: String,
    required: true,
    unique: true,
    match: /^\d{4}-\d{4}$/
  },
  trimesters: {
    type: [periodSchema],
    validate: {
      validator: (v) => v.length === 3,
      message: ''
    }
  },
  holidays: {
    type: [periodSchema],
    validate: {
      validator: (v) => v.length === 3,
      message: ''
    }
  },
  isActive: {
    type: Boolean,
    default: false
  },
  createdAt: { type: Date, default: Date.now }
},{
   collection : "AcademicYear"
});

module.exports =academicYearSchema;