//justifier l'absence de l'étudiant 
//afficher les bulltin l'emploi du temps liste d'absebce
//le prof abscent pour alerter les étudiant 
// le type de de compte
//*****************************************************/
//le système actuel fonctionne d'une manière différente les parents qui inscrivent leurs enfant et là ou le compte parent se crée et le compte étudiant après une validation et vérification de l'établissemnt
// const Parent = require('../Models/ParentModel');
const bcrypt = require("bcryptjs");
// const Student = require("../Models/StudentsModel");
const NotificationModel = require('../Models/NotificationModel');
const HistoriqueModel = require('../Models/HistoriqueModel');
const StudentModel = require("../Models/StudentsModel");
const ParentModel = require('../Models/ParentModel');
const TeacherModel = require('../Models/TeacherModel')
const AdminModel = require("../Models/AdminModel");
const RoleModel = require("../Models/RoleModel");
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");

//------------01----------------//
const Demande_inscription = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            parent_name,
            schoolId,
            // le niveau scolaire à selectionner d'un drop-down
            niveau_scolaire,
            adresse,
            age,
            phoneNumber,
            email,
            //l'établissement sera sellectionner à partir d'un drop-down (il depend de l'adresse)
            établissement,
            //on génère un code provisoir à partir des donnée disponibl
        } = req.body;
        // Vérification des champs obligatoires


        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        if (!firstName || !lastName || !age || !phoneNumber
            || !parent_name || !niveau_scolaire || !adresse || !établissement || !schoolId) {
            return res.status(400).json({
                message: "Tous les champs obligatoires doivent être remplis."
            });
        }
        // Vérifier si l'étudiant existe déjà par son code
        const existingStudent = await Student.findOne({
            firstName: firstName, lastName: lastName, phoneNumber: phoneNumber
        });
        if (existingStudent) {
            return res.status(400).json({ message: "Ce code étudiant est déjà utilisé." });
        }
        const get_parent = await Parent.findOne({ email })
        if (!get_parent) {
            const newStudent = await Student.create({
                firstName,
                lastName,
                parent_name,
                niveau_scolaire,
                adresse,
                établissement,
                schoolId,
                age,
                phoneNumber,
                //façon de générer un code d'inscription doit suivre des normes
                code: `${firstName}${lastName[0]}-${niveau_scolaire}`,
                status: "Pending",
            });
            const get_enfant = await Student.findOne({
                firstName,
                lastName,
                phoneNumber
            })
            console.log("get_enfant", get_enfant)
            const newParent = await Parent.create({
                firstName: parent_name,
                lastName: lastName,
                // password: password,
                email: email,
                enfants_ids: [{
                    enfant_id: get_enfant._id,
                    firstName: firstName,
                    lastName: lastName,
                }],
                // enfants : [get_enfant],
                adress: adresse,
                phoneNumber: phoneNumber,
                role: "parent",
                status: "Pending",
            })
            return res.status(201).json({
                message: "demande d'inscription créé avec succès",
                data: newStudent,
                data1: newParent,
            });

        } else {
            const newStudent = await Student.create({
                firstName,
                lastName,
                parent_name,
                niveau_scolaire,
                adresse,
                établissement,
                schoolId,
                age,
                phoneNumber,
                //façon de générer un code d'inscription doit suivre des normes
                code: `${firstName[0]}${lastName[0]}-${niveau_scolaire}`,
                status: "Pending",
            });
            const get_enfant = await Student.findOne({
                firstName,
                lastName,
                phoneNumber
            })

            get_parent.enfants_ids.push({
                enfant_id: get_enfant._id,
                firstName: firstName,
                lastName: lastName,
            })
            get_parent.save()

            return res.status(201).json({
                message: "demande d'inscription créé avec succès",
                data: newStudent,
                data1: get_parent,
            });
        }



    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la création de l'étudiant",
            error: error.message
        });
    }
};
//------------02----------------//
//mettre à jour un parent par un admin
const updateParent = async (req, res) => {
    try {
        const {
            email,
            phoneNumber,
            firstName,
            lastName,
            enfants_ids,
            schoolId,
            profession,
            is_tutor,
        } = req.body;
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);

        if (!email && !phoneNumber) {
            return res.status(400).json({ message: "Email ou numéro de téléphone requis pour identifier le parent." });
        }
        // const salt = await bcrypt.genSalt(10);
        // const hashedPassword = await bcrypt.hash(firstName, salt);

        const updatedFields = {
            is_tutor: is_tutor,
            firstName: firstName,
            lastName: lastName,
            email: email,
            profession:profession,
            //password: hashedPassword,
            phoneNumber: phoneNumber,
            enfants_ids: enfants_ids,

        };

        const parent = await Parent.findOne({ $or: [{ email }, { phoneNumber }] });

        if (!parent) {
            return res.status(404).json({ message: "Parent non trouvé." });
        }

        Object.assign(parent, updatedFields);
        await parent.save();

        return res.status(200).json({
            message: "Parent mis à jour avec succès",
            data: parent
        });
    } catch (error) {
        throw error;
    }
}

