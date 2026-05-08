const ModuleModel = require('../Models/ModuleModel');
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");


async function createModule(req, res) {

    const { schoolId } = req.params;
    const Module = await getTenantModel(schoolId, "ModuleModel", ModuleModel)
    try {
        const module = new Module(req.body);
        await module.save();
        res.status(201).json(module);
    } catch (error) {
        res.status(400).json({ erreur: error.message });
    }
}
async function getAllModules(req, res) {
    try {
        const { schoolId } = req.params;
        const Module = await getTenantModel(schoolId, "ModuleModel", ModuleModel)
        const modules = await Module.find();
        res.json(modules);
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération des modules" });
    }
}
async function getModuleById(req, res) {
    try {
        const { schoolId } = req.params;


        const Module = await getTenantModel(schoolId, "ModuleModel", ModuleModel)
        const module = await Module.findById(req.params.id);
        if (!module) return res.status(404).json({ erreur: "Module introuvable" });
        res.json(module);
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération du module" });
    }
}
async function updateModule(req, res) {
    try {
        const { schoolId } = req.params;


        const Module = await getTenantModel(schoolId, "ModuleModel", ModuleModel)
        const module = await Module.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!module) return res.status(404).json({ erreur: "Module introuvable" });
        res.json(module);
    } catch (error) {
        res.status(400).json({ erreur: error.message });
    }
}
async function deleteModule(req, res) {
    const { schoolId } = req.params;


    const Module = await getTenantModel(schoolId, "ModuleModel", ModuleModel)
    try {
        const module = await Module.findByIdAndDelete(req.params.id);
        if (!module) return res.status(404).json({ erreur: "Module introuvable" });
        res.json({ message: "Module supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la suppression du module" });
    }
}

module.exports = {
    createModule,
    getAllModules,
    getModuleById,
    updateModule,
    deleteModule
};

module.exports = {
    createModule,
    getAllModules,
    getModuleById,
    updateModule,
    deleteModule
};
