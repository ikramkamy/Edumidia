const mongoose = require("mongoose");


const TanantsSchema = new mongoose.Schema(
    {
        schoolId:{
             type: String,
            //required: true,
         },
        
        schoolName :{
                 type: String,
        },
        dbName:{
             type: String,
        },
        wilaya:{
            type: String,
        },
        daira:{
            type: String,
        },
        APC:{
            type: String,
        },
        localisation:{
            type: String,
        }


       
    },
    { timestamps: true }
);


module.exports = mongoose.model("tenants", TanantsSchema);


 
