// const Admin = require('../Models/AdminModel');
// const Student = require('../Models/StudentsModel');
// const Teacher = require("../Models/TeacherModel");
// const Parent = require("../Models/ParentModel");
// const Appel = require("../Models/AbsenceModel");
const IncidentModel = require('../Models/IncidentModel');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const TeacherModel = require("../Models/TeacherModel");
const EvaluationModel = require("../Models/EvaluationModel");
const StudentModel = require("../Models/StudentsModel");
const ParentModel = require("../Models/ParentModel");
const AdminModel = require("../Models/AdminModel");
const AppelModel = require("../Models/AbsenceModel");
const roleModel = require('../Models/RoleModel');
const AlertSchema = require("../Models/Alerts");
const PermissionModel = require("../Models/PermissionModel");
require('dotenv').config();
//ajouter un étudiant

const deleteStudent = async (req, res) => {
    try {
        const { inscription_num, schoolId } = req.params;

        if (!inscription_num) {
            return res.status(400).json({ message: "Le numéro d'inscription est requis." });
        }
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const student = await Student.findOneAndDelete({ code: inscription_num });

        if (!student) {
            return res.status(404).json({ message: "Étudiant non trouvé." });
        }

        const parent = await Parent.findOne({ "enfants_ids": inscription_num });

        if (parent) {
            parent.enfants_ids = parent.enfants_ids.filter(id => id !== inscription_num);
            await parent.save();
        }

        return res.status(200).json({
            message: "Étudiant supprimé avec succès",
            data: student
        });
    } catch (error) {
        throw error;
    }
};
const deleteStudentByID = async (req, res) => {
    try {
        const { id, schoolId } = req.params;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel)
        if (!id) {
            return res.status(400).json({ message: "Le numéro d'inscription est requis." });
        }

        const student = await Student.findOneAndDelete({ _id: id });

        if (!student) {
            return res.status(404).json({ message: "Étudiant non trouvé." });
        }

        const parent = await Parent.findOne({ "enfants_ids": id });

        if (parent) {
            parent.enfants_ids = parent.enfants_ids.filter(e => e !== id);
            await parent.save();
        }

        return res.status(200).json({
            message: "Étudiant supprimé avec succès",
            data: student
        });
    } catch (error) {
        throw error;
    }
};
//mettre à jour un étudiant
const updateStudent = async (req, res) => {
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

        } = req.body;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const students = await Student.findOne(
            {
                _id: id,
                code_classe: code_classe,
            }
        );


        students.firstName = firstName;
        students.lastName = lastName;
        students.schoolId = schoolId;
        students.code = code;
        students.parent_id = parent_id;
        students.parent_name = parent_name;
        students.cas_particulier = cas_particulier;
        students.parent_alt = parent_alt;
        students.evaluation_id = evaluation_id;
        students.age = age;
        students.niveau_scolaire = niveau_scolaire;
        students.adresse = adresse;
        students.code_classe = code_classe;
        students.code_schedule = code_schedule;
        students.phoneNumber = phoneNumber;
        students.nationalite = nationalite;
        students.type_tuteur = type_tuteur;
        students.situation_parent = situation_parent;
        students.lieu_naissance = lieu_naissance;


        await students.save();



        if (!students) {
            return res.status(404).json({ error: "élève non trouvé" });
        }

        res.status(200).json({
            message: "élève mis à jour avec succès",
            Student: students
        });
    } catch (err) {
        res.status(500).json({
            error: "Erreur lors de la mise à jour de l'élève",
            message: err.message,
            body: req.body
        });
    }
    // try {
    //     const { schoolId, code_classe, id } = req.params;
    //     const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
    //     const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel)
    //     const updatedStudent = req.body;

    //     if (!id) {
    //         return res.status(400).json({ message: "Le numéro d'inscription est requis." });
    //     }

    //     const student = await Student.findOne({
    //         _id: id,
    //         code_classe: code_classe
    //     });

    //     if (!student) {
    //         return res.status(404).json({ message: "Étudiant non trouvé." });
    //     }

    //     Object.assign(student, updatedStudent);
    //     await student.save();

    //     let parent = await Parent.findOne({ phone_number: req.body.parent_phone_number });

    //     if (!parent) {
    //         parent = await Parent.create({
    //             phone_number: req.body.parent_phone_number,
    //             enfants_ids: [inscription_num],
    //             code: `${req.body.parent_phone_number}-${Date.now()}`
    //         });
    //     } else {
    //         if (!parent.enfants_ids.includes(id)) {
    //             parent.enfants_ids.push(id);
    //             await parent.save();
    //         }
    //     }

    //     return res.status(200).json({
    //         message: "Étudiant mis à jour avec succès",
    //         data: student
    //     });
    // } catch (error) {
    //     throw error;
    // }
}
//afficher tout les étudiant
// const getAllStudents = async (req, res) => {
//     try {
//         const students = await Student.find();

//         if (!students || students.length === 0) {
//             return res.status(404).json({ message: "Aucun étudiant trouvé." });
//         }

//         return res.status(200).json({
//             message: "Liste des étudiants récupérée avec succès",
//             data: students
//         });
//     } catch (error) {
//         throw error;
//     }
// }




