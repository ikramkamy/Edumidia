const mongoose = require("mongoose");

const SallesSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            required: true,
        },
        type: { type: String, },
        etage: { type: String,  },
        nom: { type: String, },
        salle: { type: String, },
        capacite:{type: Number},
        tables:{type: Number},
        chaises :{type: Number},
        superficie :{type: Number},  
        modules:{
            type: Array
        },  
        equipements: { type: Array }

    },
    {
        timestamps: true,
        collection: "salles"
    }
);



// module.exports = mongoose.model("classes", ClasseSchema);
module.exports = SallesSchema

