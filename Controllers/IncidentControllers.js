const IncidentModel = require("../Models/IncidentModel");
const NotificationModel = require('../Models/NotificationModel');
const ParentModel = require('../Models/ParentModel');
const StudentModel = require("../Models/StudentsModel");


const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
// Create
const createIncident = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const incident = await Incident.create(req.body);
        const eleve = await Student.findOne({_id:req.body.eleve_id})
        const recipient = await Parent.findOne({
            // enfants_ids: { $in: [req.body.eleve_id] },
            _id:eleve.parent_id,
            is_tutor: true

        });


        if (recipient) {
            const response_notif = await Notification.create({
                ID: "N008",
                schoolId: req.body.schoolId,
                code_classe: req.body.classe_id,
                event: "Observation disciplinaire",
                content: {
                    student_id: req.body.code_eleve,
                    student_name: req.body.eleve_name,
                    Date: req.body.date,
                    description_incident: req.body.description_incident

                },
                recipient: recipient._id,
            })

            console.log(response_notif)

        }
        if (!recipient) {
            res.status(500).json("erreur lors de l'envoie de la notification, parent non trouvé");
        }

        res.status(201).json({ message: "incident crée avec succès", incident });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la création de l'incident.",
            err: error.message
        });
    }
};
// Read All
const getAllIncidentsByClasseId = async (req, res) => {
    const { classe_id, schoolId } = req.params;
    try {
        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);

        const incidents = await Incident.find({ classe_id: classe_id });
        res.status(200).json(incidents);
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des incidents." });
    }
};
const getAllIncidentsByStudent = async (req, res) => {
    const { code_eleve, schoolId } = req.params;
    try {
        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);

        const incidents = await Incident.find({ eleve_id: code_eleve });
        res.status(200).json(incidents);
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des incidents." });
    }
};
// Read One
const getAllIncidentsByEleveId = async (req, res) => {
    try {

        const { schoolId } = req.params;

        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);

        const incident = await Incident.find({ eleve_id: req.params.eleve_id });
        if (!incident) {
            return res.status(404).json({ message: "Incident non trouvé." });
        }
        res.status(200).json(incident);
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération de l'incident." });
    }
};
// Update
const updateIncident = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);

        const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!incident) {
            return res.status(404).json({ message: "Incident non trouvé." });
        }
        res.status(200).json(incident);
    } catch (error) {
        res.status(400).json({ message: "Erreur lors de la mise à jour de l'incident." });
    }
};

// Delete
const deleteIncident = async (req, res) => {
    try {

        const { schoolId } = req.params;
        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);
        const incident = await Incident.findByIdAndDelete(req.params.id);
        if (!incident) {
            return res.status(404).json({ message: "Incident non trouvé." });
        }
        res.status(204).send({ message: "incident supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la suppression de l'incident." });
    }
};

const AfficherKPIIncident = async (req, res) => {
    try {
        const { classe_id, schoolId, id } = req.params;

        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);

        const incidents = await Incident.find({ eleve_id: id });

        if (!incidents || incidents.length === 0) {
            return res.status(404).json({ message: "Aucun incident enregistré pour cet élève." });
        }

        const total = incidents.length;
        const incident_majeurs = incidents.filter(e => e.type === "majeur").length;
        const incident_mineurs = incidents.filter(e => e.type === "mineur").length;
        const incident_non_traites = incidents.filter(e => e.status === "non traité").length;

        return res.status(200).json({
            total,
            incident_majeurs,
            incident_mineurs,
            incident_non_traites
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération des incidents.",
            error: error.message
        });
    }
};

const TotalIncident = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel);
        const incident = await Incident.find();
        if (!incident) {
            return res.status(404).json({ message: "Incident non trouvé." });
        }
        res.status(200).json({
            total: incident.length,

        });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération de l'incident." });
    }
}



module.exports = {
    TotalIncident,
    createIncident,
    getAllIncidentsByClasseId,
    getAllIncidentsByEleveId,
    updateIncident,
    deleteIncident,
    getAllIncidentsByClasseId,

    getAllIncidentsByStudent,
    AfficherKPIIncident
};
