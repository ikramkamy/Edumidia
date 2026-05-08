const mongoose = require("mongoose");

const IncidentSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            required: true,
         }, 
         type :{
          type: String,
          
         },      
        eleve_id: { type: String, required: true },
        classe_id: { type: String, required: true },
        prof_id : {type :String ,required :true},
        date : {type :Date , required : true},
        statut : {
            type :String,
            default:'non traité'
        },
        description_incident : {type:String , required :true}
       
    },
    { timestamps: true ,
     collection: "incidents",
    }
);


// module.exports = mongoose.model("incidents", IncidentSchema);
module.exports =IncidentSchema;