//------------03----------------//
// mise à jour d'un parent 
const updateParentByID = async (req, res) => {
    //aucune modification du mot de passe ne sera attribuer lors du modification du profile
    try {
        const id = req.params.id;
        const {
            email,
            phoneNumber,
            firstName,
            lastName,
            schoolId,

            // 
            adress,
            profession,
        } = req.body;
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);

        if (!id) {
            return res.status(400).json({ message: "id requis pour identifier le parent." });
        }
        // const salt = await bcrypt.genSalt(10);

        // const hashedPassword = await bcrypt.hash(password, salt);
        const updatedFields = {
            email: email,
            firstName: firstName,
            lastName: lastName,
            // password: hashedPassword,
            phoneNumber: phoneNumber,
            adress: adress,
            profession: profession,
        };
        const parent = await Parent.findOne({ _id: id });
        if (!parent) {
            return res.status(404).json({ message: "aucun profil parent non trouvé." });
        }
        Object.assign(parent, updatedFields);
        await parent.save();

        return res.status(200).json({
            message: "Parent mis à jour avec succès",
            data: parent
        });
    } catch (error) {
        throw error;
    }
}
//------------04----------------//
const deleteParent = async (req, res) => {
    try {
        const { email, phoneNumber, schoolId } = req.body;
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);

        if (!email && !phoneNumber) {
            return res.status(400).json({ message: "Email ou numéro de téléphone requis pour identifier le parent." });
        }

        const parent = await Parent.findOne({ $or: [{ email }, { phoneNumber }] });

        if (!parent) {
            return res.status(404).json({ message: "Parent non trouvé." });
        }

        await Parent.findByIdAndDelete(parent._id);

        return res.status(200).json({
            message: "Parent supprimé avec succès",
            data: parent
        });
    } catch (error) {
        throw error;
    }
}
//------------05----------------//
const deleteParentByID = async (req, res) => {
    try {
        const id = req.params.id;
        const { schoolId, admin_info,
            user_info } = req.body;
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Historique = await getTenantModel(schoolId, "HistoriqueModel", HistoriqueModel);
        const Role = await getTenantModel(schoolId, "RoleModel", RoleModel)

        const parent = await Parent.findOne({ _id: id });

        if (!parent) {
            return res.status(404).json({ message: "Parent non trouvé." });
        }

        await Role.findOneAndDelete({
            user_name: parent.user_name
        })


        await Parent.findOneAndDelete({ _id: parent._id });
        const create_historique = await Historique.create({
            schoolId,
            subject: `suppression d'un compte parent`,
            status: false,
            admin_info,
            user_info

        });
        if (!create_historique) {
            return res.status(500).json("une erreur s'est produite");
        }
        create_historique.save()
        return res.status(200).json({
            message: "Parent supprimé avec succès",
            data: parent
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
//------------06----------------//
const getAllParents = async (req, res) => {
    try {

        const schoolId = req.params.schoolId

        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);

        const parents = await Parent.find();

        if (!parents || parents.length === 0) {
            return res.status(404).json({ message: "Aucun parent trouvé." });
        }

        return res.status(200).json({
            message: "Liste des parents récupérée avec succès",
            data: parents
        });
    } catch (error) {
        throw error;
    }
}
//------------07----------------//
const getParentByEmail = async (req, res) => {
    try {

        const { email } = req.body;

        const schoolId = req.params.schoolId
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);

        if (!email) {
            return res.status(400).json({ message: "L'email est requis." });
        }

        const parent = await Parent.findOne({ email });

        if (!parent) {
            return res.status(404).json({ message: "Parent non trouvé." });
        }

        return res.status(200).json({
            message: "Parent récupéré avec succès",
            data: parent
        });
    } catch (error) {
        throw error;
    }
}
//------------08----------------//
const getParentByStudentID = async (req, res) => {
    try {
        const { id } = req.body;
        const { schoolId } = req.params;
        if (!id) {
            return res.status(400).json({ message: "L'identifiant de l'élève est requis." });
        }
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const eleve = await Student.findOne({ _id: id })
        if(eleve.parent_id == ""){
            res.status(404).json("aucun parent n'est associé à cet élève")
        }
        const parent = await Parent.find({ _id: eleve.parent_id });

        if (!parent) {
            return res.status(404).json({ message: "Parent non trouvé.", eleve: eleve });
        }

        return res.status(200).json({
            message: "Parent récupéré avec succès",
            data: parent,
            //   eleve:eleve,
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération du parent.",
            error: error.message,
          
        });
    }
};
//------------09----------------//
const AfficherParentProfile = async (req, res) => {
    try {
        const { id, schoolId } = req.params;
        if (!id) {
            return res.status(400).json({ message: "L'identifiant de l'élève est requis." });
        }
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const parent = await Parent.findOne({ _id: id });
        if (!parent) {
            return res.status(404).json({ message: "Parent non trouvé." });
        }
        return res.status(200).json({
            message: "Parent récupéré avec succès",
            data: parent,
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération du parent.",
            error: error.message,
        });
    }
};
//------------10----------------//
const afficherMesNotification = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);
        const notifications = await Notification.find({
            $or: [
                {
                    recipient: req.params.id,
                    "content.student_id": req.params.enfant_id
                },
                {
                    recipient: req.params.classe_id
                },
                //il n ya que les notifications messages qui ne spécifie pas l'enfant
                {
                    ID: "N007",
                    recipient: req.params.id,
                },
                {
                    ID: "N011",
                    recipient: req.params.id,
                }
            ]
        }).sort({ createdAt: -1 });
        if (!notifications || notifications.length === 0) {
            return res.status(404).json({ message: "Aucune notification trouvée." });
        }

        //formuler chaque phrase pour chaque notification
        var notification_messages = notifications.map((notif) => {

            if (notif) {
                if (notif.ID == "N001") {
                    return ({
                        ID: "N001",
                        details: `Votre enfant ${notif.content?.student_name} a été absent de ${notif.content?.heure.split('-')[0]} à ${notif.content?.heure.split('-')[1]}  au cours de ${notif.content?.module}`,
                        message: "Votre enfant a été signalé absent aujourd’hui. Cliquez pour plus d’informations."
                    })
                }
                else if (notif.ID == "N002") {
                    return ({
                        ID: "N002",
                        details: `Votre enfant ${notif.content?.student_name} est arrivé en retard à ${notif.content?.heure.split('-')[0]} au cours de ${notif.content?.module}`,
                        message: `Votre enfant ${notif.content?.student_name} est arrivé en retard à ${notif.content?.heure.split('-')[0]} au cours de ${notif.content?.module}`
                    })
                }
                else if (notif.ID == "N003") {
                    return ({
                        ID: "N003",
                        details: `L’absence du ${notif.content?.Date.split(" ")[0]} de votre enfant n’a pas encore été justifiée. Merci de la régulariser.`,
                        message: `L’absence du ${notif.content?.Date.split(" ")[0]} de votre enfant n’a pas encore été justifiée. Merci de la régulariser.`
                    })
                }
                else if (notif.ID == "N004") {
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
                else if (notif.ID == "N008") {
                    return ({
                        ID: "N008",
                        details: `Une remarque disciplinaire a été ajoutée concernant votre enfant. Cliquez pour consulter.`,
                        message: `Une remarque disciplinaire a été ajoutée concernant votre enfant. Cliquez pour consulter.`,


                    })
                }
                else if (notif.ID == "N011") {
                    return ({
                        ID: "N011",
                        details: `Vous avez reçu un nouveau message de ${notif.content.sender_name}. Cliquez pour le lire.`,
                        message: `Vous avez reçu un nouveau message de ${notif.content.sender_name}. Cliquez pour le lire.`,

                    })
                }
            }
        })

        return res.status(200).json(notification_messages);
    } catch (error) {
        return res.status(500).json({ message: "Erreur lors de la récupération des notifications.", erreur: error.message });
    }
}
//------------11----------------//
const startDiscussionParent = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { code_classe, keyword } = req.body;

        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);


        const auth_admin_list = await Admin.find()
        const short_list_admin = auth_admin_list.filter((e) =>
            e.firstName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.lastName.toLowerCase().includes(keyword.toLowerCase()) ||
            e.email.toLowerCase().includes(keyword.toLowerCase())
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
}

//Page accueil parent : 
module.exports = {
    Demande_inscription,
    getParentByStudentID,
    // les parents,
    updateParent,
    updateParentByID,
    deleteParent,
    getAllParents,
    getParentByEmail,
    afficherMesNotification,

    //Admin 

    deleteParentByID,
    startDiscussionParent,
    AfficherParentProfile

}