const mongoose = require("mongoose");

const DevoirSchema = new mongoose.Schema(
    {
        schoolId: {
            type: String,
            required: true,
        },
        module_id: { type: String, required: true },
        module:{type: String, required: true },
        module_code :{ type: String, required: true },
        classe_id: { type: String, required: true },
        prof_id: { type: String, required: true },
        date_redu: { type: String, required: true },
        status:{type:Boolean},
        fileUrl: { type: String },
        description_devoir: { type: String, required: true}
    },
    {
        timestamps: true,
        collection: "devoirs",
    }
);


// module.exports = mongoose.model("devoirs", DevoirSchema);
module.exports = DevoirSchema;