// afficher un seul étudiant 
// const getStudent = async (req, res) => {
//     try {
//         const { inscription_num } = req.params;

//         if (!inscription_num) {
//             return res.status(400).json({ message: "Le numéro d'inscription est requis." });
//         }

//         const student = await Student.findOne({ code: inscription_num });

//         if (!student) {
//             return res.status(404).json({ message: "Étudiant non trouvé." });
//         }

//         return res.status(200).json({
//             message: "Étudiant récupéré avec succès",
//             data: student
//         });
//     } catch (error) {
//         throw error;
//     }
// }



//ajouter un prof 
// const addTeacher = async (req, res) => {
//     try {
//         const {
//             firstName,
//             lastName,
//             password,
//             email,
//             classes,
//             phoneNumber
//         } = req.body;

//         if (!firstName || !lastName || !password || !email || !classes || !phoneNumber) {
//             return res.status(400).json({ message: "Tous les champs obligatoires doivent être remplis." });
//         }

//         const newTeacher = await Teacher.create({
//             firstName,
//             lastName,
//             password,
//             email,
//             classes,
//             phoneNumber
//         });

//         return res.status(201).json({
//             message: "Enseignant ajouté avec succès",
//             data: newTeacher
//         });
//     } catch (error) {
//         throw error;
//     }
// }
//get techer by id
//supprimer //mettre à jour //afficher
// const deleteTeacher = async (req, res) => {
//     try {
//         const { email } = req.body;

//         if (!email) {
//             return res.status(400).json({ message: "L'email est requis pour identifier l'enseignant." });
//         }

//         const teacher = await Teacher.findOne({ email });

//         if (!teacher) {
//             return res.status(404).json({ message: "Enseignant non trouvé." });
//         }

//         await Teacher.findByIdAndDelete(teacher._id);

//         return res.status(200).json({
//             message: "Enseignant supprimé avec succès",
//             data: teacher
//         });
//     } catch (error) {
//         throw error;
//     }
// }
const Mailjet = require('node-mailjet');
const mailjet = Mailjet.apiConnect(
    process.env.MJ_APIKEY_PUBLIC,
    process.env.MJ_APIKEY_PRIVATE,
);
const SECRET_KEY = 'edimidia';
async function SendEmail(emailContent,email) {
    try {
     
        // const { email,user_name,password,role } = req.body;
        const result = await mailjet.post("send", { version: 'v3.1' }).request({
            Messages: [
                {
                    From: {
                        Email: "contact@edumidia.dz",
                        Name: "Edumidia  🚀"
                    },
                    To: [
                        {
                            Email: email,
                            Name: ""
                        }
                    ],
                    Subject: "Réinitialisation de mot de passe",
                    TextPart: "",
                    HTMLPart: emailContent
                }
            ]
        });           
        console.log("✅ Email sent successfully!");
        // res.status(200).json('un email a étè envoyé')
       // console.log("📬 Response:", JSON.stringify(result.body, null, 2));

    } catch (err) {
        // res.status(200).json({
        //     message:"une erreur s'est produite",
        //     err: err.message
        // })
        if (err.response?.body) {
            console.error("Mailjet Error Details:", JSON.stringify(err.response.body, null, 2));
        } else {
            console.error("Full error object:", err);
        }
    }
}

//ajouter un admin 
const addAdmin = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            password,
            email,
            phoneOne,
            poste,
            role,
            schoolId,
        } = req.body;

        if (!firstName || !lastName || !password || !email || !phoneOne || !poste || !role) {
            return res.status(400).json({ message: "Tous les champs obligatoires doivent être remplis." });
        }
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel)
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);

        const salt = await bcrypt.genSalt(10);
        const username = `${schoolId}_A${Math.floor(Math.random() * 9000 + 1000)}${phoneOne[4]}${phoneOne[5]}`;

        const hashedPassword = await bcrypt.hash(password, salt);
        const newAdmin = await Admin.create({
            firstName,
            lastName,
            schoolId,
            password: hashedPassword,
            email,
            phoneOne,
            poste,
            role,
        });

        const add_admins = await Role.create({
            schoolId: schoolId,
            role: role,
            email: email,
            user_name: username
        })

        return res.status(201).json({
            message: "Admin ajouté avec succès",
            data: newAdmin,
            add_admins
        });
    } catch (error) {
        throw error;
    }
}
//supprimer //mettre à jour //afficher
const deleteAdmin = async (req, res) => {
    try {
        const { email, id, schoolId } = req.body;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel)

        if (!email) {
            return res.status(400).json({ message: "L'email est requis pour identifier l'admin." });
        }

        const admin = await Admin.findOne({ _id: id });

        if (!admin) {
            return res.status(404).json({ message: "Admin non trouvé." });
        }

        await Admin.findByIdAndDelete(admin._id);

        return res.status(200).json({
            message: "Admin supprimé avec succès",
            data: admin
        });
    } catch (error) {
        throw error;
    }
}
const updateAdmin = async (req, res) => {
    try {
        const {
            id,
            schoolId,
            email,
            firstName,
            lastName,
            password,
            phoneOne,
            poste,
        } = req.body;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel)
        if (!email) {
            return res.status(400).json({ message: "L'email est requis pour identifier l'admin." });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const updatedFields = {
            firstName,
            lastName,
            password: hashedPassword,
            phoneOne,
            poste
        };

        const admin = await Admin.findOne({ _id: id });

        if (!admin) {
            return res.status(404).json({ message: "Admin non trouvé." });
        }

        Object.assign(admin, updatedFields);
        await admin.save();

        return res.status(200).json({
            message: "Admin mis à jour avec succès",
            data: admin
        });
    } catch (error) {
        throw error;
    }
}
const getAllAdmins = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel)
        const admins = await Admin.find();


        if (!admins || admins.length === 0) {
            return res.status(404).json({ message: "Aucun admin trouvé." });
        }

        return res.status(200).json({
            message: "Liste des admins récupérée avec succès",
            data: admins
        });
    } catch (error) {
        res.status(500).json({ mesage: error.message })
    }
}
//envoyer des notification
//KPIs pour le dashboard 
//CROUD saisie de l'emploi du temps lié à la classe

