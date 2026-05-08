const mongoose = require("mongoose");

const AbsenceSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            required: true,
         },
       eleve_list: {
            type: Array,
        },
        code_classe :{

        },
        Date: Date,
        heur:String,
        observation: String,
        module: String,
        code_module:Number,
        teacher_name : String,
        cours_id :String,
        etat: {
            type: String,
            default: "présent",
            enum: ["présent","absence justifié", "absence non justifié" 
                ,"retard non justifié","retard justifié","justifié"],
        },
    },
    { timestamps: true,
     collection : "absences",
     },
   
);


// module.exports = mongoose.model("absences", AbsenceSchema);

module.exports =AbsenceSchema;


