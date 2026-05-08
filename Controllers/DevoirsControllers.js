// const Devoir = require('../Models/DevoirModel');
const NotificationModel = require('../Models/NotificationModel');
const mongoose = require("mongoose");

const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const DevoirModel = require('../Models/DevoirModel')
const ModuleModel = require("../Models/ModuleModel");

const addHomeWork = async (req, res) => {
    const { module_id, module_code, classe_id, prof_id, date_redu, description_devoir, schoolId, event, module } = req.body;
    const file = req.file;
    const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);
    const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);

    try {

        if (!module_id || !classe_id || !prof_id || !date_redu || !description_devoir || !schoolId) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires."
            });
        }
        const newDevoir = await Devoir.create({
            schoolId,
            module_id,
            module_code,
            module,
            classe_id,
            prof_id,
            date_redu,
            fileUrl: `/uploads/devoirs/${file.filename}`,
            description_devoir
        });
        // pour les élève cette notification est afficher par classes le devoir concerne toute la classe et Même pour les parent ça concerne la classe de leur enfant 



        const response_notif = await Notification.create({
            ID: "N005",
            schoolId,
            code_classe: classe_id,
            event: "Devoir programmée",
            content: {
                Date: date_redu,
                module: module,

            },
            recipient: classe_id,
        })
        if (!response_notif) {
            return res.status(404).json({
                message: "Erreur lors de la crétion des notifications devoirs programmés",
                error: error.message
            });
        }
        return res.status(201).json({
            message: "Devoir ajouté avec succès",
            data: newDevoir,
            response_notif,



        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de l'ajout du devoir",
            error: error.message
        });
    }
};

const getHomeWork = async (req, res) => {
    try {
        const { classe_id, module_id, schoolId } = req.body;
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);

        if (!classe_id || !module_id) {
            return res.status(400).json({ message: "classe_id et module_id sont requis" });
        }

        const devoirs = await Devoir.find({
            classe_id,
            module_id
        });

        if (!devoirs || devoirs.length === 0) {
            return res.status(404).json({ message: "Aucun devoir trouvé pour ce module et cette classe" });
        }

        return res.status(200).json({
            message: "Devoirs récupérés avec succès",
            data: devoirs
        });

    } catch (error) {

        return res.status(500).json({
            message: "Erreur serveur lors de la récupération des devoirs",
            error: error.message
        });
    }
};
const getHomeWorkByID = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);
        const response = await Devoir.findById(req.params.id);
        if (!response) return res.status(404).json("aucun devoir n'est trouvé");
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};
//get homework by teacher ID (pour toutes les classes / tout les modules)
const getHomeWorkByTeacherID = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);

        const response = await Devoir.find({ prof_id: req.params.id });
        if (!response) return res.status(404).json("aucun devoir n'est trouvé");
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
}
const getHomeWorkByClasseID = async (req, res) => {
    // const { prof_id } = req.body;
    try {

        const { schoolId } = req.params;

        // const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);

        // const response = await Devoir.find({
        //     classe_id: req.params.id,
        //     // prof_id: prof_id
        // });

        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);
        const Module = await getTenantModel(schoolId, "ModuleModel", ModuleModel);

        const response = await Devoir.aggregate([
            {
                $match: {
                    classe_id: req.params.id ,
                   
                }
            },
            {
                $lookup: {
                    from: Module.collection.name,
                    let: { moduleId: "$module_id" }, // module_id est une string
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: [{ $toString: "$_id" }, "$$moduleId"]
                                }
                            }
                        }
                    ],
                    as: "module"
                }
            },
            {
                $unwind: { path: "$module", preserveNullAndEmptyArrays: true }
            }
        ]);
        if (!response) return res.status(404).json("aucun devoir n'est trouvé");
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
}
const updateDevoir = async (req, res) => {
    const { module_id, classe_id, prof_id, date_redu, description_devoir ,status} = req.body;
    const { id, schoolId } = req.params;

    try {



        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);
        const updated = await Devoir.findByIdAndUpdate(
            id,
            { module_id, classe_id, prof_id, date_redu, description_devoir ,status},
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Aucun devoir trouvé" });
        }

        res.status(200).json({
            message: "Devoir mis à jour avec succès",
            data: updated
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la mise à jour du devoir",
            error: error.message
        });
    }
};
const deleteDevoir = async (req, res) => {
    const { id, schoolId } = req.params;

    try {
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);
        const deleted = await Devoir.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Aucun devoir trouvé" });
        }

        res.status(200).json({ message: "Devoir supprimé avec succès", deleted });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression du devoir",
            error: error.message
        });
    }
};
const dateToTimestamp = (dateString) => {
    return new Date(dateString).getTime();
}
//cette fonction sera utilisé par les parents et par les élèves
const getToDoHomeWork = async (req, res) => {

    try {
        const { classe_id, schoolId } = req.params;
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);

        if (!classe_id) {
            return res.status(400).json({ message: "classe_id et module_id sont requis" });
        }

        const devoirs = await Devoir.find({
            classe_id: classe_id,
        });

        const toDoHomeWork = devoirs.filter((e) => dateToTimestamp(e.date_redu) > Date.now())
        if (!toDoHomeWork || toDoHomeWork.length === 0) {
            //return res.status(404).json({ message: "Aucun devoir trouvé pour cette classe" });
        }

        return res.status(200).json({
            message: "Devoirs récupérés avec succès",
            data: devoirs,
            date: Date.now(),
            compaire: dateToTimestamp(devoirs[0].updatedAt),
            totdo: toDoHomeWork
        });

    } catch (error) {

        return res.status(500).json({
            message: "Erreur serveur lors de la récupération des devoirs",
            error: error.message
        });
    }
}

const getAllhomeWork = async (req, res) => {

    try {
        const { schoolId } = req.params;
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);

        const devoirs = await Devoir.find();


        return res.status(200).json({
            message: "Devoirs récupérés avec succès",

            totdo: devoirs
        });

    } catch (error) {

        return res.status(500).json({
            message: "Erreur serveur lors de la récupération des devoirs",
            error: error.message
        });
    }
}
//fonction pour afficher les devoirs encours ils suffis de filtrer les devoirs par date les devoirs qui ont une date_redu supérieur à la date actuel sont des devoir en_cours

module.exports = {
    addHomeWork,
    getHomeWork,
    getHomeWorkByID,
    updateDevoir,
    deleteDevoir,
    getHomeWorkByTeacherID,
    getHomeWorkByClasseID,

    getToDoHomeWork,
    getAllhomeWork
}