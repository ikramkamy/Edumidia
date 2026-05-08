const Tanant = require("../Models/TenentsModel");

// ✅ Create (Add new tenant)
const createTanant = async (req,res) => {
  const data= req.body
  try {
    const newTanant = new Tanant(data);
    const savedTanant = await newTanant.save();
    res.status(201).json("une nouvelle base de données a étè crée")
  } catch (error) {
    res.statu(500).json({
      message:error.message
    })
  }
};

// ✅ Read (Get all tenants)
const getAllTanants = async (req,res) => {
  try {
    const response = await Tanant.find();
    if(!response){
        res.status(404).json("aucune école n'est installée")
    }
    res.status(200).json(response)
  } catch (error) {
    throw error;
  }
};

// ✅ Read (Get tenant by ID)
const getTanantById = async (id) => {
  try {
    return await Tanant.findById(id);
  } catch (error) {
    throw error;
  }
};

// ✅ Update (By ID)
const updateTanant = async (id, updateData) => {
  try {
    return await Tanant.findByIdAndUpdate(id, updateData, { new: true });
  } catch (error) {
    throw error;
  }
};

// ✅ Delete (By ID)
const deleteTanant = async (req,res) => {
  const id= req.params.id;
  try {
   const response= await Tanant.findByIdAndDelete(id);

   res.status(200).json(response)
  } catch (error) {
    res.status(500).json({
      message : error.message
    })
  }
};

module.exports = {
  createTanant,
  getAllTanants,
  getTanantById,
  updateTanant,
  deleteTanant,
};
