const express = require("express");
const router = express.Router();
const AppelControllers = require('../Controllers/AbsenceControllers')
const RoleAuthentication = require('../Middlewares/RoleAuthentication')


//ça représente aussi le KPI de nombre de classes pour chaque prof
router.post('/appels',RoleAuthentication.isTeacher, AppelControllers.createAppel)
router.post('/notifier-absence-retard', AppelControllers.createAbsenceNotification);
router.put('/appels/:schoolId/:absenceId',RoleAuthentication.isTeacher, AppelControllers.updateAbsence)
router.delete('/appels/:schoolId/:absenceId',RoleAuthentication.isTeacher, AppelControllers.deleteAbsence)

router.post('/absence_eleve/:code_eleve',RoleAuthentication.isTeacher, AppelControllers.getAbsenceById)
router.post('/retards_eleve/:code_eleve',RoleAuthentication.isTeacher, AppelControllers.getRetardsById)

router.post('/absence_enfant/:code_eleve',AppelControllers.getAbsenceEnfant)
router.post('/retard_enfant/:code_eleve',AppelControllers.getRetardEnfant)

router.post('/assiduite/:code_eleve',AppelControllers.getAssiduiteEnfant)
router.post('/justifier', AppelControllers.Justifier)


router.post('/notifier-non-justier/:id', AppelControllers.createNotifNonRegularizedAbsence)

module.exports=router