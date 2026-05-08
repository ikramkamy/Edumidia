const InstitutionModel = require('../Models/Institution')
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");

const createInstitution = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { name, code, localisation, wilaya, dayra,
            commune,
            short_name,
            adresse,
            phone,
            email,
            web_site,
            logo,
            type,
            colors } = req.body;

        const Institution = await getTenantModel(schoolId, "InstitutionModel", InstitutionModel);

        // Créer ou remplacer le document unique basé sur schoolId
        const institutionData = {
            schoolId,
            name,
            code,
            localisation,
            wilaya,
            dayra,
            commune,
            type,
            short_name,
            adresse,
            phone,
            email,
            web_site,
            logo,
            colors
        };

     
        const institution = await Institution.findOneAndUpdate(
            { schoolId }, 
            institutionData, 
            {
                new: true, 
                upsert: true, 
                overwrite: true 
            }
        );

        res.status(201).json({ message: "Institution créée ou mise à jour avec succès", institution });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const getAllInstitutions = async (req, res) => {
    const { schoolId } = req.params;
    const Institution = await getTenantModel(schoolId, "InstitutionModel", InstitutionModel);
    try {
        const institutions = await Institution.find({});
        res.status(200).json(institutions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const getInstitutionById = async (req, res) => {
    const { schoolId } = req.params;
    const Institution = await getTenantModel(schoolId, "InstitutionModel", InstitutionModel);
    try {
        const { id } = req.params;

        const institution = await Institution.findById(id);

        if (!institution) {
            return res.status(404).json({ message: "Institution not found" });
        }

        res.status(200).json(institution);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const getInstitutionBySChoolId = async (req, res) => {
    const { schoolId } = req.params;
    const Institution = await getTenantModel(schoolId, "InstitutionModel", InstitutionModel);
    try {   
        const institution = await Institution.findOne({
            schoolId :schoolId
        });

        if (!institution) {
            return res.status(404).json({ message: "Institution not found" });
        }

        res.status(200).json(institution);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const updateInstitution = async (req, res) => {
    const { schoolId } = req.params;
    const Institution = await getTenantModel(schoolId, "InstitutionModel", InstitutionModel);
    try {
        const { id } = req.params;
        const { name, code, localisation, wilaya, dayra, commune ,  type,
            short_name,
            adresse,
            phone,
            email,
            web_site,
            logo,
            colors} = req.body;

        const updatedInstitution = await Institution.findByIdAndUpdate(
            id,
            {
                name,
                code,
                localisation,
                wilaya,
                dayra,
                commune,
                     type,
            short_name,
            adresse,
            phone,
            email,
            web_site,
            logo,
            colors
            },
            { new: true, runValidators: true }
        );

        if (!updatedInstitution) {
            return res.status(404).json({ message: "Institution not found" });
        }

        res.status(200).json({ message: "Institution mis à jour avec succès", updatedInstitution });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const deleteInstitution = async (req, res) => {
    const { schoolId } = req.params;
    const Institution = await getTenantModel(schoolId, "InstitutionModel", InstitutionModel);
    try {
        const id = req.params.id;

        await Institution.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Etablissement supprimé avec succès",

        });
    } catch (error) {
        throw error;
    }
}

module.exports = {
    createInstitution,
    getAllInstitutions,
    getInstitutionById,
    updateInstitution,
    deleteInstitution,
    getInstitutionBySChoolId

}