const mongoose = require("mongoose");

const HistoriqueSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            required: true,
         },
        user_info: {
             type: Object,
             required: true 
            
        },
        subject: { type: String, required: true },
        admin_info: { 
            type: Object, 
            // required: true 
        },
        
        status: {
            type: Boolean,
            default: true,
           
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        details:{
            type:Object,
        }
    },
    { timestamps: true ,
    collection: "historiques",
    }
);


// module.exports = mongoose.model("historiques", HistoriqueSchema);
module.exports =  HistoriqueSchema;

