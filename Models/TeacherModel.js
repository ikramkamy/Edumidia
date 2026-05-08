const mongoose = require("mongoose");


const TeacherSchema = new mongoose.Schema(
    {
        // schoolId:{
        //      type: String,
        //     //required: true,
        //  },
        
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        password: { type: String, required: true },
        email:{type: String, required: true, unique: true},
        user_image : {type: String}, 
        user_name : {type: String , unique:true}, 
        classes:{type: Array, required:true},
        modules_enseigné : {type : Array, required: true} , 
        phoneNumber: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            default: "teacher",
        },
        status: {
            type: String,
            default: "Actif",
            // enum: ["Active", "Suspended", "Pending"],
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        //     permission:{
        //         type:Array,
        //         required:false,
        //         default:[
        //              {
        //     permission:"saisir les notes",
        //     status:true,
            
        // }, {
        //     permission:"ajouter les devoirs",
        //     status:true,
            
        // },
        // {
        //     permission:"Appel",
        //     status:true,
            
        // },
        //         ]

        //     }
    },
    
    { timestamps: true ,

    collection: 'teachers' 
    }
);


//module.exports = mongoose.model("teachers", TeacherSchema);
module.exports =TeacherSchema;

 