//prise de notes 
//établissement 
//nom localisation coordonéés numériques directeur de l''école. 
//solution 

//Gestion des établissement scolaires 
// Controller: createInstitution.js
// Aficher la list des demande d'inscription par niveau

const getdemandesInscriptions = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { niveau_scolaire } = req.body;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const demandes = await Student.find({
            status: "Pending",
            niveau_scolaire: niveau_scolaire
        });

        if (!demandes || demandes.length === 0) {
            return res.status(404).json({
                message: "Aucune demande d'inscription en attente trouvée."
            });
        }

        return res.status(200).json({
            message: "Demandes d'inscription récupérées avec succès",
            data: demandes
        });

    } catch (error) {
        // Gestion des erreurs serveur
        return res.status(500).json({
            message: "Erreur lors de la récupération des demandes d'inscription",
            error: error.message
        });
    }
};
//cette fonction  sert principalement à générer des nom utilisateurs unique pour chaque élève
function slugify(str) {
    if (!str) return '';
    // Normalize accents, remove non-ascii, replace spaces and invalid chars
    return str
        .toLowerCase()
        .normalize('NFKD')                 // sépare accents
        .replace(/[\u0300-\u036f]/g, '')  // retire accents
        .replace(/[^a-z0-9\s._-]/g, '')   // supprime autres chars
        .trim()
        .replace(/\s+/g, '.')             // espace -> .
        .replace(/\.{2,}/g, '.');         // éviter .. 
}
function buildBases(schoolId, firstName, lastName, birthYear) {

    const fn = slugify(firstName || '');
    const ln = slugify(lastName || '');
    const by = birthYear ? String(birthYear) : '';
    const bases = [];

    if (fn && ln) bases.push(`${fn}.${ln}`);
    if (fn && ln) bases.push(`${fn}${ln}`);        // prenomnom
    if (fn && ln) bases.push(`${fn}.${ln.charAt(0)}`); // prenom.n
    if (fn && ln) bases.push(`${fn.charAt(0)}${ln}`);  // iprenomNom
    if (fn && by) bases.push(`${fn}.${by}`);       // prenom.annee (optionnel)
    // fallback: random short base
    bases.push(`${schoolId}-S${Math.floor(Math.random() * 9000 + 1000)}`);

    return [...new Set(bases)]; // unique
}
//le système d'affectation des élèves au classes et au groupes 
const validateInscription = async (req, res) => {
    const student_id = req.params.id;
    // Dans la partie front-end, les classes seront affichées dans un dropdown select component, ainsi que le programme.
    const {
        password, status, code_classe,
        code_schedule, schoolId } = req.body;
    try {


        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const bulletin = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel)

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const unconfirmed_student = await Student.findById(student_id);
        if (!unconfirmed_student) {
            return res.status(404).json({ message: "Étudiant non trouvé" });
        }
        const parent = await Parent.findOne({
            // phoneNumber: unconfirmed_student.phoneNumber
            _id: unconfirmed_student.parent_id,

        })
        if (!parent) {
            res.status(404).json({
                message: 'parent not found',
                email: unconfirmed_student.phoneNumber,
                unconfirmed_student: unconfirmed_student,
            })
        }
        // Mettre à jour les champs nécessaires
        unconfirmed_student.parent_id = parent._id;
        unconfirmed_student.status = status;
        unconfirmed_student.code_classe = code_classe;
        unconfirmed_student.code_schedule = code_schedule;
        unconfirmed_student.password = 'name';
        // unconfirmed_student.user_name = username;
        //unconfirmed_student.birth_date="05/06/2005";

        // Sauvegarder les modifications

        var student_email = unconfirmed_student.email;
        const token_eleve = jwt.sign(
            {
                email: unconfirmed_student.user_name,
                role: 'student',
                schoolId: schoolId
            },
            SECRET_KEY,
            { expiresIn: '24h', issuer: 'localhost' }
        );
        const token_parent = jwt.sign(
            {
                email: parent.email,
                role: 'parent',
                schoolId: schoolId
            },
            SECRET_KEY,
            { expiresIn: '24h', issuer: 'localhost' }
        );



        const resetUrl = `http://edumidia.dz/resetpassword/${token_eleve}`;
        const resetUrl_parent = `http://edumidia.dz/resetpassword/${token_parent}`;

        const emailContent = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Création de votre compte – Edumidia</title>
</head>
<body style="margin:0; padding:0; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color:#f4f6f8; color:#333; line-height:1.6;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f6f8; padding:30px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff; border-radius:12px; border:1px solid #e0e0e0; box-shadow:0 4px 10px rgba(0,0,0,0.05); padding:30px;">
          
          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:20px;">
              <img src="http://inst-002.edumidia.dz:3001/_next/image?url=%2Flogo.png&w=128&q=75" 
                   alt="Logo Edumidia" width="100" height="100" 
                   style="margin-bottom:10px; border-radius:12px;">
              <h1 style="font-size:22px; color:#2c3e50; margin:0; font-weight:600;">Bienvenue sur Edumidia</h1>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="font-size:16px; color:#555; padding:10px 0;">
              <p style="margin:10px 0;">Bonjour,</p>
              <p style="margin:10px 0;">
                Le compte <strong>élève</strong> pour votre enfant ${unconfirmed_student.firstName} ${unconfirmed_student.lastName} a été créé avec succès </strong>.<br><br>
                Voici vos identifiants de connexion :
              </p>
              <ul style="margin:10px 0 20px 20px; padding:0; color:#333;">
                <li><strong>Nom d’utilisateur :</strong> ${unconfirmed_student.user_name}</li>
                <li><strong>Mot de passe :</strong> ${password}</li>
              </ul>
              <p style="margin:10px 0;">
                Pour des raisons de sécurité, nous vous recommandons de modifier votre mot de passe dès votre première connexion.<br>
                Vous pouvez le faire facilement en cliquant sur le bouton ci-dessous :
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:20px 0;">
              <a href="${resetUrl}" target="_blank"
                style="display:inline-block; padding:14px 30px; font-size:17px; font-weight:600; color:#fff; background:#8eabf9; border-radius:8px; text-decoration:none;">
                Modifier mon mot de passe
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="border-top:1px solid #eaeaea; padding-top:20px; font-size:13px; color:#999;">
              <p style="margin:5px 0;">L’équipe <strong>Edumidia</strong></p>
              <p style="margin:5px 0;">Cet email a été envoyé automatiquement — merci de ne pas y répondre.</p>
              <p style="margin:5px 0;">© 2025 Edumidia.dz</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`

        const emailContent_parent = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Création de votre compte – Edumidia</title>
</head>
<body style="margin:0; padding:0; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color:#f4f6f8; color:#333; line-height:1.6;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f6f8; padding:30px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff; border-radius:12px; border:1px solid #e0e0e0; box-shadow:0 4px 10px rgba(0,0,0,0.05); padding:30px;">
          
          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:20px;">
              <img src="http://inst-002.edumidia.dz:3001/_next/image?url=%2Flogo.png&w=128&q=75" 
                   alt="Logo Edumidia" width="100" height="100" 
                   style="margin-bottom:10px; border-radius:12px;">
              <h1 style="font-size:22px; color:#2c3e50; margin:0; font-weight:600;">Bienvenue sur Edumidia</h1>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="font-size:16px; color:#555; padding:10px 0;">
              <p style="margin:10px 0;">Bonjour, ${parent.firstName} ${parent.lastName}</p>
              <p style="margin:10px 0;">
                Votre compte <strong>Parent</strong> a été créé avec succès</strong>.<br><br>
                Voici vos identifiants de connexion :
              </p>
              <ul style="margin:10px 0 20px 20px; padding:0; color:#333;">
                <li><strong>Nom d’utilisateur :</strong> ${parent.user_name}</li>
                <li><strong>Mot de passe :</strong> ${parent.password}</li>
              </ul>
              <p style="margin:10px 0;">
                Pour des raisons de sécurité, nous vous recommandons de modifier votre mot de passe dès votre première connexion.<br>
                Vous pouvez le faire facilement en cliquant sur le bouton ci-dessous :
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:20px 0;">
              <a href="${resetUrl_parent}" target="_blank"
                style="display:inline-block; padding:14px 30px; font-size:17px; font-weight:600; color:#fff; background:#8eabf9; border-radius:8px; text-decoration:none;">
                Modifier mon mot de passe
              </a>
            </td>
          </tr>

         
          

          <!-- Footer -->
          <tr>
            <td align="center" style="border-top:1px solid #eaeaea; padding-top:20px; font-size:13px; color:#999;">
              <p style="margin:5px 0;">L’équipe <strong>Edumidia</strong></p>
              <p style="margin:5px 0;">Cet email a été envoyé automatiquement — merci de ne pas y répondre.</p>
              <p style="margin:5px 0;">© 2025 Edumidia.dz</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`

        SendEmail(
            emailContent,
            unconfirmed_student.email)
        SendEmail(
            emailContent_parent,
            parent.email,
        )
        await unconfirmed_student.save();


        const findBulltin = await bulletin.findOne({
            code_eleve: unconfirmed_student._id
        })
        if (!findBulltin) {

            await bulletin.create({
                modules: [],
                observation: "non précisé.",
                niveau_scolaire: unconfirmed_student.niveau_scolaire,
                code_classe: code_classe,
                code_eleve: unconfirmed_student._id,
                moyenne_generale: 0,
                avis: "non précisé",
                schoolId: schoolId,
                apte_sport: unconfirmed_student.cas_particulier.apt_sport,
            })

        }

        // + La fonctionnalité d'envoyer un email de confirmation avec les accès peut être ajoutée ici
        return res.status(200).json({
            message: "Inscription validée et informations mises à jour avec succès",
            data: unconfirmed_student,
            sport: unconfirmed_student.cas_particulier.apte_sport
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la validation de l'inscription",
            error: error.message
        });
    }
};
const validateParentAccount = async (req, res) => {
    // Afficher le parent qu'on souhaite valider son inscription et son compte : nom, prénom, numéro de téléphone
    try {
        const parent_id = req.params.id;
        const { password, status, schoolId } = req.body;
        const salt = await bcrypt.genSalt(10);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const hashedPassword = await bcrypt.hash(password, salt);
        const unconfirmed_parent = await Parent.findOne({
            _id: parent_id,
            is_tutor: true,

        })

        if (!unconfirmed_parent) res.status(404).json("élèment non trouvé")
        unconfirmed_parent.status = status;
        unconfirmed_parent.password = hashedPassword;
        // send confirmation email with password 
        unconfirmed_parent.save()
        return res.status(200).json({
            message: "Compte validé et informations mises à jour avec succès",
            data: unconfirmed_parent
        });
    } catch (error) {

        return res.status(500).json({
            message: "Erreur lors de la validation de l'inscription",
            error: error.message
        });
    }

}
//pour toutes les classes pour tout les élèves de l'établissement
const PresenceRate = async (req, res) => {
    try {

        const { schoolId } = req.params;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
        const today = new Date();
        today.setHours(0, 0, 0, 0);


        const endOfToday = new Date(today);
        endOfToday.setHours(23, 59, 59, 999);
        const appel_list = await Appel.find({
            //schoolId: req.params.id,
            // createdAt: {
            //     $gte: today,
            //     $lte: endOfToday,
            // },

        });

        const nombre_total_eleve = await Student.find({ schoolId: req.params.id });


        var presences = 0;
        const absence_list = appel_list.map((elem) => {
            elem.eleve_list.map((abs) => {
                if (abs.etat == "présent") {
                    presences++

                }
            })
        })
        if (appel_list) {
            res.status(200).json({
                appel_list,
                nombre_total_séances: appel_list.length,
                presences,
                taux_presence: ((presences / (appel_list.length)) * 100).toFixed(2)
            })
        }
    } catch (error) {
        res.status(500).json(error.message)
    }
}
const PresenceRateStudent = async (req, res) => {
    try {
        const schoolId = req.params.id;

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const endOfToday = new Date(today);
        endOfToday.setHours(23, 59, 59, 999);
        //cette partie est pour préciser la classe de l'élève mentionné
        const get_student_info = await Student.findOne({ _id: req.params.code_eleve })
        if (!get_student_info) {
            res.status(404).json('Aucun élève truové pour cet ID')
        }

        const appel_list = await Appel.find({
            schoolId: req.params.id,
            code_classe: get_student_info.code_classe,

            createdAt: {
                $gte: today,
                $lte: endOfToday,
            },
        });

        var presences = 0;
        var les_absences = []
        const absence_list = appel_list.map((elem) => {
            elem.eleve_list.map((abs) => {
                if (
                    abs.etat == "présent"
                    && abs.code_eleve == req.params.code_eleve
                ) {
                    presences++
                } else if (abs.etat == "absence non justifié" && abs.code_eleve == req.params.code_eleve) {
                    les_absences.push(abs)
                }
            })
        })
        if (appel_list) {
            res.status(200).json({
                code: get_student_info.code_classe,
                appel_list: appel_list.length,
                absence_list: les_absences,

                nombre_total_séances: appel_list.length,
                presences,
                nombre_absence: les_absences.length,
                taux_presence: ((presences / appel_list.length) * 100).toFixed(2)
            })
        }
    } catch (error) {
        res.status(500).json(error.message)
    }
}
const PresenceRateClasse = async (req, res) => {
    try {
        const { schoolId, code_classe } = req.params;
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const endOfToday = new Date(today);
        endOfToday.setHours(23, 59, 59, 999);


        const appel_list = await Appel.find({
            schoolId: schoolId,
            code_classe: code_classe,

            //éliminer la condition de la date dans la phase des tests 

            // createdAt: {
            //     $gte: today,
            //     $lte: endOfToday,
            // },
        });

        var presences = 0;
        var les_absences = []
        const absence_list = appel_list.map((elem) => {
            elem.eleve_list.map((abs) => {
                if (
                    abs.etat == "présent"
                ) {
                    presences++
                } else if (abs.etat == "absence non justifié") {
                    les_absences.push(abs)
                }
            })
        })
        if (appel_list) {
            res.status(200).json({
                // code: get_student_info.code_classe,
                // appel_list: appel_list.length,
                // absence_list: les_absences,

                // nombre_total_séances: appel_list.length,
                // presences,
                // nombre_absence: les_absences.length,
                taux_presence: ((presences / appel_list.length) * 100).toFixed(2)
            })
        }
    } catch (error) {
        res.status(500).json(error.message)
    }
}

