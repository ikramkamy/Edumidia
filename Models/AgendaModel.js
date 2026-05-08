const mongoose = require("mongoose");

const AgendaSchema = new mongoose.Schema(
    {
        code_classe: {
            type: Number,
        },
        
        
    },
    { timestamps: true }
);


module.exports = mongoose.model("agendas", AgendaSchema);

