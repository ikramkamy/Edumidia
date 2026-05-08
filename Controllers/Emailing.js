
const Apiurl = "http://edumidia.dz";

const Mailjet = require('node-mailjet');
const mailjet = Mailjet.apiConnect(
    process.env.MJ_APIKEY_PUBLIC,
    process.env.MJ_APIKEY_PRIVATE,

);

const sendResetPasswordEmail = async (req,res) => {
const { userEmail, resetToken,unconfirmed_student,password} =req.body
const resetUrl = `${Apiurl}/reset-password/${resetToken}`;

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
                            Email: userEmail,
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
         res.status(200).json('un email a étè envoyé')
        console.log("📬 Response:", JSON.stringify(result.body, null, 2));

    } catch (err) {
        res.status(200).json({
            message:"une erreur s'est produite",
            err: err.message
        })
        if (err.response?.body) {
            console.error("Mailjet Error Details:", JSON.stringify(err.response.body, null, 2));
        } else {
            console.error("Full error object:", err);
        }
};}


module.exports = {sendResetPasswordEmail} ;