const ModifierUneAbsenceParCoursIdEleve = async (req, res) => {
    try {

        const { schoolId, cours_id, code_eleve } = req.params;
        const { etat } = req.body;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)

        const appel_list = await Appel.findOne({
            cours_id
        });
        const eleve_info = await Student.findById(code_eleve)

        if (!appel_list) {
            res.status(404).json("aucune absence trouvée")
        }

        const updateAbsence = appel_list.eleve_list.map((e) => {
            if (e.code_eleve == code_eleve) {
                e.etat == etat
            }
        })
        if (!updateAbsence) {
            return res.status(404).json({ message: "Élève non trouvé dans la liste d'appel." });
        }
        appel_list.save()

        const uneAbsence =
        {

            Date: appel_list.Date,
            heur: appel_list.heur,
            etat: etat,
            module: appel_list.module,
            teacher_name: appel_list.teacher_name,
            eleve: code_eleve,
            eleve_info: `${eleve_info.firstName} ${eleve_info.lastName}`,
            cours_id: appel_list.cours_id

        }


        if (uneAbsence) {
            res.status(200).json({
                uneAbsence,
                appel_list,

            })
        } else {
            res.status(404).json("aucune absence trouvé")
        }
    } catch (error) {
        res.status(500).json(error.message)
    }
}
const GetToatalAbscenceKPI = async (req, res) => {

    const { schoolId } = req.params;
    const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
    const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
    const absence_list = [];
    var non_justified_list = [];
    try {

        const appels_list = await Appel.find({ schoolId: schoolId });
        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour ce module et cette école." });
        }
        let absenceFound = null;

        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {
                return (e.etat !== "présent")

            }
            );
            const absence_non_justified = eleveList.filter((e) => {
                return (e.etat == "absence non justifié")

            })
            if (absence_non_justified) {

                for (let j = 0; j < absence_non_justified.length; j++) {

                    const eleve_info = await Student.findById(absence_non_justified[j].code_eleve)
                    absenceFound = {
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].teacher_name,
                        eleve: absence_non_justified[j].code_eleve,
                        eleve_info: `${eleve_info.firstName} ${eleve_info.lastName}`,
                        cours_id: appels_list[i].cours_id
                    };
                    non_justified_list.push(absenceFound)
                }
                // break;
            }


            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absenceFound = {
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,

                    };
                    absence_list.push(absenceFound)
                }
                // break;
            }
            // console.log('absence', absence_list)
        }
        res.status(200).json(
            {
                total_absences: absence_list.length,
                totla_non_justifie: non_justified_list.length,
                non_justified_list
            }
        );
    } catch (error) {
        res.status(500).json({
            erreur: "Erreur lors de la récupération des retards",
            message: error.message
        });
    }
}
const GetToatalRetardKPI = async (req, res) => {
    const { schoolId } = req.params;
    const retard_list = [];
    try {
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const appels_list = await Appel.find({ schoolId: schoolId });
        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour ce module et cette école." });
        }


        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const retard = eleveList.filter((e) => {
                return (e.etat == "retard" || e.etat == 'retard non justifié')

            }
            );
            if (retard) {
                for (let j = 0; j < retard.length; j++) {
                    const eleve_info = await Student.findById(retard[j].code_eleve)
                    retardFound = {
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: retard[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].teacher_name,
                        eleve: retard[j].code_eleve,
                        eleve_info: `${eleve_info.firstName} ${eleve_info.lastName}`,
                        cours_id: retard[j].cours_id

                    };
                    retard_list.push(retardFound)
                }
                // break;
            }

        }

        res.status(200).json(
            {
                total_retard: retard_list.length,
                retard_list,
                appels_list
            }
        );
    } catch (error) {
        res.status(500).json({
            erreur: "Erreur lors de la récupération des retards",
            message: error.message
        });
    }
}
const getAllIncidents = async (req, res) => {
    const schoolId = req.params.id;
    try {
        const Incident = await getTenantModel(schoolId, "IncidentModel", IncidentModel)
        const incidents = await Incident.find({ schoolId: schoolId });
        res.status(200).json(incidents.length);
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des incidents." });
    }
};
//Graph dashboard Admin 
const TauxPresenceParClasse = async (req, res) => {
    try {
        const schoolId = req.params.id;
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
        const appel_list = await Appel.find({
            schoolId: req.params.id,
        });
        const presenceByClass = {};
        appel_list.forEach((appel) => {
            const classe = appel.code_classe;
            if (!presenceByClass[classe]) {
                presenceByClass[classe] = { presence_count: 0, eleve_par_classe: 0 };
            }
            presenceByClass[classe].eleve_par_classe += appel.eleve_list.length;
            appel.eleve_list.forEach((eleve) => {
                if (eleve.etat === "présent") {
                    presenceByClass[classe].presence_count++;
                }
            });
        });

        const presences = Object.entries(presenceByClass).map(([classe, data]) => ({
            classe,
            presence_count: data.presence_count,
            nombre_total_séances: data.eleve_par_classe,
            taux_présence: (data.presence_count / data.eleve_par_classe) * 100,
        }));

        //const nombre_total_eleve = presences.reduce((total, item) => total + item.eleve_par_classe, 0);

        res.status(200).json({
            presences,
            //nombre_total_eleve,
        });
    } catch (error) {
        res.status(500).json({ erreur: "Une erreur s'est produite : " + error.message });
    }
};
const doughnutGraph = async (req, res) => {
    const schoolId = req.params.id;
    const absence_list = [];
    var non_justified_list = [];
    var retard_list = []
    const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
    try {
        const appels_list = await Appel.find(
            // {createdAt: new Date() }
        );
        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé" });
        }
        let absenceFound = null;
        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {
                return (e.etat !== "présent")
            }
            );

            retard_list = eleveList.filter((e) => {
                return (e.etat !== "retard")
            }
            );
            const absence_non_justified = eleveList.filter((e) => {
                return (e.etat == "absence non justifié")
            })
            if (absence_non_justified) {
                for (let j = 0; j < absence_non_justified.length; j++) {
                    absenceFound = {
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,
                    };
                    non_justified_list.push(absenceFound)
                }
                // break;
            }


            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absenceFound = {
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,
                    };
                    absence_list.push(absenceFound)
                }
                // break;
            }
        }
        res.status(200).json(
            {
                total_absences: absence_list.length,
                totla_non_justifie: non_justified_list.length,
                retard: retard_list.length,
                //today: new Date()
            }
        );
    } catch (error) {
        res.status(500).json({
            erreur: "Erreur lors de la récupération des retards",
            message: error.message
        });
    }
}

