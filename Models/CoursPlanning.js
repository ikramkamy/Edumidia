const mongoose = require("mongoose");

const CoursSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            required: true,
         },
        code_classe: { type: String, required: true },
        schedule_id:{type: String, required: true },
        module: { type: String, required: true },
        code_module: { type: String, required: true },
        teacher: { type: String, required: true },
        Hour: { type: String, required: true},
        jour: { type: String, required: true },
        date: { type: Date, required: true},
        status:{
            type: Number, 
            required: true,
            default : 1,
        } 
        // 1 2 0 
    },
    { timestamps: true ,
       collection : "cours", 
    }
);


// module.exports = mongoose.model("cours", CoursSchema);
module.exports = CoursSchema;

