const CahierTextModel = require("../Models/CahierTextModel");

const { getTenantModel } = require("../Middlewares/getModelOfEachDB");



const createCahierText = async (req, res) => {
  try {

    const { schoolId } = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)
    const cahierText = new CahierText(req.body);


    const saved = await cahierText.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la création du cahier de textes.", error });
  }
};


const getAllCahierTexts = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)
    const cahierTexts = await CahierText.find().sort({ createdAt: -1 });
    res.status(200).json(cahierTexts);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération des cahiers de textes.", error });
  }
};


const getCahierTextById = async (req, res) => {
  try {

    const { schoolId } = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)
    const cahierText = await CahierText.findById(req.params.id);
    if (!cahierText) {
      return res.status(404).json({ message: "Cahier de textes introuvable." });
    }
    res.status(200).json(cahierText);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération du cahier de textes.", error });
  }
};


const updateCahierText = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)
    const updated = await CahierText.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Cahier de textes introuvable." });
    }
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la mise à jour du cahier de textes.", error });
  }
};


const deleteCahierText = async (req, res) => {
  try {
     const {schoolId} = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)
    const deleted = await CahierText.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Cahier de textes introuvable." });
    }
    res.status(200).json({ message: "Cahier de textes supprimé avec succès." });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la suppression du cahier de textes.", error });
  }
};

//Afficher un chaiher text par classe par module pour les profs 
const getCahierTextProf = async (req, res) => {
  const { class_id, code_module } = req.body;
  try {
     const {schoolId} = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)
    const cahierText = await CahierText.find({
      schoolId: schoolId,
      class_id: class_id,
      code_module: code_module,
    }).sort({ "createdAt": -1 });
    if (!cahierText) {
      return res.status(404).json({ message: "Cahier de textes introuvable." });
    }
    res.status(200).json(cahierText);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération du cahier de textes.",
      err: error.message
    });
  }
}

//AFficher le cahier text pour les profs et pour les parent 
const getCahierTextPrent = async (req, res) => {
  try {
    const { class_id} = req.body;
     const {schoolId} = req.params;
    const CahierText = await getTenantModel(schoolId, "CahierTextModel", CahierTextModel)


    const cahierText = await CahierText.find({
      class_id: class_id,
      schoolId: schoolId,

    }).sort({ "createdAt": -1 });
    if (!cahierText) {
      return res.status(404).json({ message: "Cahier de textes introuvable." });
    }
    res.status(200).json(cahierText);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération du cahier de textes.",
      err: error.message
    });
  }
}



module.exports = {
  createCahierText,
  getAllCahierTexts,
  getCahierTextById,
  updateCahierText,
  deleteCahierText,

  //
  getCahierTextProf,
  getCahierTextPrent
};
