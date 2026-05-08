const express=require('express')
const router = express.Router();
const MailingControllers = require("../Controllers/Emailing")



router.post('/mailing/resetpassword',MailingControllers.sendResetPasswordEmail)



module.exports = router;