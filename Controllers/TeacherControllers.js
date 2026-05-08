//remplir la fiche évaluation
//modifier 
// const Teacher = require("../Models/TeacherModel");
// const Devoir = require('../Models/DevoirModel');
const ClasseModel = require('../Models/ClasseModel');
const ParentModel = require('../Models/ParentModel');
const AdminModel = require("../Models/AdminModel")
const StudentModel = require('../Models/StudentsModel');
const HistoriqueModel = require('../Models/HistoriqueModel');
const bcrypt = require("bcryptjs");
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const TeacherModel = require("../Models/TeacherModel");
const roleModel = require('../Models/RoleModel');
const DevoirModel = require('../Models/DevoirModel')



const createTeacher = async (req, res) => {
    try {
        const { firstName,
            lastName,

            email,
            classes, phoneNumber,
            modules_enseigné,
            //we get the schoolID from login
            schoolId
        } = req.body;

        if (!firstName || !lastName || !email || !classes || !phoneNumber) {
            return res.status(400).json({ error: "Tous les champs sont obligatoires." });
        }
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);

        const existingTeacher = await Teacher.findOne({ email });
        if (existingTeacher) {
            return res.status(400).json({ error: "Un enseignant avec cet e-mail existe déjà." });
        }

        const username = `${schoolId}_T${Math.floor(Math.random() * 9000 + 1000)}${phoneNumber[4]}${phoneNumber[5]}`;
        const password = 'edumidia'


        const add_to_role_table = await Role.create({
            schoolId: schoolId,
            role: 'teacher',
            email: email,
            user_name: username
        })
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const teacher = await Teacher.create({
            firstName,
            lastName,
            password: hashedPassword,
            email,
            phoneNumber,
            classes,
            user_name: username,
            modules_enseigné
        });

        res.status(201).json({ message: "Enseignant créé avec succès", teacher, add_to_role_table });
    } catch (err) {
        res.status(500).json({
            error: "Erreur serveur interne",
            message: err.message,

        });
    }
};
const getAllTeachers = async (req, res) => {
    try {

        const schoolId = req.params.schoolId;
        const Teacher = await getTenantModel(schoolId, "teachers", TeacherModel);
        const teachers = await Teacher.find({ isDeleted: false });
        if (!teachers || teachers.length == 0) {
            res.status(404).json({
                message: `aucun prof n'est trouvé dans cette base de données ${schoolId}`
            });
        }
        res.status(200).json(teachers);
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération des enseignants",
            message: err.message
        });
    }
};
const getTeacherOfModule = async (req, res) => {
    try {

        const schoolId = req.params.schoolId;
        const code_module = req.params.code_module;
        const Teacher = await getTenantModel(schoolId, "teachers", TeacherModel);
        const teachers = await Teacher.find({
            isDeleted: false,
            modules_enseigné: { $in: [Number(code_module)] } 
        })
        if (!teachers || teachers.length == 0) {
            res.status(404).json({
                message: `aucun prof n'est trouvé dans cette base de données ${schoolId}`
            });
        }
        res.status(200).json(teachers);
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération des enseignants",
            message: err.message
        });
    }
};
const getTeacherById = async (req, res) => {
    try {
        const { id, schoolId } = req.params;
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const teacher = await Teacher.findOne(
            { _id: id },
            {
                firstName: 1,
                lastName: 1,
                password: 1,
                email: 1,
                user_image: 1,
                classes: 1,
                modules_enseigné: 1,
                phoneNumber: 1,
                // role: 1,
                status: 1,
                user_name: 1,
            }
        );


        if (!teacher) {
            return res.status(404).json({ error: "Enseignant non trouvé" });
        }

        res.status(200).json({ teacher });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération de l'enseignant",
            message: err.message
        });
    }
};
const getTeacherByEmail = async (req, res) => {
    try {
        const { email, schoolId } = req.params;
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const teacher = await Teacher.findOne(
            { email: email },
            {
                firstName: 1,
                lastName: 1,
                password: 1,
                email: 1,
                user_image: 1,
                classes: 1,
                modules_enseigné: 1,
                phoneNumber: 1,
                 role: 1,
                status: 1,
                user_name: 1,
            }
        );


        if (!teacher) {
            return res.status(404).json({ error: "Enseignant non trouvé" });
        }

        res.status(200).json({ teacher });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération de l'enseignant",
            message: err.message
        });
    }
};
const updateTeacher = async (req, res) => {
    try {
        const { id, schoolId } = req.params;
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const { firstName, lastName, email, classes, phoneNumber, modules_enseigné } = req.body;
        const file = req.file;
        // const salt = await bcrypt.genSalt(10);
        // const hashedPassword = await bcrypt.hash(password, salt);


        const teacher = await Teacher.findOneAndUpdate(
            { _id: id, isDeleted: false },
            {
                firstName: firstName,
                lastName: lastName,
                // password: hashedPassword,
                email: email,
                phoneNumber: phoneNumber,
                // classes: classes,
                modules_enseigné: modules_enseigné,
                user_image: `uploads/users_images/teachers/${file.filename}`,
            }
        );

        if (!teacher) {
            return res.status(404).json({ error: "Enseignant non trouvé" });
        }

        res.status(200).json({
            message: "Enseignant mis à jour avec succès",
            teacher: teacher
        });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la mise à jour de l'enseignant",
            message: err.message
        });
    }
};
const updateTeacherAsAdmin = async (req, res) => {
    try {
        const { id, schoolId } = req.params;

        const { firstName, lastName, email, classes, phoneNumber, modules_enseigné, user_name } = req.body;
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);

        const teacher = await Teacher.findOneAndUpdate(
            { _id: id, isDeleted: false },
            {
                firstName: firstName,
                lastName: lastName,
                user_name: user_name,
                email: email,
                phoneNumber: phoneNumber,
                classes: classes,
                modules_enseigné: modules_enseigné,

            }
        );

        if (!teacher) {
            return res.status(404).json({ error: "Enseignant non trouvé" });
        }

        res.status(200).json({
            message: "Enseignant mis à jour avec succès",
            teacher: teacher
        });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la mise à jour de l'enseignant",
            message: err.message
        });
    }
};
const deleteTeacher = async (req, res) => {
    try {
        const { id, schoolId } = req.params;
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const Role = await getTeacherById(schoolId, "roleModel", roleModel);
        const teacher = await Teacher.findOne({ _id: id });
        if (!teacher) {
            return res.status(404).json({ error: "Enseignant non trouvé" });
        }
        const role_del = await Role.findOneAndDelete({ user_name: teacher.user_name });
        const teach_del = await Teacher.findOneAndDelete({ _id: id });
        return res.status(200).json({ message: "Enseignant supprimé avec succès" });
    } catch (err) {
        console.error("Erreur lors de la suppression de l'enseignant:", err.stack);
        return res.status(500).json({
            error: "Erreur lors de la suppression de l'enseignant",
            message: err.message
        });
    }
};
const getTeacherKpis = async (req, res) => {
    const { teacherId, schoolId } = req.params;
    try {
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const response = await Devoir.find({ prof_id: teacherId });
        const response_prof = await Teacher.findOne({ _id: teacherId });

        //toutes les classes de l'établissement
        const classes = await Classe.find();
        if (!classes || classes.length === 0) {
            return res.status(404).json({ erreur: "Aucune classe trouvée" });
        }
        // Pour chaque classe, filtrer les modules du professeur
        let nombre_eleves = 0;
        const result = classes
            .filter(classe => {
                return classe.modules.some(module => module.teacher === teacherId);
            })
            .map(classe => ({
                className: classe.name,
                nombre_eleves: classe.nombre_eleves
            }));

        const somme = classes.reduce((total, classe) => {
            return total + (classe.nombre_eleves || 0);
        }, 0);
        return res.status(200).json(
            {
                nombre_devoir: response.length,
                nombre_classe: response_prof.classes.length || 0,
                nombre_eleves: somme || 0
            }
        )
    } catch (error) {
        console.log(error)
        res.status(400).json(error)
    }
};
const startDiscussionTeacher = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { code_classe, keyword } = req.body;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);

        const auth_admin_list = await Admin.find()
        const short_list_admin = auth_admin_list.filter((e) =>
            e.firstName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.lastName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.email.toLowerCase().includes(keyword.toLowerCase())
        );

        const auth_parent_list = await Parent.find()
        const short_list_parent = auth_parent_list.filter((e) =>
            e.firstName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.lastName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.email.toLowerCase().includes(keyword.toLowerCase())
        );

        const auth_student_list = await Student.find({
            code_classe: code_classe
        })
        const short_list_students = auth_student_list.filter((e) =>
            e.firstName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.lastName.toLowerCase().includes(keyword.toLowerCase())
        );
        const auth_techers = await Teacher.find()
        const short_list_teachers = auth_techers.filter((e) =>
            e.firstName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.lastName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.email.toLowerCase().includes(keyword.toLowerCase())
        );
        var unified_list = []


        short_list_students.map((e) => {
            var elem = {
                image_reciever: e.user_image != "" ? e.user_image : 'https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg',
                receiverId: e._id,
                receiverModel: "students",
                reciever_name: `${e.firstName} ${e.lastName}`,
            }
            unified_list.push(elem)
        })

        short_list_teachers.map((e) => {
            var elem = {
                image_reciever: e.user_image != "" ? e.user_image : "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg",
                receiverId: e._id,
                receiverModel: "teachers",
                reciever_name: `${e.firstName} ${e.lastName}`,
            }
            unified_list.push(elem)
        }
        )

        short_list_parent.map((e) => {
            var elem = {
                image_reciever: e.user_image != "" ? e.user_image : "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg",
                receiverId: e._id,
                receiverModel: "parents",
                reciever_name: `${e.firstName} ${e.lastName}`,
            }
            unified_list.push(elem)

        })


        short_list_admin.map((e) => {
            var elem = {
                image_reciever: e.user_image != "" ? e.user_image : "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg",
                receiverId: e._id,
                receiverModel: "admins",
                reciever_name: `${e.firstName} ${e.lastName}`,
            }
            unified_list.push(elem)

        })

        res.status(200).json({
            unified_list,


        })
    } catch (error) {

        res.status(500).json({
            message: error.message
        })

    }
};

//KPI 
//du toot 
module.exports = {
    createTeacher,
    getAllTeachers,
    getTeacherById,
    getTeacherByEmail,
    updateTeacher,
    deleteTeacher,
    getTeacherKpis,
    updateTeacherAsAdmin,
    startDiscussionTeacher,
    getTeacherOfModule
}