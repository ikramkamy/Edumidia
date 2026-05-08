const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const TeacherModel = require("../Models/TeacherModel");
const StudentModel = require("../Models/StudentsModel");
const ParentModel = require('../Models/ParentModel');
const AdminModel = require('../Models/AdminModel');
const roleModel = require('../Models/RoleModel');

const LogsModel = require("../Models/Logs");
const { getTenantDb } = require("../config/db");

const { getTenantModel } = require("../Middlewares/getModelOfEachDB");



const Mailjet = require('node-mailjet');
const mailjet = Mailjet.apiConnect(
    process.env.MJ_APIKEY_PUBLIC,
    process.env.MJ_APIKEY_PRIVATE,

);

const SECRET_KEY = 'edimidia';
async function SendEmail(emailContent, email) {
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
        console.log("📬 Response:", JSON.stringify(result.body, null, 2));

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
const loginUser = async (req, res) => {
    const {
        email,
        password,
        user_name,


        appareil,
        wilaya,
        ip_address,


    } = req.body;
    const schoolId = user_name.split("_")[0];

    const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
    const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
    const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
    const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
    const Role = await getTenantModel(schoolId, "roleModel", roleModel);
    const Logs = await getTenantModel(schoolId, "LogsModel", LogsModel);

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000 * 24);
    const now = new Date();
    var email_val = "";
    if (email) {
        email_val = email
    } else {
        email_val = user_name
    }
    const role = await Role.findOne({
        $or: [
            { email: email },
            { user_name: user_name }
        ]
    });
    try {
        let User = null;

        switch (role.role) {
            case "admin":
                User = await Admin.findOne({ email });
                break;
            case "teacher":
                User = await Teacher.findOne({ email });
                break;
            case "parent":
                User = await Parent.findOne({ email });
                break;
            case "student":
                User = await Student.findOne({ user_name });
                break;
            case "super admin":
                User = await Admin.findOne({ email });
                break;
            default:
                return res.status(400).json({
                    message: "Rôle invalide.",
                    role: role
                });
        }
        const tenant = await getTenantDb(user_name.split('_')[0])


        if (!User) {
            return res.status(400).json({ message: "utilisateur introuvable", role: role });
        }
        const isMatch = await bcrypt.compare(password, User.password);
        if (isMatch == false) {
             const newSession = {
                email: email_val,
                Date: new Date(),
                Epic: "echec",
                Status: 0,
                role: role.role || "",
                ip_address: ip_address || "",
                token: "non disponible",
                appareil,
                wilaya,
            };
            await Logs.create(newSession);
            return res.status(400).json({
                message: "Email ou mot de passe incorrect *.",
                role: role,
                isMatch,
                User

            });
        }
        // Vérifier les sessions actives dans l'heure
        const activeSession = await Logs.findOne({
            email: email_val,
            Date: { $gte: oneHourAgo, $lte: now },
            token: { $ne: "non disponible" }
        });
        if (activeSession) {
            const newSession = {
                email: email_val,
                Date: new Date(),
                Epic: "login",
                Status: 0,
                role: role.role,
                ip_address: ip_address || "",
                token: "non disponible",
                appareil,
                wilaya,
            };
            await Logs.create(newSession);
            // return res.status(400).json({
            //     message: "Vous êtes déjà connecté sur une autre machine ou navigateur.",
            //     school: user_name.split('_')[0],
            //     tenant: tenant.name
            // });
        }
        const token = jwt.sign({ user: User }, process.env.JWT_SECRET,
            // {expiresIn: "24h",}
        );
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const newSession = {
            email: email_val,
            Date: new Date(),
            Epic: "login",
            Status: 1,
            role: role.role,
            ip_address: ip_address || "",
            token,
            appareil,
            wilaya,
        };
        await Logs.create(newSession);
        return res.status(200).json({
            message: "Connexion établie avec succès.",
            token,
            tenant: tenant.name,
            school: user_name.split('_')[0],
            decoded: decoded,
            // isMatch,
            // password, 
            // original:User.password
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur interne du serveur.",
            error: error.message,
            schoolId,

        });
    }
};
const logoutUser = async (req, res) => {
    const { email, schoolId, user_name,
        appareil,
        wilaya,
        ip_address, } = req.body;
    const Role = await getTenantModel(schoolId, "roleModel", roleModel);
    const Logs = await getTenantModel(schoolId, "LogsModel", LogsModel);
    const role = await Role.findOne({
        $or: [
            { email: email },
            { user_name: user_name }
        ]
    });

    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000 * 24);

    if (!email && !user_name) {
        return res.status(400).json({ message: "Email ou un username est requis pour la déconnexion." });
    }

    try {

        if (role.role !== "student") {
            await Logs.updateMany(
                {
                    email,
                    Date: {
                        $gte: oneHourAgo,
                        $lte: now
                    },
                    token: { $ne: "non disponible" }
                },
                {
                    $set: {
                        token: "non disponible",
                        Status: 0,
                        ip_address: "ip",
                        Epic: "logout"
                    }
                }
            );
            const newLog = new Logs({
                email,
                Date: now,
                Epic: "logout",
                Status: 1,
                ip_address: ip_address || "",
                role: role.role,
                token: "non disponible",
                appareil,
                wilaya,
            });

            await newLog.save();

            return res.status(200).json({ message: "Déconnexion établie avec succès." });

        } else {

            await Logs.updateMany(
                {
                    email: user_name,
                    Date: {
                        $gte: oneHourAgo,
                        $lte: now
                    },
                    token: { $ne: "non disponible" }
                },
                {
                    $set: {
                        token: "non disponible",
                        Status: 0,
                        ip_address: "ip",
                        Epic: "logout"
                    }
                }
            );
            const newLog = new Logs({
                email: user_name,
                Date: now,
                Epic: "logout",
                Status: 1,
                ip_address: ip_address || "",
                role: role.role,
                token: "non disponible",
                appareil,
                wilaya,

            });

            await newLog.save();

            return res.status(200).json({ message: "Déconnexion établie avec succès." });
        }



    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la déconnexion.",
            error: error.message,
            role: role
        });
    }
};
const Resetpassword = async (req, res) => {
    try {
        const current_time = Math.floor(Date.now() / 1000);
        const { password, token } = req.body;
        const decoded_token = jwt.decode(token, options = { "verify_signature": false })
        const is_expired = decoded_token.exp - current_time;


        if (decoded_token) {
            const schoolId = decoded_token.schoolId;
            const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
            const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
            const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
            const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
            const Role = await getTenantModel(schoolId, "roleModel", roleModel);


            const role = await Role.findOne({
                email: decoded_token.email
            })
            let User;
            let UserModel;


            switch (decoded_token.role) {
                case "admin":
                    User = await Admin.findOne({ email: decoded_token.email });
                    UserModel = Admin;
                    break;
                case "teacher":
                    User = await Teacher.findOne({ email: decoded_token.email });
                    UserModel = Teacher;
                    break;
                case "parent":
                    User = await Parent.findOne({ email: decoded_token.email });
                    UserModel = Parent;
                    break;
                case "student":
                    User = await Student.findOne({ user_name: decoded_token.email });
                    UserModel = Student;
                    break;
                case "super admin":
                    User = await Admin.findOne({ email: decoded_token.email });
                    UserModel = Admin;
                    break;
                default:
                    return res.status(400).json({
                        message: "Rôle invalide.",
                        //role: decoded_token
                    });

            }
            if (!User) {
                res.status(404).json({
                    message: 'aucun utilisateur trouvé',
                    decoded_token: decoded_token

                })
            }
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);


            await UserModel.updateOne(
                { _id: User._id },
                { $set: { password: hashedPassword } }
            );

            return res.status(200).json({
                message: "Mot de passe mis à jour avec succès.",
                // is_expired: is_expired,
                // User
            });


        } else {
            res.status(500).json(
                {
                    message: "votre token est expiré"
                }
            )
        }

    } catch (error) {
        res.status(500).json(
            {
                message: error.message,
                // is_expired:is_expired
                // decoded_token
            }
        )

    }
}
const DemanderNouveauPassWordAdmin = async (req, res) => {
    try {
        const { schoolId, email } = req.body;
        const token = jwt.sign(
            {
                email: email,
                schoolId: schoolId,
                role: "admin"
            },
            SECRET_KEY,
            { expiresIn: '24h', issuer: 'localhost' }
        );
        const resetUrl = `http://edumidia.dz/resetpassword/${token}`;
        const emailContent = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Réinitialisation de votre mot de passe – Edumidia</title>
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
              <h1 style="font-size:22px; color:#2c3e50; margin:0; font-weight:600;">Réinitialisation de votre mot de passe</h1>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="font-size:16px; color:#555; padding:10px 0;">
              <p style="margin:10px 0;">Bonjour,</p>
              <p style="margin:10px 0;">
                Vous avez demandé la réinitialisation du mot de passe de votre compte <strong>Admin</strong> sur Edumidia.
              </p>
              <p style="margin:10px 0;">
                Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe :
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:20px 0;">
              <a href="${resetUrl}" target="_blank"
                style="display:inline-block; padding:14px 30px; font-size:17px; font-weight:600; color:#fff; background:#8eabf9; border-radius:8px; text-decoration:none;">
                Réinitialiser mon mot de passe
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="border-top:1px solid #eaeaea; padding-top:20px; font-size:13px; color:#999;">
              <p style="margin:5px 0;">L’équipe <strong>Edumidia</strong></p>
              <p style="margin:5px 0;">Cet e-mail a été envoyé automatiquement — merci de ne pas y répondre.</p>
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
            email)

        return res.status(200).json({
            message: "demande de réeinitialisation du mot de passe envoyé avec succès, vérifier votre boite de reception",
            token,
            email,
            schoolId,
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de l'envoie de la demande de la réeinitialisation",
            error: error.message
        });
    }
}
const DemanderNouveauPassWordAll = async (req, res) => {
    try {
        const { schoolId, email } = req.body;
            const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
            const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
            const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
            const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
            const Role = await getTenantModel(schoolId, "roleModel", roleModel);


            const role = await Role.findOne({
                email: email
            })
            let User;
            let UserModel;
            switch (role.role) {
                case "admin":
                    User = await Admin.findOne({ email: role.email });
                    UserModel = Admin;
                    break;
                case "teacher":
                    User = await Teacher.findOne({ email: role.email });
                    UserModel = Teacher;
                    break;
                case "parent":
                    User = await Parent.findOne({ email: role.email });
                    UserModel = Parent;
                    break;
                case "student":
                    User = await Student.findOne({ user_name: role.email });
                    UserModel = Student;
                    break;
                case "super admin":
                    User = await Admin.findOne({ email: role.email });
                    UserModel = Admin;
                    break;
                default:
                    return res.status(400).json({
                        message: "Rôle invalide.",
                        //role: decoded_token
                    });

            }
        const token = jwt.sign(
            {
                email: email,
                schoolId: schoolId,
                role: role.role
            },
            SECRET_KEY,
            { expiresIn: '24h', issuer: 'localhost' }
        );
        const resetUrl = `http://edumidia.dz/resetpassword/${token}`;
        const emailContent = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Réinitialisation de votre mot de passe – Edumidia</title>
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
              <h1 style="font-size:22px; color:#2c3e50; margin:0; font-weight:600;">Réinitialisation de votre mot de passe</h1>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="font-size:16px; color:#555; padding:10px 0;">
              <p style="margin:10px 0;">Bonjour,</p>
              <p style="margin:10px 0;">
                Vous avez demandé la réinitialisation du mot de passe de votre compte <strong>utilisteur</strong> sur Edumidia.
              </p>
              <p style="margin:10px 0;">
                Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe :
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:20px 0;">
              <a href="${resetUrl}" target="_blank"
                style="display:inline-block; padding:14px 30px; font-size:17px; font-weight:600; color:#fff; background:#8eabf9; border-radius:8px; text-decoration:none;">
                Réinitialiser mon mot de passe
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="border-top:1px solid #eaeaea; padding-top:20px; font-size:13px; color:#999;">
              <p style="margin:5px 0;">L’équipe <strong>Edumidia</strong></p>
              <p style="margin:5px 0;">Cet e-mail a été envoyé automatiquement — merci de ne pas y répondre.</p>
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
            email)

        return res.status(200).json({
            message: "demande de réeinitialisation du mot de passe envoyé avec succès, vérifier votre boite de reception",
            token,
            email,
            schoolId,
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de l'envoie de la demande de la réeinitialisation",
            error: error.message
        });
    }
}



module.exports = {
    loginUser,
    logoutUser,
    Resetpassword,
    DemanderNouveauPassWordAdmin,
    DemanderNouveauPassWordAll
};