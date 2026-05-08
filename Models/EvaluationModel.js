const mongoose = require("mongoose");

const EvaluationSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            required: true,
         },
        code_eleve: {
            type: String,
            // unique :true,
        },
        trimestre:{
            type:Number,
            default:1,           
        },
        code_classe : {
            type: String,
            default:""
        },
        modules: [
            {
                module_name : String,
                module_code : Number,
                evaluations :{type : Object, required:true},
                coefficient: Number,
                moyenne_module : Number,
                teacher_name : String,
            }
        ],
        observation: String,
        niveau_scolaire :String,
        moyenne_generale: Number,
        apte_sport:Boolean,
        avis: {
            type: String,
            default: "non précisé",
            // enum: ["admis(e)", "redoublé(e)"],
        },
        
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    { 
      timestamps: true ,
      collection:"evaluations"  
    }
);

//module.exports = mongoose.model("evaluations", EvaluationSchema);
module.exports = EvaluationSchema;


//arabe 
//des indication , expression orale écrite 4
//math indication , examen par trimestres
//fichier application () // flash disque => excel , 
//colléges lycées nader présence absence aussi un mois expulsée 
//ratrappage 
//frasçais  indication
//music /chanson 

//math  => evaluation > examen 
//arab
//science
//musique
//desin (tachkilia)
//histoire géo 
//français / anglais 