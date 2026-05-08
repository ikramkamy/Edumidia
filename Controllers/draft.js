const Admin = require('../Models/AdminModel');
const Student = require('../Models/StudentModel'); 
const Teacher = require('../Models/TeacherModel');
const Parent = require('../Models/ParentModel');

// ----------------------------
// Add Student Function
// ----------------------------
const addStudent = async (req, res) => {
    try {
        const {
            first_name,
            last_name,
            password,
            inscription_num: code,
            age,
            classe,
            phone: phoneNumber,
            parent_phone_number
        } = req.body;

        if (!first_name || !last_name || !password || !code || !age || !classe || !phoneNumber) {
            return res.status(400).json({ message: "Tous les champs obligatoires doivent être remplis." });
        }

        let parent = await Parent.findOne({ phone_number: parent_phone_number });

        if (!parent) {
            parent = await Parent.create({
                phone_number: parent_phone_number,
                code: `PARENT-${Date.now()}` 
            });
        }


        const newStudent = await Student.create({
            first_name,
            last_name,
            password,
            code,
            age,
            classe,
            phoneNumber,
            parent_id: parent._id
        });

        return res.status(201).json({
            message: "Étudiant ajouté avec succès",
            student: newStudent
        });

    } catch (error) {
        console.error("Erreur lors de l'ajout de l'étudiant :", error);
        return res.status(500).json({ message: "Erreur serveur interne" });
    }
};

// ----------------------------
// Add Parent Function
// ----------------------------
const addParent = async (req, res) => {
    try {
        const { phone_number, ...rest } = req.body;

        if (!phone_number) {
            return res.status(400).json({ message: "Le numéro de téléphone est requis." });
        }

        const existingParent = await Parent.findOne({ phone_number });

        if (existingParent) {
            return res.status(400).json({ message: "Ce parent existe déjà." });
        }

        const newParent = await Parent.create({ phone_number, ...rest });

        return res.status(201).json({
            message: "Parent ajouté avec succès",
            parent: newParent
        });

    } catch (error) {
        console.error("Erreur lors de l'ajout du parent :", error);
        return res.status(500).json({ message: "Erreur serveur interne" });
    }
};