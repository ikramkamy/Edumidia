
const AlertModel = require('../Models/Alerts')

const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const mongoose = require("mongoose");

const createAlert = async (req, res) => {
  try {
    const { schoolId, eleve_code, subject, role, status,title } = req.body;
         
      const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel)

    if (!schoolId || !eleve_code || !subject || !role) {
      return res.status(400).json({
        success: false,
        message: "Champs requis manquants : schoolId, eleve_code, subject ou role",
      });
    }
    const alert = new Alert({
      schoolId,
      eleve_code,
      subject,
      role,
      title,
      status: status !== undefined ? status : true,
    });
    const savedAlert = await alert.save();
    return res.status(201).json({
      success: true,
      message: "Alerte créée avec succès",
      data: savedAlert,
    });
  } catch (error) {
    console.error("Erreur lors de la création de l'alerte:", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la création de l'alerte",
      error: error.message,
    });
  }
};
const getAlerts = async (req, res) => {
  try {
    const { schoolId, eleve_code, status, createdAt } = req.body;
   const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel);
    if (!schoolId) {
      return res.status(400).json({
        success: false,
        message: "Le champ 'schoolId' est requis dans le corps de la requête."
      });
    }
    const query = { isDeleted: false };
    query.schoolId = schoolId;

    if (eleve_code !== undefined && eleve_code !== null && eleve_code !== '') {
      query.eleve_code = eleve_code;
    }

    if (status !== undefined) {
      query.status = status === true || status === "true";
    }

    if (createdAt) {
      const today = new Date(createdAt);
      if (isNaN(today.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Format de date 'createdAt' invalide. Utilisez YYYY-MM-DD."
        });
      }
      today.setHours(0, 0, 0, 0);
      const endOfToday = new Date(today);
      endOfToday.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: today, $lte: endOfToday };
    }

    const alerts = await Alert.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Alertes récupérées avec succès",
      data: alerts,
      count: alerts.length,
    });

  } catch (error) {
    console.error("Erreur lors de la récupération des alertes:", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la récupération des alertes",
      error: error.message,
    });
  }
};
const getAlertById = async (req, res) => {
  try {
    const { id , schoolId} = req.params;
       const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel)
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "ID d'alerte invalide",
      });
    }
    const alert = await Alert.findOne({ _id: id, isDeleted: false });
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alerte non trouvée ou supprimée",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Alerte récupérée avec succès",
      data: alert,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'alerte:", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la récupération de l'alerte",
      error: error.message,
    });
  }
};
const getAlertByStudent = async (req, res) => {
  try {
      const{ code_eleve , schoolId}=req.params;
      const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel)
  
    // if (!id || !code_eleve) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "ID d'alerte invalide",
    //   });
    // }
    const alert = await Alert.find({ eleve_code: code_eleve, isDeleted: false });
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alerte non trouvée ou supprimée",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Alerte récupérée avec succès",
      data: alert,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'alerte:", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la récupération de l'alerte",
      error: error.message,
    });
  }
};
const updateAlert = async (req, res) => {
  try {
    const { id ,schoolId} = req.params;
      const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel)
    const {status } = req.body;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "ID d'alerte invalide",
      });
    }
    const alert = await Alert.findOne({ _id: id, isDeleted: false });
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alerte non trouvée ou supprimée",
      });
    }
    if (status !== undefined) alert.status = status;
    const updatedAlert = await alert.save();
    return res.status(200).json({
      success: true,
      message: "Alerte mise à jour avec succès",
      data: updatedAlert,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'alerte:", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la mise à jour de l'alerte",
      error: error.message,
    });
  }
};
const deleteAlert = async (req, res) => {
  try {
    const { id ,schoolId} = req.params;
      const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel)
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "ID d'alerte invalide",
      });
    }
    const result = await Alert.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Alerte non trouvée ou déjà supprimée",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Alerte supprimée avec succès",
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de l'alerte:", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la suppression de l'alerte",
      error: error.message,
    });
  }
};

module.exports = {
  createAlert,
  getAlerts,
  getAlertById,
  updateAlert,
  deleteAlert,
  getAlertByStudent
};