///////////////////////////////////////////////
const getActifAccounts = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);

        const actif_admins = await Admin.find({ status: "Actif" })
        const actif_students = await Student.find({ status: "Actif" })
        const actif_parents = await Parent.find({ status: "Actif", is_tutor: true })
        const actif_teachers = await Teacher.find({ status: "Actif" })

        var sum = actif_admins.length + actif_students.length + actif_parents.length + actif_teachers.length
        res.status(200).json({ comptes_actifs: sum })
    } catch (error) {
        res.status(500).json(error.message)
    }
}
const getPermissionParent = async (req, res) => {
    try {
        const { schoolId } = req.params;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        const Permission = await getTenantModel(schoolId, "PermissionModel", PermissionModel);
        const permissions = await Permission.find({
            role: "parent"
        })
        res.status(200).json({
            permissions
        })

    } catch (error) {
        res.status(500).json({ err: error.message })
    }
}
const getPermissionStudents = async (req, res) => {
    try {

        const { schoolId } = req.params;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        const Permission = await getTenantModel(schoolId, "PermissionModel", PermissionModel);
        const permissions = await Permission.find({
            role: "student"
        })

        res.status(200).json({
            permissions
        })

    } catch (error) {
        res.status(500).json({ err: error.message })
    }
}
const updatePermission = async (req, res) => {
    try {
        const { id } = req.params;
        const { schoolId, status } = req.body;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        const Permission = await getTenantModel(schoolId, "PermissionModel", PermissionModel);

        const updatedPermission = await Permission.findByIdAndUpdate(
            id,
            {

                ...(status !== undefined && { status }),

            },
            { new: true }
        );

        if (!updatedPermission) {
            return res.status(404).json({ message: "Permission non trouvée" });
        }

        res.status(200).json({
            message: "Permission mise à jour avec succès",
            permission: updatedPermission
        });

    } catch (error) {
        res.status(500).json({ err: error.message });
    }
};




