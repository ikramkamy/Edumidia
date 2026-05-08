
const SallesSchema = require("../Models/SalleModel");
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const getAllSalles = async (req, res) => {
  try {
    const {schoolId} =req.params;
     const Salles = await getTenantModel(schoolId, "SallesSchema", SallesSchema)
    const salles = await Salles.find();
    res.status(200).json(salles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSalleById = async (req, res) => {
  try {
     const {schoolId,id} =req.params;
     const Salles = await getTenantModel(schoolId, "SallesSchema", SallesSchema)
    const salle = await Salles.findById(id);
    if (!salle) return res.status(404).json({ message: "Salle non trouvée" });
    res.status(200).json(salle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createSalle = async (req, res) => {
  try {
    const {schoolId} =req.params;
    const Salles = await getTenantModel(schoolId, "SallesSchema", SallesSchema)
    const salle = new Salles(req.body);
    await salle.save();
    res.status(201).json(salle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateSalle = async (req, res) => {
  try {
     const {schoolId,id} =req.params;
     const Salles = await getTenantModel(schoolId, "SallesSchema", SallesSchema)
    const salle = await Salles.findByIdAndUpdate(id, req.body, { new: true });
    if (!salle) return res.status(404).json({ message: "Salle non trouvée" });
    res.status(200).json(salle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteSalle = async (req, res) => {
  try {
     const {schoolId,id} =req.params;
     const Salles = await getTenantModel(schoolId, "SallesSchema", SallesSchema)
    const salle = await Salles.findByIdAndDelete(id);
    if (!salle) return res.status(404).json({ message: "Salle non trouvée" });
    res.status(200).json({ message: "Salle supprimée avec succès" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllSalles, getSalleById, createSalle, updateSalle, deleteSalle };
