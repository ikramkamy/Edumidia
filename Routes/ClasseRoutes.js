const express = require("express");
const router = express.Router();

const ClasseControllers = require('../Controllers/ClasseControllers')
const RoleAuthentication = require('../Middlewares/RoleAuthentication')
const Planningdynamique =require ("../Controllers/CoursControllers")




router.get('/fiche-classe/:schoolId/:code_classe',ClasseControllers.getClassDashboard)
//ça représente aussi le KPI de nombre de classes pour chaque prof
router.get('/classes/:code_teacher/:schoolId', ClasseControllers.getClassByTeacherId)
router.get('/classes/getbycode/:code_classe/:schoolId', ClasseControllers.getClasseByCodeClasse)
router.get('/classes/count/:code_classe/:schoolId' , ClasseControllers.StudentPerClasse)
router.get('/classesall/:schoolId' , ClasseControllers.getAllClasses)
router.get('/classes/classe/:id/:schoolId' , ClasseControllers.getClasseById)

router.post('/classes/:schoolId' , ClasseControllers.createClasse)
router.put('/classes/:id/:schoolId' , ClasseControllers.updateClasse)
router.delete('/classes/:id/:schoolId' , ClasseControllers.deleteClasse)


router.get('/planning_dynamique/:code_classe/:schoolId', Planningdynamique.AfficherLesCoursPlanifierClasse)
router.get('/planning_dynamiquesemaine/:code_classe/:schoolId', Planningdynamique.AfficherLesCoursPlanifierClasseSemaine)
router.get('/planning_dynamiquesemaine_module/:code_classe/:code_module/:schoolId', Planningdynamique.AfficherLesCoursPlanifierModuleSemaine)
router.get('/planning_dynamiquetout/:schoolId', Planningdynamique.AfficherToutLesCours)






module.exports=router