//ajout des permissions

const AjouterPermissions = async (req, res) => {
    try {
        const { schoolId, permissions } = req.body;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        if (!permissions || permissions.length === 0) {
            return res.status(400).json({ message: "Aucune permission fournie" });
        }

        const Permission = await getTenantModel(schoolId, "PermissionModel", PermissionModel);


        const permissionsArray = Array.isArray(permissions) ? permissions : [permissions];

        const response = await Permission.insertMany(permissionsArray);

        return res.status(201).json({
            message: "Permissions ajoutées avec succès",
            data: response
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur interne",
            error: error.message
        });
    }
};

const getPermissionProf = async (req, res) => {

    try {

        const { schoolId } = req.params;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        const Permission = await getTenantModel(schoolId, "PermissionModel", PermissionModel);
        const permissions = await Permission.find({
            role: "teacher"
        })

        res.status(200).json({
            permissions
        })

    } catch (error) {
        res.status(500).json({ err: error.message })
    }
}
const EditPermissionProf = async (req, res) => {
    try {

        const query = req.body.filter || {};
        const teachers_permission = await Trache.find(query);

        if (teachers_permission.length === 0) {
            return res.status(404).json({ message: 'liste des admins vide' });
        }

        const updatedteacher = await Promise.all(
            teachers_permission.map(async (teacher) => {
                teacher.permission = req.body.permissions;
                return await teacher.save();
            })
        );

        res.status(200).json({
            message: 'Permissions mis à jours avec succès',
            admins_permission: updatedteacher,
        });
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
};
const getPermissionAdmin = async (req, res) => {

    try {

        const { schoolId } = req.params;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        const Permission = await getTenantModel(schoolId, "PermissionModel", PermissionModel);
        const permissions = await Permission.find({
            role: "admin"
        })

        res.status(200).json({
            permissions
        })

    } catch (error) {
        res.status(500).json({ err: error.message })
    }
}
const EditPermissionAdmin = async (req, res) => {
    try {

        const query = req.body.filter || {};
        const admins_permission = await Admin.find(query);

        if (admins_permission.length === 0) {
            return res.status(404).json({ message: 'liste des admins vide' });
        }

        const updatedAdmins = await Promise.all(
            admins_permission.map(async (admin) => {
                admin.permission = req.body.permissions;
                return await admin.save();
            })
        );

        res.status(200).json({
            message: 'Permissions mis à jours avec succès',
            admins_permission: updatedAdmins,
        });
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
};

const deletePermissionsByRole = async (req, res) => {
    try {
        const { schoolId, role } = req.body;

        if (!schoolId) {
            return res.status(400).json({ message: "schoolId est requis" });
        }

        if (!role) {
            return res.status(400).json({ message: "role est requis" });
        }

        const Permission = await getTenantModel(
            schoolId,
            "PermissionModel",
            PermissionModel
        );

        const result = await Permission.deleteMany({ role });

        res.status(200).json({
            message: `Permissions du rôle '${role}' supprimées avec succès`,
            deletedCount: result.deletedCount
        });

    } catch (error) {
        res.status(500).json({ err: error.message });
    }
};

const getKPITotalUSers = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel)
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel)
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel)

        const admins = await Admin.find();
        const parents = await Parent.find();
        const eleves = await Student.find();
        const profs = await Teacher.find();


        if (!admins || admins.length === 0) {
            return res.status(404).json({ message: "Aucun admin trouvé." });
        }

        return res.status(200).json({
            message: "Liste des admins récupérée avec succès",
            admins: admins.length,
            parents: parents.length,
            eleves: eleves.length,
            profs: profs.length
        });
    } catch (error) {
        res.status(500).json({ mesage: error.message })
    }
}

