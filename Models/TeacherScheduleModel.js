const mongoose = require("mongoose");

const TeacherScheduleSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            required: true,
         },
        teacher: { type: String, 
            required: true, 
            unique:true
        
        },
        Sat: [{
            module: { type: String, required: true  },
            code_module: { type: String },
            code_classe: { type: String,required: true,},
            Hour: { type: String, required: true, }
        }],
        Sun: [{
            module: { type: String, required: true},
            code_module: { type: String,},
            code_classe: { type: String ,required: true,},
            Hour: { type: String, required: true, }
        }],
        Mon: [{
            module: { type: String, required: true, },
             code_module:{type: String, },
            code_classe: { type: String ,required: true,},
            Hour: { type: String, required: true, }
        }],
        Tue: [{
            module: { type: String, required: true, },
            code_module:{type: String,},
            code_classe: { type: String, required: true, },
            Hour: { type: String, required: true, }
        }],
        Wed: [{
            module: { type: String, required: true, },
            code_module:{type: String, },
            code_classe: { type: String, required: true, },
            Hour: { type: String, required: true, }
        }],
        Thur: [{
            module: { type: String, required: true, },
            code_classe: { type: String, required: true, },
            code_module:{type: String, },
            Hour: { type: String, required: true, }
        }]
    },
    { timestamps: true,
      collection :"Teachersschedules", 
     }
);


// module.exports = mongoose.model("Teachersschedules", TeacherScheduleSchema);

module.exports = TeacherScheduleSchema;

