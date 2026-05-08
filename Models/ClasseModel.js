const mongoose = require("mongoose");

const ClasseSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            required: true,
        },
        type: { type: String, required: false },
        modules: { type: Array, required: true },
        niveau: { type: String, required: true },
        salle: { type: String, required: true },
        code: { type: String, unique: true },
        prof_respondable: {
            type: Object,
            required: false
        },
        nombre_eleves: { type: Number }

    },
    {
        timestamps: true,
        collection: "classes"
    }
);



// module.exports = mongoose.model("classes", ClasseSchema);
module.exports = ClasseSchema