const getKPIDashboard = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel)
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel)
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel)
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel)

        const admins = await Admin.find();
        const parents = await Parent.find();
        const eleves = await Student.find();
        const profs = await Teacher.find();

        const total = admins.length + parents.length + eleves.length + profs.length;
        const total_actif = admins.filter(admin => admin.status === "Actif").length +
            parents.filter(parent => parent.status === "Actif").length +
            eleves.filter(eleve => eleve.status === "Actif").length +
            profs.filter(prof => prof.status === "Actif").length;   



        if (!admins || admins.length === 0) {
            return res.status(404).json({ message: "Aucun admin trouvé." });
        }

        return res.status(200).json({
            message: "Liste des admins récupérée avec succès",
            total,
            admins: admins.length,
            parents: parents.length,
            eleves: eleves.length,
            profs: profs.length,
            total_actif
        });
    } catch (error) {
        res.status(500).json({ mesage: error.message })
    }
}
const createAlerts = async (req, res) => {
    try {
        const { schoolId, eleve_code, subject, type_alerte, status, title } = req.body;
        const Alert = await getTenantModel(schoolId, "AdminModel", AlertSchema)
        if (!schoolId || !eleve_code || !subject) {
            return res.status(400).json({ message: "Tous les champs sont obligatoires." });
        }
        const alert = new Alert({ schoolId, eleve_code, subject, status, type_alerte, title });
        await alert.save();
        res.status(200).json({ message: "Alerte créée avec succès.", alert });
    } catch (err) {
        res.status(500).json({ message: "Une erreur s’est produite lors de la création de l’alerte.", erreur: err.message });
    }
}
const getallalerts = async (req, res) => {
    try {

        const { schoolId } = req.body;
        const Alert = await getTenantModel(schoolId, "AdminModel", AlertSchema)
        const alert = await Alert.find();

        res.status(200).json({ alert });
    } catch (err) {
        res.status(500).json({ message: "Une erreur s’est produite lors de la récupérartion des alertes.", erreur: err.message });
    }
}


