// const Student = require('../Models/StudentsModel');
// const Parent = require('../Models/ParentModel');
const NotificationModel = require("../Models/NotificationModel");
const EvaluationModel = require('../Models/EvaluationModel');
const HistoriqueModel = require('../Models/HistoriqueModel');
const TeacherModel = require("../Models/TeacherModel");
const bcrypt = require("bcryptjs");
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const StudentModel = require("../Models/StudentsModel");
const ParentModel = require('../Models/ParentModel');
const RoleModel = require("../Models/RoleModel")

const crypto = require('crypto');




const getAllStudents = async (req, res) => {
    try {
        const schoolId = req.params.schoolId;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const students = await Student.find();

        for (const student of students) {
            if (student.birth_date) {
                student.age = CalculateAge(student.birth_date);
                await student.save();
            }
        }

        if (!students || students.length === 0) {
            return res.status(404).json({ message: "Aucun étudiant trouvé" });
        }

        res.status(200).json({
            message: "Liste des étudiants récupérée avec succès",
            data: students
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur serveur lors de la récupération des étudiants",
            error: error.message
        });
    }
};

const getStudentsByClasseCode = async (req, res) => {
    const { code_classe } = req.body;

    try {
        const schoolId = req.params.schoolId;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const students = await Student.find({ code_classe });

        if (!students || students.length === 0) {
            return res.status(404).json({ message: "Aucun étudiant trouvé pour cette classe" });
        }

        res.status(200).json({
            message: "Liste des étudiants récupérée avec succès",
            data: students
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur serveur lors de la récupération des étudiants",
            error: error.message
        });
    }
};
const afficherMesNotificationStudent = async (req, res) => {
    const { schoolId } = req.params;
    const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);
    try {

        const notifications = await Notification.find({
            $or: [
                {
                    "content.student_id": req.params.code_eleve
                },
                {
                    recipient: req.params.classe_id
                },
                {
                    ID: "N007",
                    "content.receiverId": req.params.code_eleve,
                },
                {
                    ID: "N011",
                    "content.receiverId": req.params.code_eleve,
                }
            ]
        }).sort({ createdAt: -1 });
        if (!notifications || notifications.length === 0) {
            return res.status(404).json({ message: "Aucune notification trouvée." });
        }

        //formuler chaque phrase pour chaque notification
        var notification_messages = notifications.map((notif) => {

            // if (notif) {  }

            if (notif.ID == "N004") {
                return ({
                    ID: "N004",
                    details: `Une note a été publiée en ${notif.content?.module} pour l’évaluation du ${notif.content?.Date} . Cliquez pour consulter.`,
                    message: `Une note a été publiée en ${notif.content?.module} pour l’évaluation du ${notif.content?.Date} . Cliquez pour consulter.`
                })
            }


            else if (notif.ID == "N005") {
                return ({
                    ID: "N005",
                    details: `Un devoir en ${notif.content?.module} est prévue le ${notif.content?.Date} . Cliquez pour consulter.`,
                    message: `Un devoir en ${notif.content?.module} est prévue le ${notif.content?.Date} . Cliquez pour consulter.`,

                })
            }
            else if (notif.ID == "N007") {
                return ({
                    ID: "N007",
                    details: `Un message important a été publié par l’établissement. Cliquez pour le lire.`,
                    message: `Un message important a été publié par l’établissement. Cliquez pour le lire.`,

                })
            }
            else if (notif.ID == "N011") {
                return ({
                    ID: "N011",
                    details: `Vous avez reçu un nouveau message de ${notif.sender_name}. Cliquez pour le lire.`,
                    message: `Vous avez reçu un nouveau message de ${notif.sender_name}. Cliquez pour le lire.`,

                })
            }
            else {
                return notif
            }

        }
        )


        return res.status(200).json({
            notification_messages,
            //notifications
        });
    } catch (error) {
        return res.status(500).json({ message: "Erreur lors de la récupération des notifications.", erreur: error.message });
    }
}
const getStudentById = async (req, res) => {
    try {
        const { id, schoolId, code_classe } = req.params;

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const response = await Student.findOne(
            {
                _id: id,
                schoolId: schoolId,
                code_classe: code_classe,
            }, "code firstName lastName parent_id parent_name parent_last_name profession evaluation_id age niveau_scolaire adresse code_classe code_schedule user_name birth_date phoneNumber user_image status email nationalite type_tuteur parent_alt situation_parent lieu_naissance cas_particulier");
        if (!response) {
            return res.status(404).json({ error: "élève non trouvé" });
        }
        res.status(200).json({ response });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération de l'enseignant",
            message: err.message

        });
    }
};
const DeleteStudentById = async (req, res) => {
    try {
        const id = req.params.id;
        const { schoolId, admin_info, user_info } = req.body;

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const Historique = await getTenantModel(schoolId, "HistoriqueModel", HistoriqueModel);
        const Role = await getTenantModel(schoolId, 'RoleModel', RoleModel)
        const response = await Student.findOne({ _id: id })
        await Role.findOneAndDelete({
            user_name: response.user_name
        })
        await Student.findOneAndDelete(

            { _id: id }

        )

        if (!response) {
            return res.status(404).json({ error: "élève non trouvé" });
        }

        const create_historique = await Historique.create({
            schoolId,
            eleve_code: id,
            subject: `suppression d'un compte élève`,
            status: false,
            admin_info,
            user_info

        });
        if (!create_historique) {
            return res.status(500).json("une erreur s'est produite");
        }
        create_historique.save()
        res.status(200).json("l'élève est supprimé avec succcès");
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la suppression de l'élève modifié",
            message: err.message

        });
    }
};
// la fonctionnalité élève qui donne pas accès à tout changer
const updateStudent = async (req, res) => {
    try {
        const { id, schoolId, code_classe } = req.params;
        const { password } = req.body;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        if (!password) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires."
            });
        }

        const file = req.file;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const response = await Student.findOneAndUpdate(
            {
                _id: id,
                schoolId: schoolId,
                code_classe: code_classe,
                isDeleted: false
            },
            {
                // firstName: firstName,
                // lastName: lastName,
                //ça pose un problème de changer directement comme ça 
                password: hashedPassword,
                user_image: `uploads/users_images/students/${file.filename}`,
            }
        );

        if (!response) {
            return res.status(404).json({ error: "élève non trouvé" });
        }

        res.status(200).json({
            message: "élève mis à jour avec succès",
            Student: response
        });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la mise à jour de l'élève",
            message: err.message
        });
    }
};
const updateStudentByAdmin = async (req, res) => {
    try {
        const { id, schoolId, code_classe } = req.params;

        const { firstName,
            lastName,
            cas_particulier,
            parent_alt,
            code,
            parent_id,
            parent_name,
            evaluation_id,
            age,
            niveau_scolaire,
            adresse,
            code_schedule,
            phoneNumber,
            nationalite,
            type_tuteur,
            situation_parent,
            lieu_naissance,
            password,




        } = req.body;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const Students = await Student.findOneAndUpdate(
            {
                _id: id,
                schoolId: schoolId,
                code_classe: code_classe,
                isDeleted: false
            },
            {
                firstName: firstName,
                lastName: lastName,
                schoolId: schoolId,
                code: code,
                parent_id: parent_id,
                parent_name: parent_name,
                cas_particulier: cas_particulier,
                parent_alt: parent_alt,
                evaluation_id: evaluation_id,
                age: age,
                niveau_scolaire: niveau_scolaire,
                adresse: adresse,
                password: hashedPassword,
                code_classe: code_classe,
                code_schedule: code_schedule,
                phoneNumber: phoneNumber,
                nationalite: nationalite,
                type_tuteur: type_tuteur,
                situation_parent: situation_parent,
                lieu_naissance: lieu_naissance,

            }
        );

        if (!Students) {
            return res.status(404).json({ error: "élève non trouvé" });
        }

        res.status(200).json({
            message: "élève mis à jour avec succès",
            Student: Students
        });
    } catch (err) {
        res.status(500).json({ error: "Erreur lors de la mise à jour de l'enseignant" });
    }
};
const afficherMoyenneGeneral = async (req, res) => {
    try {
        const { schoolId, id } = req.params;
        const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);

        if (!Evaluation) {
            return res.status(500).json({ message: "Modèle Bulletin introuvable pour cette école." });
        }

        const response = await Evaluation.find({ code_eleve: id }, "moyenne_generale");

        if (!response || response.length === 0) {
            return res.status(404).json({ message: "Aucune moyenne trouvée pour cet élève", id });
        }

        res.status(200).json({ response });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la moyenne",
            error: error.message,

        });
    }
};
//une fonction Admin, Ajouter un élève (avec parent) :
function CalculateAge(birthDateString) {
    const today = new Date();
    const birthDate = new Date(birthDateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}
const AddNewStudentParent = async (req, res) => {
    const salt = await bcrypt.genSalt(5);
    try {
        const {
            firstName,
            lastName,
            parent_name,
            parent_last_name,
            profession,
            birth_date,
            adresse,
            phoneNumber,
            schoolId,
            code_classe,
            niveau_scolaire,
            apte_sport,
            email,
            établissement,
            nationalite,
            type_tuteur,
            parent_alt,
            situation_parent,
            lieu_naissance,
            cas_particulier,
        } = req.body;

        const age = CalculateAge(birth_date);

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Role = await getTenantModel(schoolId, "RoleModel", RoleModel);

        // Vérification des champs obligatoires
        if (!firstName || !lastName || !phoneNumber || !parent_name || !niveau_scolaire || !adresse || !schoolId) {
            return res.status(400).json({
                message: "Tous les champs obligatoires doivent être remplis."
            });
        }

        // Vérifier si l'étudiant existe déjà
        const existingStudent = await Student.findOne({
            firstName,
            lastName,
            parent_name,
            parent_last_name,
            birth_date,
            adresse,
            phoneNumber,
        });

        if (existingStudent) {
            return res.status(400).json({
                message: "Élève existe déjà",
            });
        }

        const studentCount = await Student.countDocuments({ schoolId });
        const serialNumber = studentCount + 1;
        const user_name = `${schoolId}_S${serialNumber}`;

        // Vérifier si le parent existe par email ou téléphone
        const get_parent = await Parent.find({
            $or: [
                { phoneNumber, email: new RegExp(`^${email}$`, 'i') },
               // parent_alt ? { phoneNumber: parent_alt.phoneNumber, email: new RegExp(`^${parent_alt.email}$`, 'i') } : null
            ].filter(Boolean)
        });

        const hashedPassword_student = await bcrypt.hash('default_student_password', salt); // Remplacer par un mot de passe sécurisé

        // Générer un user_name unique pour le parent principal
        let serialNumber_p = await Parent.countDocuments({ schoolId }) + 1;
        let user_name_p = `${schoolId}_P${serialNumber_p}`;
        while (await Parent.findOne({ user_name: user_name_p })) {
            serialNumber_p++;
            user_name_p = `${schoolId}_P${serialNumber_p}`;
        }

        if (!get_parent || get_parent.length === 0) {
            const newStudent = await Student.create({
                firstName,
                lastName,
                parent_name,
                parent_last_name,
                profession,
                birth_date,
                niveau_scolaire,
                code_classe,
                apte_sport,
                adresse,
                établissement,
                schoolId,
                age,
                phoneNumber,
                email,
                code: serialNumber,
                user_name,
                password: hashedPassword_student,
                status: "Pending",
                nationalite,
                type_tuteur,
                parent_alt,
                situation_parent,
                lieu_naissance,
                cas_particulier,
            });

            const hashedPassword_parent = await bcrypt.hash('default_parent_password', salt); // Remplacer par un mot de passe sécurisé
            let newParent = null;

            if (newStudent) {
                newParent = await Parent.create({
                    is_tutor: true,
                    type_parent: type_tuteur,
                    firstName: parent_name,
                    lastName: parent_last_name,
                    profession:profession,
                    email,
                    password: hashedPassword_parent,
                    enfants_ids: [{
                        enfant_id: newStudent._id,
                        firstName,
                        lastName,
                        code_classe,
                    }],
                    user_name: user_name_p,
                    adress: adresse,
                    phoneNumber,
                    role: "parent",
                    status: "Pending",
                });

                if (parent_alt) {
                    // Générer un user_name unique pour le parent alternatif
                    let serialNumber_alt = await Parent.countDocuments({ schoolId }) + 1;
                    let user_name_alt = `${schoolId}_P${serialNumber_alt}`;
                    while (await Parent.findOne({ user_name: user_name_alt })) {
                        serialNumber_alt++;
                        user_name_alt = `${schoolId}_P${serialNumber_alt}`;
                    }

                    await Parent.create({
                        is_tutor: false,
                        type_parent: parent_alt.type_tuteur,
                        firstName: parent_alt.firstName,
                        lastName: parent_alt.lastName,
                        email: parent_alt.email,
                        phoneNumber: parent_alt.phoneNumber,
                        profession: parent_alt.profession,
                        password: hashedPassword_parent,
                        enfants_ids: [{
                            enfant_id: newStudent._id,
                            firstName,
                            lastName,
                            code_classe,
                        }],
                        user_name: user_name_alt,
                        adress: adresse,
                        role: "parent",
                        status: "Pending",
                    });
                }
            }

            if (newParent && newStudent) {
                await Role.create({
                    schoolId,
                    role: 'student',
                    email: "",
                    user_name,
                });
                await Role.create({
                    schoolId,
                    role: 'parent',
                    email,
                    user_name: user_name_p,
                });
               
            }
 newStudent.parent_id = newParent._id;
                await newStudent.save();
            return res.status(201).json({
                message: "Information élève et ses parents ajoutées avec succès",
            });
        } else {
            const tuteur = get_parent.find(par => par.is_tutor);
            if (tuteur && (tuteur.firstName !== parent_name || tuteur.lastName !== parent_last_name || tuteur.adress !== adresse || tuteur.profession !== profession)) {
                return res.status(409).json({
                    message: `Nous avons détecté un parent avec le même email ou numéro de téléphone. Les autres informations diffèrent. Veuillez vérifier les informations des parents.`,
                    parent: tuteur,
                });
            }

            const newStudent = await Student.create({
                firstName,
                lastName,
                parent_name,
                parent_last_name,
                profession,
                birth_date,
                niveau_scolaire,
                code_classe,
                apte_sport,
                adresse,
                établissement,
                schoolId,
                age,
                phoneNumber,
                email,
                code: serialNumber,
                user_name,
                password: hashedPassword_student,
                status: "Pending",
                nationalite,
                type_tuteur,
                parent_alt,
                situation_parent,
                lieu_naissance,
                cas_particulier,
            });

            if (newStudent) {
                await Role.create({
                    schoolId,
                    role: 'student',
                    email: "",
                    user_name,
                });

                for (const parent of get_parent) {
                    parent.enfants_ids.push({
                        enfant_id: newStudent._id,
                        firstName,
                        lastName,
                        code_classe,
                    });
                    await parent.save();
                }
            }
           return res.status(201).json({
                message: "Élève ajouté à un parent existant",
                parent : get_parent
            });  
        }
        
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la création de l'étudiant",
            error: error.message,
        });
    }
};
const getStudentRankInClasse = async (req, res) => {
    try {
        const { id, schoolId, code_classe } = req.params;

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Bulletin = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);

        const student = await Student.findOne(
            { _id: id, schoolId, code_classe },
            "code firstName lastName parent_id parent_name evaluation_id age niveau_scolaire adresse code_classe code_schedule"
        );

        if (!student) {
            return res.status(404).json({ error: "élève non trouvé" });
        }

        const transcripts = await Bulletin.find({ schoolId, code_classe }).sort({ moyenne_generale: -1 });

        const studentIndex = transcripts.findIndex(t => t.code_eleve === id);
        const studentRank = studentIndex !== -1 ? studentIndex + 1 : null;

        res.status(200).json({
            //   student,
            //   transcripts,
            student_rank: studentRank,
        });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération du rang",
            message: err.message,
        });
    }
};

const startDiscussion = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { code_classe, keyword } = req.body;

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);

        const auth_student_list = await Student.find({
            code_classe: code_classe
        })
        const short_list_students = auth_student_list.filter((e) =>
            e.firstName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.lastName.toLowerCase().includes(keyword.toLowerCase())
        );
        const auth_techers = await Teacher.find({
            classes: code_classe
        })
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





        res.status(200).json({
            unified_list,


        })
    } catch (error) {

        res.status(500).json({
            message: error.message
        })

    }
};

const getstudentByIDForAdmin = async (req, res) => {
    try {
        const { id, schoolId } = req.params;

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const response = await Student.findOne({ _id: id });
        if (!response) {
            return res.status(404).json({ error: "élève non trouvé" });
        }
        res.status(200).json({ response });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la récupération de l'enseignant",
            message: err.message

        });
    }
}

module.exports = {
    getStudentsByClasseCode,
    afficherMesNotificationStudent,
    getStudentById,
    updateStudent,
    updateStudentByAdmin,
    afficherMoyenneGeneral,

    //focntion Admin 
    AddNewStudentParent,
    getAllStudents,
    DeleteStudentById,
    getStudentRankInClasse,

    startDiscussion,

    getstudentByIDForAdmin
}