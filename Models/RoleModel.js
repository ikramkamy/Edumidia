const mongoose = require("mongoose");

const RoleSchema = new mongoose.Schema(
    {

        schoolId: {
            type: String,
            required: true,
            default:""
        },
        user_name:String,  
        email: { 
            type: String,
            //  required: true, 
            //  unique: true 
            
            },
             
        role: {
            type: String,
            default: "admin",
            enum: ["super admin", "admin", "agent-admin", "teacher", "parent", "élève","student"],
        }

    },
    { timestamps: true ,
      collection: 'roles' 
    }
);


// module.exports = mongoose.model("roles", RoleSchema);
module.exports =  RoleSchema;