module.exports = {
    //les étudiants
    // addStudent,
    deleteStudent,
    updateStudent,
    // getAllStudents,
    // getStudent,

    // //les profs
    // addTeacher,
    // deleteTeacher,
    // les admin 
    addAdmin,
    deleteAdmin,
    updateAdmin,
    getAllAdmins,
    //inscription
    getdemandesInscriptions,
    validateInscription,
    validateParentAccount,
    PresenceRate,
    GetToatalAbscenceKPI,
    GetToatalRetardKPI,
    getAllIncidents,
    TauxPresenceParClasse,
    doughnutGraph,
    PresenceRateStudent,
    PresenceRateClasse,

    getActifAccounts,

    //fonction Admin pour les parents
    getPermissionParent,

    //fonction Admin pour un élève 
    getPermissionStudents,
    updatePermission,
    deleteStudentByID,

    //fonction admin pour les profs
    getPermissionProf,
    EditPermissionProf,

    //fonction admin pour gérer  les admin 
    getPermissionAdmin,
    EditPermissionAdmin,

    getKPITotalUSers,

    SendEmail,
    createAlerts,
    getallalerts,

    ModifierUneAbsenceParCoursIdEleve,
    // TauxPresenceParNiveau

    AjouterPermissions,
    deletePermissionsByRole,

    //Dashboard KPI
    getKPIDashboard
}
