const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise'); // For MySQL database connection
const User = require('../models/UserModel')();
const MediaPlanRequestModel = require('../models/MediaPlanRequestModel');
const MediaPlanRequest = MediaPlanRequestModel();
const Notification = require('../models/NotificationModel')();
const { sendNotificationClient, sendNotificationClientUpdate, sendNotificationAdmin ,sendNotificationChaine} = require("../config/socket");


require('dotenv').config();
const SECRET_KEY = 'your_secret_key';


const Mailjet = require('node-mailjet');
const mailjet = Mailjet.apiConnect(
  process.env.MJ_APIKEY_PUBLIC,
  process.env.MJ_APIKEY_PRIVATE,

);

const UrlAdtrics = "http://adtrics-rt.immar.dz/"





async function sendPasswordResetEmail(req, res) {
  try {
    const { email } = req.params;
    const token = jwt.sign(
      { email },
      SECRET_KEY,
      { expiresIn: '1h', issuer: 'localhost' }
    );
    const resetUrl = `https://adtrics-rt.immar.dz/resetpassword/${token}`;
    const emailContent = `
    <!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Réinitialisation de mot de passe</title>
</head>
<body style="margin:0; padding:0; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color:#f9f9f9; color:#333; line-height:1.6;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f9f9f9; padding:20px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff; border-radius:12px; border:1px solid #eaeaea; box-shadow:0 4px 6px rgba(0,0,0,0.1); padding:30px;">
          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:30px;">
              <h1 style="font-size:24px; color:#007BFF; margin:0; font-weight:600;">Réinitialisation de mot de passe</h1>
              <p style="font-size:16px; color:#555; margin-top:10px; margin-bottom:0;">Bonjour,</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="font-size:16px; color:#555; padding-bottom:20px;">
              <p style="margin:10px 0;">Vous avez demandé la réinitialisation de votre mot de passe. Veuillez cliquer sur le bouton ci-dessous pour procéder :</p>
            </td>
          </tr>

          <!-- Button (table for centering) -->
          <tr>
            <td align="center" style="padding:20px 0;">
              <a href="${resetUrl}" target="_blank"
                style="display:inline-block; padding:14px 24px; font-size:18px; font-weight:600; color:#FFFFFF; background:#007BFF; border-radius:8px; text-decoration:none;">
                Réinitialiser mon mot de passe
              </a>
            </td>
          </tr>

          

          <!-- Footer -->
          <tr>
            <td align="center" style="border-top:1px solid #eaeaea; padding-top:20px; font-size:14px; color:#aaa;">
              <p style="margin:10px 0;">Cordialement,<br><strong>ADTRICS-RT</strong></p>
              <p style="margin:10px 0;">Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

</body>
</html>
        `;
    const result = await mailjet.post("send", { version: 'v3.1' }).request({
      Messages: [
        {
          From: {
            Email: "izerkout@immar-intl.com",
            Name: "ADTRICS-RT 🚀"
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
    res.status(200).json('un email a étè envoyé')
    console.log("📬 Response:", JSON.stringify(result.body, null, 2));

  } catch (err) {
    console.error("❌ Error sending email:");
    console.error("Status Code:", err.statusCode);
    console.error("Message:", err.message);
    res.status(200).json("une erreur s'est produite")
    if (err.response?.body) {
      console.error("Mailjet Error Details:", JSON.stringify(err.response.body, null, 2));
    } else {
      console.error("Full error object:", err);
    }
  }
}
// // 👇 CALL THE FUNCTION — this is essential!
// sendPasswordResetEmail(req,res);
// POST /forgot endpoint
const sendMail = async (req, res) => {
  const email = req.params.email;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  try {
    const response = await User.findAll({
      where: {
        email: email
      }
    })
    const userExists = response.length > 0;

    // Generate a reset token (valid for 1 hour)
    const token = jwt.sign(
      { email },
      SECRET_KEY,
      { expiresIn: '1h', issuer: 'localhost' }
    );

    // Prepare the reset URL
    const resetUrl = `http://api-adtrics-rt.immar/#/reset/${token}`;

    // Email content in HTML format
    const emailContent = `
       <!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réinitialisation de mot de passe</title>
    <style>
        /* General Reset */
        body {
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f9f9f9;
            color: #333;
            line-height: 1.6;
        }

        /* Container Styling */
        .email-container {
            max-width: 600px;
            margin: 20px auto;
            padding: 30px;
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            border: 1px solid #eaeaea;
        }

        /* Header Section */
        .header {
            text-align: center;
            margin-bottom: 30px;
        }

        .header h1 {
            font-size: 24px;
            color: #007BFF;
            margin: 0;
            font-weight: 600;
        }

        .header p {
            font-size: 16px;
            color: #555;
            margin-top: 10px;
        }

        /* Content Section */
        .content {
            font-size: 16px;
            color: #555;
            margin-bottom: 20px;
        }

        .content p {
            margin: 10px 0;
        }

        /* Button Styling */
        .button {
            display: inline-block;
            text-align: center;
            margin: 20px auto;
            padding: 14px 24px;
            font-size: 18px;
            font-weight: 600;
            color: white;
            background: linear-gradient(90deg, #007BFF, #0056b3);
            border-radius: 8px;
            text-decoration: none;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
        }

        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
        }

        /* Footer Section */
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eaeaea;
            text-align: center;
            font-size: 14px;
            color: #aaa;
        }

        .footer a {
            color: #007BFF;
            text-decoration: none;
        }

        .footer a:hover {
            text-decoration: underline;
        }

        /* Responsive Design */
        @media (max-width: 600px) {
            .email-container {
                padding: 20px;
            }

            .header h1 {
                font-size: 20px;
            }

            .button {
                font-size: 16px;
                padding: 12px 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <h1>Réinitialisation de mot de passe</h1>
            <p>Bonjour,</p>
        </div>
        <!-- Content -->
        <div class="content">
            <p>Vous avez demandé la réinitialisation de votre mot de passe. Veuillez cliquer sur le bouton ci-dessous pour procéder :</p>
            <a href="${resetUrl}" target="_blank" class="button" style="color: #FFFFFF;">Réinitialiser mon mot de passe</a>
            <p>Si le bouton ne fonctionne pas, vous pouvez copier et coller le lien suivant dans votre navigateur :</p>
            <p><a href="${resetUrl}" target="_blank" style="color: #007BFF; word-wrap: break-word;">${resetUrl}</a></p>
            <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
        </div>
        <!-- Footer -->
        <div class="footer">
            <p>Cordialement,<br><strong>ADTRICS-RT</strong></p>
            <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
        </div>
    </div>
</body>
</html>
        `;

    // Send the email
    // await transporter.sendMail({
    //     from: '"ADTRICS-RT" <pige@immar-media.com>',
    //     to: email,
    //     subject: 'Réinitialiser le mot de passe',
    //     html: emailContent
    // });



    const status = userExists ? 1 : 0;

    return res.json({ sent: process.env.MJ_APIKEY_PUBLIC, }
      //     {
      //     success: true,
      //     message: `Un email vient d'être envoyé à l'adresse ${email}`
      // }
    );

  } catch (error) {
    console.error('Email send error:', error.message); // 👈 Log full error server-side
    res.status(500).json({
      error: {
        message: error.message, // ✅ Safe: string only
        // stack: err.stack  // ⚠️ Optional: may be too verbose or sensitive
      }
    });
  }
}
const DemandeRattrapageChaine = async (req, res) => {
  const {
    user_id,
    campagne_id,
    chaine_id,
    chaine,

    message_id,
    heure_planning,
    date_planning,
    campagne,
    entreprise,
    heure_rattrapage,
    date_rattrapage,
    email_contact_chaine


  } = req.body;
  if (!email_contact_chaine) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }


    const notification = await Notification.create({
            type: 11,
            sender:"",
            user_id,
            campagne_id,
            message_id,
            chaine_id:chaine_id,
            chaine :chaine,
            Date: date_planning,
            Hour_planned:heure_planning,
            content: `${entreprise} demande un rattrapage pour la diffusion du spot ${message_id} le ${date_rattrapage} à ${heure_rattrapage}.`,
            status: 0,
            created_at: new Date(),
            updated_at: new Date()
        });
sendNotificationChaine(chaine_id, notification);
  try {



    // Generate a reset token (valid for 1 hour)
    const token = jwt.sign(
      { email_contact_chaine },
      SECRET_KEY,
      { expiresIn: '1h', issuer: 'localhost' }
    );

    // Prepare the reset URL
    const resetUrl = `http://api-adtrics-rt.immar/#/${token}`;

    // Email content in HTML format
    const emailContent = `
      <!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demande de rattrapage</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9f9f9; color: #333; line-height: 1.6;">
    <div style="max-width: 600px; margin: 20px auto; padding: 30px; background: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border: 1px solid #eaeaea;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="font-size: 24px; color: #007BFF; margin: 0; font-weight: 600;">Demande de rattrapage</h1>
            <p style="font-size: 16px; color: #555; margin-top: 10px;">Bonjour,</p>
        </div>

        <!-- Content -->
        <div style="font-size: 16px; color: #555; margin-bottom: 20px;">
            <p style="margin: 10px 0;">
                Le spot portant l'ID <strong>${message_id}</strong>, planifié le <strong>${date_planning}</strong> à <strong>${heure_planning}</strong> 
                pour le client <strong>${entreprise}</strong> dans le cadre de la campagne publicitaire <strong>${campagne}</strong>, 
                fait l'objet d'une demande de rattrapage.
            </p>
            <p style="margin: 10px 0;">
                Le rattrapage est souhaité le <strong>${date_rattrapage}</strong> à <strong>${heure_rattrapage}</strong>.
            </p>

            <!-- Button centered with margin only -->
            <div style="text-align: center; margin: 20px 0;">
                <a href="${resetUrl}" target="_blank"
                    style="display: inline-block; margin: 0 auto; padding: 14px 24px; font-size: 18px; font-weight: 600; color: white; 
                           background: linear-gradient(90deg, #007BFF, #0056b3); border-radius: 8px; text-decoration: none; 
                           box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    Confirmer la demande
                </a>
            </div>

           
           
        </div>

        <!-- Footer -->
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eaeaea; text-align: center; font-size: 14px; color: #aaa;">
            <p>Cordialement,<br><strong>ADTRICS-RT</strong></p>
            <p>Cet e-mail a été envoyé automatiquement. Merci de ne pas y répondre.</p>
        </div>
    </div>
</body>
</html>`;
    const result = await mailjet.post("send", { version: 'v3.1' }).request({
      Messages: [
        {
          From: {
            Email: "izerkout@immar-intl.com",
            Name: "ADTRICS-RT"
          },
          To: [
            {
              Email: email_contact_chaine,
              Name: ""
            }
          ],
          Subject: "Demande de rattrapage",
          TextPart: "",
          HTMLPart: emailContent
        }
      ]
    });


    return res.json({
      sent: process.env.MJ_APIKEY_PUBLIC,
      email: email_contact_chaine
    }
      //     {
      //     success: true,
      //     message: `Un email vient d'être envoyé à l'adresse ${email}`
      // }
    );

  } catch (error) {
    console.error('Email send error:', error.message); // 👈 Log full error server-side
    res.status(500).json({
      error: {
        message: error.message, // ✅ Safe: string only
        // stack: err.stack  // ⚠️ Optional: may be too verbose or sensitive
      }
    });
  }




//email de consentement accepté
module.exports = {
  sendMail,
  ChaineContact,
}

